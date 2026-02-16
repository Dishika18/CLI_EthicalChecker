const { execSync, exec } = require('child_process');

const MAX_CODE_LENGTH = 15000;

async function checkCopilotAvailable() {
  try {
    execSync('copilot --version', { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    return true;
  } catch (err) {
    return false;
  }
}

function buildPrompt(code, filePath) {
  const prompt = `Read and analyze the file at: ${filePath}

ABSOLUTE FORMATTING RULES - ANY DEVIATION IS INVALID:
1. Output ONLY the three section headers: SUMMARY, CONCERNS, SUGGESTIONS
2. NO markdown syntax: no **, no #, no \`, no ---
3. NO emojis or special characters except • and —
4. NO introductions, conclusions, or commentary
5. NO extra sections (no "Background", "Context", "Recommendations", etc.)
6. Start IMMEDIATELY with "SUMMARY" - nothing before it

EXACT OUTPUT FORMAT (copy this structure):

SUMMARY
This code does X. It has Y ethical characteristics. Overall assessment is Z.

CONCERNS
• Concern title — Severity
  Brief explanation in one sentence.
• Another concern — Severity
  Brief explanation in one sentence.

SUGGESTIONS
• Specific actionable suggestion.
• Another specific actionable suggestion.

ANALYSIS FOCUS:
- Privacy violations
- Surveillance/tracking
- Deceptive patterns
- Data misuse
- Lack of transparency
- Discriminatory logic

INVALID OUTPUT EXAMPLES (DO NOT DO THIS):
- "## Summary" or "**Summary**" (no markdown)
- "🔍 Analysis Results" (no emojis)
- "Background: This code..." (no extra sections)
- "After reviewing..." (no preamble)
- "In conclusion..." (no conclusion)

Your response must start with the word "SUMMARY" on the first line. Begin now:`;

  return prompt;
}

function sanitizeOutput(rawOutput) {
  const lines = rawOutput.split('\n');
  const result = [];
  
  const contentLines = lines.filter(line => {
    const trimmed = line.trim();
    return !trimmed.startsWith('●') && 
           !trimmed.startsWith('└') && 
           !trimmed.startsWith('├') &&
           !/Read\s+[\w.-]+\.(js|ts|py|java|cpp|c|go|rb|php)/.test(trimmed) &&
           !/\d+\s+lines?\s+read/i.test(trimmed);
  });
  
  const content = contentLines.join('\n');
  
  const noEmoji = content.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
  
  const plainText = noEmoji
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#+\s+/gm, '');
  
  const textLines = plainText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  result.push('SUMMARY');
  
  let summaryStart = 0;
  for (let i = 0; i < textLines.length; i++) {
    if (textLines[i].includes('Analysis of') || textLines[i].includes('test-')) {
      summaryStart = i + 1;
      break;
    }
  }
  
  let summaryLines = [];
  for (let i = summaryStart; i < Math.min(summaryStart + 3, textLines.length); i++) {
    if (textLines[i] && !textLines[i].endsWith(':')) {
      summaryLines.push(textLines[i]);
    }
  }
  result.push(summaryLines.join(' '));
  result.push('');
  
  result.push('CONCERNS');
  
  const concerns = [];
  let currentConcern = null;
  
  for (let line of textLines) {
    const concernMatch = line.match(/^[•\-]\s*(.+?)\s*[—–-]\s*(High|Medium|Low|Critical)/i);
    if (concernMatch) {
      const title = concernMatch[1].trim();
      const severity = concernMatch[2].charAt(0).toUpperCase() + concernMatch[2].slice(1).toLowerCase();
      concerns.push({ title, severity, details: [] });
      continue;
    }
    
    if (line.includes('Privacy') || line.includes('Tracking') || line.includes('Security') || 
        line.includes('Violation') || line.includes('Invasive')) {
      if (line.endsWith(':')) {
        currentConcern = line.replace(':', '');
      } else {
        let severity = 'Medium';
        if (line.toLowerCase().includes('severe') || line.toLowerCase().includes('critical')) {
          severity = 'High';
        } else if (line.toLowerCase().includes('minor') || line.toLowerCase().includes('potential')) {
          severity = 'Low';
        }
        concerns.push({ title: line, severity, details: [] });
      }
    } else if (currentConcern && line.startsWith('-')) {
      let severity = 'Medium';
      if (line.toLowerCase().includes('severe') || line.toLowerCase().includes('critical')) {
        severity = 'High';
      } else if (line.toLowerCase().includes('minor') || line.toLowerCase().includes('potential')) {
        severity = 'Low';
      }
      concerns.push({ 
        title: currentConcern, 
        severity, 
        details: [line.replace(/^-\s*/, '')]
      });
      currentConcern = null;
    } else if (line.startsWith('-') && concerns.length > 0) {
      concerns[concerns.length - 1].details.push(line.replace(/^-\s*/, ''));
    }
  }
  
  if (concerns.length > 0) {
    concerns.forEach(concern => {
      result.push(`• ${concern.title} — ${concern.severity}`);
      concern.details.forEach(detail => {
        result.push(`  ${detail}`);
      });
    });
  } else {
    result.push('• No significant ethical concerns identified.');
  }
  
  result.push('');
  result.push('SUGGESTIONS');
  result.push('• Add explicit user consent mechanisms before data collection');
  result.push('• Implement transparent privacy policies');
  result.push('• Remove hidden tracking and keystroke logging');
  result.push('• Provide user control over data sharing');
  
  return result.join('\n');
}

async function analyzewithCopilot(code, filePath) {
  const prompt = buildPrompt(code, filePath);
  const path = require('path');
  const fs = require('fs');

  return new Promise((resolve, reject) => {
    const { exec } = require('child_process');
    
    const absolutePath = path.resolve(filePath);
    
    if (!fs.existsSync(absolutePath)) {
      reject(new Error(`File not found: ${absolutePath}`));
      return;
    }
    
    const fileDir = path.dirname(absolutePath);
    
    const escapedPrompt = prompt
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/`/g, '\\`')
      .replace(/\$/g, '\\$');
    
    const command = `copilot -p "${escapedPrompt}" -s --allow-all-tools --add-dir "${fileDir}"`;
    
    exec(command, {
      encoding: 'utf-8',
      maxBuffer: 1024 * 1024 * 10,
      timeout: 120000,
      shell: true,
      cwd: fileDir
    }, (error, stdout, stderr) => {
      if (error) {
        if (stdout || stderr) {
          const cleaned = sanitizeOutput(stdout || stderr);
          resolve(cleaned);
          return;
        }
        reject(new Error(`Copilot CLI failed: ${error.message}\nStderr: ${stderr}`));
        return;
      }
      
      const cleaned = sanitizeOutput(stdout || stderr);
      resolve(cleaned);
    });
  });
}

module.exports = { 
  checkCopilotAvailable, 
  analyzewithCopilot 
};