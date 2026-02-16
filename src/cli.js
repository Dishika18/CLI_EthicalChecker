function parseArgs(args) {
  const result = {
    filePath: null,
    help: false
  };

  for (const arg of args) {
    if (arg === '--help' || arg === '-h') {
      result.help = true;
    } else if (!arg.startsWith('-')) {
      result.filePath = arg;
    }
  }

  return result;
}

module.exports = { parseArgs };
