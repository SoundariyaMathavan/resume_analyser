const ResumeAnalyzer = require('./resumeAnalyzer');

// Test the resume analyzer with sample data
const analyzer = new ResumeAnalyzer();

// Sample resume text for testing
const sampleResume = `
John Doe
Software Developer
Email: john.doe@email.com
Phone: (555) 123-4567
Location: San Francisco, CA

SUMMARY
Experienced software developer with 5+ years of experience in full-stack web development. 
Proficient in JavaScript, React, Node.js, and Python. Strong problem-solving skills and 
experience working in agile development environments.

EXPERIENCE

Senior Software Developer | Tech Company Inc. | 2020 - Present
• Developed and maintained web applications using React and Node.js
• Collaborated with cross-functional teams to deliver high-quality software solutions
• Implemented automated testing procedures, reducing bugs by 40%
• Led a team of 3 junior developers on multiple projects
• Optimized database queries, improving application performance by 25%

Software Developer | StartupXYZ | 2018 - 2020
• Built responsive web applications using HTML, CSS, and JavaScript
• Worked with RESTful APIs and integrated third-party services
• Participated in code reviews and maintained coding standards
• Contributed to agile development processes and sprint planning

EDUCATION

Bachelor of Science in Computer Science
University of California, Berkeley | 2014 - 2018
GPA: 3.7/4.0

SKILLS

Technical Skills:
• Programming Languages: JavaScript, Python, Java, TypeScript
• Frontend: React, Vue.js, HTML5, CSS3, Bootstrap
• Backend: Node.js, Express.js, Django, Flask
• Databases: MySQL, PostgreSQL, MongoDB
• Tools: Git, Docker, AWS, Jenkins, Jira

Soft Skills:
• Leadership and team management
• Strong communication and collaboration
• Problem-solving and analytical thinking
• Time management and organization
`;

// Sample job description for keyword matching
const jobDescription = `
We are looking for a Senior Full Stack Developer to join our team. 

Requirements:
- 5+ years of experience in web development
- Proficiency in JavaScript, React, and Node.js
- Experience with databases (MySQL, PostgreSQL)
- Knowledge of cloud platforms (AWS, Azure)
- Strong problem-solving skills
- Experience with agile development methodologies
- Leadership experience preferred
- Bachelor's degree in Computer Science or related field

Responsibilities:
- Develop and maintain web applications
- Collaborate with cross-functional teams
- Lead technical discussions and code reviews
- Mentor junior developers
- Optimize application performance
- Implement best practices for software development
`;

const run = async () => {
  console.log('🚀 Testing Resume Analyzer...\n');

  // Run the analysis
  const analysis = await analyzer.analyzeResume(sampleResume, jobDescription);

  console.log('📊 ANALYSIS RESULTS');
  console.log('===================');
  console.log(`Overall Score: ${analysis.overallScore}/100`);
  console.log(`ATS Compatibility: ${analysis.atsCompatibility.score}/100`);
  console.log(`Keyword Score: ${analysis.keywordMatch.score}/100`);
  console.log(`Section Score: ${analysis.sections.score}/100`);
  console.log(`Readability Score: ${analysis.readability.score}/100`);
  if (analysis.nlp && typeof analysis.nlp.matchScore === 'number') {
    console.log(`NLP Match Score: ${analysis.nlp.matchScore}/100\n`);
  } else {
    console.log('\n');
  }

  console.log('📋 SECTION ANALYSIS');
  console.log('==================');
  console.log(`✅ Contact Info: ${analysis.sections.hasContact ? 'Found' : 'Missing'}`);
  console.log(`✅ Experience: ${analysis.sections.hasExperience ? 'Found' : 'Missing'}`);
  console.log(`✅ Education: ${analysis.sections.hasEducation ? 'Found' : 'Missing'}`);
  console.log(`✅ Skills: ${analysis.sections.hasSkills ? 'Found' : 'Missing'}`);
  console.log(`✅ Summary: ${analysis.sections.hasSummary ? 'Found' : 'Missing'}\n`);

  console.log('🔍 KEYWORD ANALYSIS');
  console.log('==================');
  console.log(`Technical Keywords (${analysis.keywordMatch.technical.length}):`, analysis.keywordMatch.technical.join(', '));
  console.log(`Soft Skills (${analysis.keywordMatch.soft.length}):`, analysis.keywordMatch.soft.join(', '));
  console.log(`Action Words (${analysis.keywordMatch.action.length}):`, analysis.keywordMatch.action.join(', '));
  console.log(`Job-Specific Keywords (${analysis.keywordMatch.jobSpecific.length}):`, analysis.keywordMatch.jobSpecific.join(', '));
  console.log(`Keyword Density: ${analysis.keywordMatch.density}%\n`);

  if (analysis.nlp) {
    console.log('🧠 NLP INSIGHTS');
    console.log('===============');
    if (analysis.nlp.summary) console.log(`Summary: ${analysis.nlp.summary}`);
    if (analysis.nlp.keyStrengths?.length) console.log('Key Strengths:', analysis.nlp.keyStrengths.join(', '));
    if (analysis.nlp.gaps?.length) console.log('Gaps:', analysis.nlp.gaps.join(', '));
    if (analysis.nlp.tailoredKeywords?.length) console.log('Tailored Keywords:', analysis.nlp.tailoredKeywords.join(', '));
    if (analysis.nlp.bulletImprovements?.length) console.log('Bullet Improvements:', analysis.nlp.bulletImprovements.join(' | '));
    console.log('\n');
  }

  console.log('💪 STRENGTHS');
  console.log('============');
  analysis.strengths.forEach((strength, index) => {
    console.log(`${index + 1}. ${strength}`);
  });

  console.log('\n💡 SUGGESTIONS');
  console.log('==============');
  analysis.suggestions.forEach((suggestion, index) => {
    console.log(`${index + 1}. ${suggestion}`);
  });

  if (analysis.weaknesses.length > 0) {
    console.log('\n⚠️  WEAKNESSES');
    console.log('==============');
    analysis.weaknesses.forEach((weakness, index) => {
      console.log(`${index + 1}. ${weakness}`);
    });
  }

  console.log('\n📖 READABILITY STATS');
  console.log('===================');
  console.log(`Total Words: ${analysis.readability.totalWords}`);
  console.log(`Total Sentences: ${analysis.readability.totalSentences}`);
  console.log(`Average Words per Sentence: ${analysis.readability.avgWordsPerSentence}`);

  if (analysis.atsCompatibility.issues.length > 0) {
    console.log('\n🚨 ATS ISSUES');
    console.log('=============');
    analysis.atsCompatibility.issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue}`);
    });
  }

  if (analysis.atsCompatibility.recommendations.length > 0) {
    console.log('\n🔧 ATS RECOMMENDATIONS');
    console.log('======================');
    analysis.atsCompatibility.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });
  }

  console.log('\n✅ Analysis Complete!');
  console.log('\nTo run this test:');
  console.log('cd backend && node testAnalyzer.js');
};

run();