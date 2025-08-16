const natural = require('natural');
const compromise = require('compromise');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

class ResumeAnalyzer {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    
    // ATS-friendly keywords by category
    this.skillKeywords = {
      technical: [
        'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'html', 'css',
        'angular', 'vue', 'typescript', 'mongodb', 'postgresql', 'aws', 'docker',
        'kubernetes', 'git', 'linux', 'machine learning', 'data analysis',
        'artificial intelligence', 'cloud computing', 'devops', 'agile', 'scrum'
      ],
      soft: [
        'leadership', 'communication', 'teamwork', 'problem solving', 'analytical',
        'creative', 'adaptable', 'organized', 'detail oriented', 'time management',
        'project management', 'collaboration', 'critical thinking', 'innovation'
      ],
      action: [
        'developed', 'implemented', 'designed', 'created', 'managed', 'led',
        'improved', 'optimized', 'achieved', 'delivered', 'collaborated',
        'analyzed', 'built', 'maintained', 'coordinated', 'established'
      ]
    };

    this.atsRedFlags = [
      'graphics', 'images', 'tables', 'columns', 'headers', 'footers',
      'text boxes', 'fancy fonts', 'colors', 'borders', 'shading'
    ];

    this.requiredSections = [
      'contact', 'experience', 'education', 'skills'
    ];
    // Load lightweight RAG knowledge base (static JSON of resume best practices)
    try {
      const kbPath = path.join(__dirname, 'rag_kb.json');
      this.ragDocs = JSON.parse(fs.readFileSync(kbPath, 'utf-8'));
    } catch (_) {
      this.ragDocs = [];
    }
  }

  // Main analysis function (async to allow advanced NLP)
  async analyzeResume(resumeText, jobDescription = '') {
    const analysis = {
      overallScore: 0,
      sections: this.analyzeSections(resumeText),
      atsCompatibility: this.checkATSCompatibility(resumeText),
      keywordMatch: this.analyzeKeywords(resumeText, jobDescription),
      readability: this.analyzeReadability(resumeText),
      grammar: await this.analyzeGrammar(resumeText),
      nlp:
        (await this.enhancedNlpInsights(resumeText, jobDescription)) || null,
      suggestions: [],
      strengths: [],
      weaknesses: []
    };

    // Calculate overall score
    analysis.overallScore = this.calculateOverallScore(analysis);
    
    // Generate suggestions
    analysis.suggestions = this.generateSuggestions(analysis);
    analysis.strengths = this.identifyStrengths(analysis);
    analysis.weaknesses = this.identifyWeaknesses(analysis);

    return analysis;
  }

  async analyzeGrammar(text) {
    // Robust grammar & spelling using LanguageTool, with local heuristics fallback
    const result = {
      score: 100,
      issues: []
    };

    // Try LanguageTool HTTP API
    try {
      const ltUrl = process.env.LT_API_URL || 'https://api.languagetool.org/v2/check';
      const params = new URLSearchParams();
      params.append('text', text.slice(0, 20000));
      params.append('language', process.env.LT_LANG || 'en-US');
      if (process.env.LT_API_KEY) {
        params.append('apiKey', process.env.LT_API_KEY);
      }
      const ltRes = await axios.post(ltUrl, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 15000
      });
      const matches = ltRes.data?.matches || [];
      for (const m of matches) {
        result.issues.push({
          message: m.message,
          offset: m.offset,
          length: m.length,
          ruleId: m.rule?.id,
          category: m.rule?.category?.id,
          replacements: (m.replacements || []).slice(0, 3).map(r => r.value)
        });
      }
      // Deduct points based on number and severity of issues
      const major = result.issues.filter(i => (i.category || '').toLowerCase().includes('grammar') || (i.category || '').toLowerCase().includes('misspelling')).length;
      const minor = Math.max(0, result.issues.length - major);
      result.score = Math.max(0, 100 - major * 3 - minor * 1);
      return result;
    } catch (_) {
      // Fallback: basic local checks
      const fallbackIssues = [];
      // Repeated words (e.g., "the the")
      const repeated = text.match(/\b(\w+)\s+\1\b/gi) || [];
      repeated.forEach((w) => fallbackIssues.push({ message: `Repeated word: "${w}"`, category: 'REPEATED_WORD', replacements: [] }));
      // Double spaces
      if (/ {2,}/.test(text)) fallbackIssues.push({ message: 'Multiple consecutive spaces found', category: 'SPACING', replacements: [] });
      // Space before punctuation
      if (/\s+[.,;:!?]/.test(text)) fallbackIssues.push({ message: 'Unnecessary space before punctuation', category: 'PUNCTUATION', replacements: [] });
      // Sentence capitalization
      const sentences = text.split(/(?<=[.!?])\s+/);
      const badCaps = sentences.filter(s => s.trim().length > 0 && /^[a-z]/.test(s.trim()));
      if (badCaps.length > 0) fallbackIssues.push({ message: 'Some sentences do not start with a capital letter', category: 'CAPITALIZATION', replacements: [] });
      result.issues = fallbackIssues;
      result.score = Math.max(0, 100 - fallbackIssues.length * 2);
      return result;
    }
  }

  async enhancedNlpInsights(resumeText, jobDescription) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Enrich with local RAG even when API key present
      const quick = this.localNlpFallback(resumeText, jobDescription);
      return quick;
    }

    try {
      // Use OpenAI responses API (Chat Completions compatible prompt)
      const prompt = this.buildNlpPrompt(resumeText, jobDescription);
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are an expert resume analyst and career coach.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.2
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 20000
        }
      );

      const content = response.data.choices?.[0]?.message?.content || '';
      const parsed = this.parseStructuredNlp(content);
      // Blend RAG suggestions
      const rag = this.ragSuggest(resumeText, jobDescription);
      parsed.bulletImprovements = Array.from(new Set([...(parsed.bulletImprovements || []), ...rag.improvements])).slice(0, 8);
      parsed.tailoredKeywords = Array.from(new Set([...(parsed.tailoredKeywords || []), ...rag.keywords])).slice(0, 20);
      return parsed;
    } catch (error) {
      return this.localNlpFallback(resumeText, jobDescription);
    }
  }

  buildNlpPrompt(resumeText, jobDescription) {
    return [
      'Analyze the following resume against the job description. Return STRICT JSON with keys:',
      '{"summary": string, "keyStrengths": string[], "gaps": string[], "tailoredKeywords": string[], "bulletImprovements": string[], "matchScore": number}',
      'Avoid any extra commentary or markdown. Keep arrays to 3-6 items where possible.',
      '--- RESUME ---',
      resumeText.slice(0, 12000),
      '--- JOB DESCRIPTION ---',
      (jobDescription || '').slice(0, 6000)
    ].join('\n');
  }

  parseStructuredNlp(text) {
    try {
      // Attempt direct JSON parse first
      const maybe = text.trim();
      const start = maybe.indexOf('{');
      const end = maybe.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        const json = maybe.slice(start, end + 1);
        return JSON.parse(json);
      }
    } catch (_) {}

    // Fallback minimal shape
    return {
      summary: text.slice(0, 500),
      keyStrengths: [],
      gaps: [],
      tailoredKeywords: [],
      bulletImprovements: [],
      matchScore: 0
    };
  }

  localNlpFallback(resumeText, jobDescription) {
    // Local heuristic-based enrichment as a fallback
    const doc = compromise(resumeText);
    const people = doc.people().out('array');
    const organizations = doc.organizations().out('array');
    const nouns = doc.nouns().out('array').slice(0, 30);

    const jdKeywords = (jobDescription || '')
      .toLowerCase()
      .match(/[a-zA-Z][a-zA-Z\+\.#-]{1,}/g) || [];
    const resumeTokens = this.extractKeywords(resumeText.toLowerCase());
    const overlaps = Array.from(new Set(jdKeywords.filter(k => resumeTokens.includes(k)))).slice(0, 20);

    const rag = this.ragSuggest(resumeText, jobDescription);
    return {
      summary: 'Local NLP fallback summary based on extracted entities and keywords.',
      keyStrengths: Array.from(new Set(overlaps)).slice(0, 6),
      gaps: rag.gaps,
      tailoredKeywords: Array.from(new Set([...overlaps, ...rag.keywords])).slice(0, 20),
      bulletImprovements: rag.improvements,
      matchScore: Math.min(100, overlaps.length * 3)
    };
  }

  ragSuggest(resumeText, jobDescription) {
    // Extremely simple RAG: keyword overlap against stored tips
    const tokens = this.extractKeywords((resumeText + ' ' + (jobDescription || '')).toLowerCase());
    const improvements = [];
    const keywords = [];
    const gaps = [];
    for (const doc of this.ragDocs) {
      const score = (doc.keywords || []).reduce((acc, k) => acc + (tokens.includes(k.toLowerCase()) ? 1 : 0), 0);
      if (score < Math.max(1, (doc.keywords || []).length / 2)) {
        if (doc.suggestion) improvements.push(doc.suggestion);
        if (doc.gap) gaps.push(doc.gap);
        if (doc.recommend) keywords.push(...doc.recommend);
      }
    }
    return {
      improvements: improvements.slice(0, 6),
      keywords: Array.from(new Set(keywords)).slice(0, 20),
      gaps: Array.from(new Set(gaps)).slice(0, 6)
    };
  }

  // Analyze resume sections
  analyzeSections(text) {
    const sections = {
      hasContact: this.hasContactInfo(text),
      hasExperience: this.hasExperience(text),
      hasEducation: this.hasEducation(text),
      hasSkills: this.hasSkills(text),
      hasSummary: this.hasSummary(text),
      experienceCount: this.countExperiences(text),
      educationCount: this.countEducation(text)
    };

    sections.score = this.calculateSectionScore(sections);
    return sections;
  }

  // Check ATS compatibility
  checkATSCompatibility(text) {
    const compatibility = {
      score: 100,
      issues: [],
      recommendations: []
    };

    // Check for common ATS issues
    if (text.length < 200) {
      compatibility.score -= 20;
      compatibility.issues.push('Resume too short');
      compatibility.recommendations.push('Add more detailed experience and skills');
    }

    if (text.length > 5000) {
      compatibility.score -= 10;
      compatibility.issues.push('Resume might be too long');
      compatibility.recommendations.push('Consider condensing content to 1-2 pages');
    }

    // Check for proper formatting indicators
    if (!this.hasProperFormatting(text)) {
      compatibility.score -= 15;
      compatibility.issues.push('Poor formatting detected');
      compatibility.recommendations.push('Use standard section headers and bullet points');
    }

    return compatibility;
  }

  // Analyze keyword matching
  analyzeKeywords(resumeText, jobDescription) {
    const resumeWords = this.extractKeywords(resumeText.toLowerCase());
    const jobWords = jobDescription ? this.extractKeywords(jobDescription.toLowerCase()) : [];
    
    const technicalMatches = this.findMatches(resumeWords, this.skillKeywords.technical);
    const softMatches = this.findMatches(resumeWords, this.skillKeywords.soft);
    const actionMatches = this.findMatches(resumeWords, this.skillKeywords.action);
    
    let jobMatches = [];
    if (jobWords.length > 0) {
      jobMatches = this.findMatches(resumeWords, jobWords);
    }

    const totalKeywords = technicalMatches.length + softMatches.length + actionMatches.length;
    const keywordDensity = totalKeywords / resumeWords.length * 100;

    return {
      technical: technicalMatches,
      soft: softMatches,
      action: actionMatches,
      jobSpecific: jobMatches,
      totalCount: totalKeywords,
      density: Math.round(keywordDensity * 100) / 100,
      score: this.calculateKeywordScore(technicalMatches, softMatches, actionMatches, jobMatches)
    };
  }

  // Analyze readability
  analyzeReadability(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = this.tokenizer.tokenize(text);
    const avgWordsPerSentence = words.length / sentences.length;
    
    // Simple readability score (lower is better for resumes)
    let readabilityScore = 100;
    if (avgWordsPerSentence > 20) readabilityScore -= 20;
    if (avgWordsPerSentence > 25) readabilityScore -= 20;
    
    return {
      avgWordsPerSentence: Math.round(avgWordsPerSentence * 100) / 100,
      totalWords: words.length,
      totalSentences: sentences.length,
      score: readabilityScore
    };
  }

  // Helper methods
  hasContactInfo(text) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phoneRegex = /(\+\d{1,3}[- ]?)?\d{10}|\(\d{3}\)\s*\d{3}[- ]?\d{4}/;
    return emailRegex.test(text) && phoneRegex.test(text);
  }

  hasExperience(text) {
    const experienceKeywords = ['experience', 'work history', 'employment', 'career', 'professional'];
    return experienceKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  hasEducation(text) {
    const educationKeywords = ['education', 'degree', 'university', 'college', 'school', 'bachelor', 'master', 'phd'];
    return educationKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  hasSkills(text) {
    const skillsKeywords = ['skills', 'technical skills', 'competencies', 'proficiencies'];
    return skillsKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  hasSummary(text) {
    const summaryKeywords = ['summary', 'objective', 'profile', 'about'];
    return summaryKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  countExperiences(text) {
    // Simple heuristic: count job titles or company names
    const jobIndicators = text.match(/\b(developer|engineer|manager|analyst|specialist|coordinator|assistant|director|lead|senior|junior)\b/gi);
    return jobIndicators ? Math.min(jobIndicators.length, 10) : 0;
  }

  countEducation(text) {
    const degreeIndicators = text.match(/\b(bachelor|master|phd|degree|diploma|certificate)\b/gi);
    return degreeIndicators ? degreeIndicators.length : 0;
  }

  hasProperFormatting(text) {
    // Check for bullet points, proper spacing, and section headers
    const hasBullets = /[•\-\*]/.test(text);
    const hasHeaders = /\b(EXPERIENCE|EDUCATION|SKILLS|SUMMARY)\b/i.test(text);
    return hasBullets && hasHeaders;
  }

  extractKeywords(text) {
    const words = this.tokenizer.tokenize(text);
    return words.filter(word => word.length > 2).map(word => word.toLowerCase());
  }

  findMatches(textWords, keywords) {
    return keywords.filter(keyword => {
      const keywordWords = keyword.split(' ');
      if (keywordWords.length === 1) {
        return textWords.includes(keyword.toLowerCase());
      } else {
        // For multi-word keywords, check if all words are present
        return keywordWords.every(word => textWords.includes(word.toLowerCase()));
      }
    });
  }

  calculateSectionScore(sections) {
    let score = 0;
    if (sections.hasContact) score += 25;
    if (sections.hasExperience) score += 25;
    if (sections.hasEducation) score += 20;
    if (sections.hasSkills) score += 20;
    if (sections.hasSummary) score += 10;
    return score;
  }

  calculateKeywordScore(technical, soft, action, jobSpecific) {
    let score = 0;
    score += Math.min(technical.length * 5, 40); // Max 40 points for technical skills
    score += Math.min(soft.length * 3, 20); // Max 20 points for soft skills
    score += Math.min(action.length * 2, 20); // Max 20 points for action words
    score += Math.min(jobSpecific.length * 4, 20); // Max 20 points for job-specific keywords
    return Math.min(score, 100);
  }

  calculateOverallScore(analysis) {
    const weights = {
      sections: 0.3,
      atsCompatibility: 0.25,
      keywords: 0.18,
      readability: 0.12,
      grammar: 0.15,
      nlp: 0.0
    };

    const nlpScore = typeof analysis.nlp?.matchScore === 'number' ? analysis.nlp.matchScore : 0;

    return Math.round(
      analysis.sections.score * weights.sections +
      analysis.atsCompatibility.score * weights.atsCompatibility +
      analysis.keywordMatch.score * weights.keywords +
      analysis.readability.score * weights.readability +
      analysis.grammar.score * weights.grammar +
      nlpScore * weights.nlp
    );
  }

  generateSuggestions(analysis) {
    const suggestions = [];

    if (analysis.sections.score < 80) {
      if (!analysis.sections.hasContact) {
        suggestions.push('Add complete contact information (email, phone, location)');
      }
      if (!analysis.sections.hasExperience) {
        suggestions.push('Include a detailed work experience section');
      }
      if (!analysis.sections.hasEducation) {
        suggestions.push('Add your educational background');
      }
      if (!analysis.sections.hasSkills) {
        suggestions.push('Create a dedicated skills section');
      }
    }

    if (analysis.keywordMatch.technical.length < 5) {
      suggestions.push('Include more relevant technical skills and keywords');
    }

    if (analysis.keywordMatch.action.length < 3) {
      suggestions.push('Use more action verbs to describe your achievements');
    }

    if (analysis.atsCompatibility.score < 80) {
      suggestions.push('Improve ATS compatibility by using standard formatting');
      suggestions.push('Avoid graphics, tables, and fancy formatting');
    }

    if (analysis.readability.avgWordsPerSentence > 20) {
      suggestions.push('Use shorter, more concise sentences');
    }

    if (analysis.grammar.score < 90) {
      suggestions.push('Resolve grammar and spelling issues flagged in the Grammar & Spelling section');
    }

    return suggestions;
  }

  identifyStrengths(analysis) {
    const strengths = [];

    if (analysis.sections.hasContact && analysis.sections.hasExperience && 
        analysis.sections.hasEducation && analysis.sections.hasSkills) {
      strengths.push('Complete resume structure with all essential sections');
    }

    if (analysis.keywordMatch.technical.length >= 8) {
      strengths.push('Strong technical keyword presence');
    }

    if (analysis.keywordMatch.action.length >= 5) {
      strengths.push('Good use of action verbs');
    }

    if (analysis.atsCompatibility.score >= 90) {
      strengths.push('Excellent ATS compatibility');
    }

    if (analysis.readability.score >= 80) {
      strengths.push('Good readability and structure');
    }

    return strengths;
  }

  identifyWeaknesses(analysis) {
    const weaknesses = [];

    if (analysis.sections.score < 60) {
      weaknesses.push('Missing essential resume sections');
    }

    if (analysis.keywordMatch.totalCount < 10) {
      weaknesses.push('Insufficient relevant keywords');
    }

    if (analysis.atsCompatibility.score < 70) {
      weaknesses.push('Poor ATS compatibility');
    }

    if (analysis.readability.avgWordsPerSentence > 25) {
      weaknesses.push('Sentences too long and complex');
    }

    return weaknesses;
  }
}

module.exports = ResumeAnalyzer;