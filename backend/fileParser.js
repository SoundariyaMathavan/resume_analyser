const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');

class FileParser {
  constructor() {
    this.supportedFormats = ['.pdf', '.doc', '.docx', '.txt'];
  }

  async parseFile(filePath, fileType) {
    try {
      switch (fileType.toLowerCase()) {
        case '.pdf':
          return await this.parsePDF(filePath);
        case '.doc':
        case '.docx':
          return await this.parseWord(filePath);
        case '.txt':
          return await this.parseText(filePath);
        default:
          throw new Error(`Unsupported file format: ${fileType}`);
      }
    } catch (error) {
      throw new Error(`Failed to parse file: ${error.message}`);
    }
  }

  async parsePDF(filePath) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return {
      text: data.text,
      pages: data.numpages,
      info: data.info,
      metadata: {
        wordCount: data.text.split(/\s+/).length,
        characterCount: data.text.length
      }
    };
  }

  async parseWord(filePath) {
    const result = await mammoth.extractRawText({ path: filePath });
    const text = result.value;
    
    return {
      text: text,
      pages: Math.ceil(text.length / 3000), // Rough estimate
      info: {},
      metadata: {
        wordCount: text.split(/\s+/).length,
        characterCount: text.length
      },
      warnings: result.messages
    };
  }

  async parseText(filePath) {
    const text = fs.readFileSync(filePath, 'utf8');
    
    return {
      text: text,
      pages: Math.ceil(text.length / 3000), // Rough estimate
      info: {},
      metadata: {
        wordCount: text.split(/\s+/).length,
        characterCount: text.length
      }
    };
  }

  validateFile(file) {
    const errors = [];
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      errors.push('File size exceeds 5MB limit');
    }
    
    // Check file type
    const fileExtension = '.' + file.originalname.split('.').pop().toLowerCase();
    if (!this.supportedFormats.includes(fileExtension)) {
      errors.push(`Unsupported file format. Supported formats: ${this.supportedFormats.join(', ')}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors,
      fileType: fileExtension
    };
  }

  cleanText(text) {
    // Remove excessive whitespace and normalize text
    return text
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim();
  }

  extractSections(text) {
    const sections = {};
    const sectionPatterns = {
      contact: /contact|phone|email|address/i,
      summary: /summary|objective|profile|about/i,
      experience: /experience|work|employment|career|professional/i,
      education: /education|degree|university|college|school/i,
      skills: /skills|technical|competencies|proficiencies/i,
      projects: /projects|portfolio/i,
      certifications: /certifications|certificates|licenses/i
    };

    // Split text into potential sections
    const lines = text.split('\n');
    let currentSection = 'other';
    let sectionContent = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.length === 0) continue;

      // Check if this line is a section header
      let foundSection = false;
      for (const [sectionName, pattern] of Object.entries(sectionPatterns)) {
        if (pattern.test(trimmedLine) && trimmedLine.length < 50) {
          // Save previous section
          if (sectionContent.length > 0) {
            sections[currentSection] = sectionContent.join('\n');
          }
          
          // Start new section
          currentSection = sectionName;
          sectionContent = [];
          foundSection = true;
          break;
        }
      }

      if (!foundSection) {
        sectionContent.push(trimmedLine);
      }
    }

    // Save the last section
    if (sectionContent.length > 0) {
      sections[currentSection] = sectionContent.join('\n');
    }

    return sections;
  }
}

module.exports = FileParser;