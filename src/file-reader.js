const fs = require('fs');
const path = require('path');

function readTargetFile(filePath) {
  const resolvedPath = path.resolve(filePath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`File not found: ${resolvedPath}`);
  }

  const stats = fs.statSync(resolvedPath);
  if (!stats.isFile()) {
    throw new Error(`Path is not a file: ${resolvedPath}`);
  }

  const content = fs.readFileSync(resolvedPath, 'utf-8');

  if (!content || content.trim().length === 0) {
    throw new Error('File is empty');
  }

  return content;
}

module.exports = { readTargetFile };
