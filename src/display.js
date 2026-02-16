let chalk;
try {
    chalk = require('chalk');
} catch (e) {
    chalk = {
        cyan: (s) => s,
        yellow: (s) => s,
        red: (s) => s,
        green: (s) => s,
        gray: (s) => s,
        blue: (s) => s,
        magenta: (s) => s,
        bold: (s) => s,
        dim: (s) => s
    };
}

let bannerShown = false;

function displayBanner() {
    if (bannerShown) return;
    
    const banner = `

                    ${chalk.bold.cyan('███████╗████████╗██╗  ██╗')}
                    ${chalk.bold.cyan('██╔════╝╚══██╔══╝██║  ██║')}
                    ${chalk.bold.cyan('█████╗     ██║   ███████║')}
                    ${chalk.bold.cyan('██╔══╝     ██║   ██╔══██║')}
                    ${chalk.bold.cyan('███████╗   ██║   ██║  ██║')}
                    ${chalk.bold.cyan('╚══════╝   ╚═╝   ╚═╝  ╚═╝')}

         ${chalk.bold.cyan('██████╗██╗  ██╗███████╗ ██████╗██╗  ██╗███████╗██████╗')}
        ${chalk.bold.cyan('██╔════╝██║  ██║██╔════╝██╔════╝██║ ██╔╝██╔════╝██╔══██╗')}
        ${chalk.bold.cyan('██║     ███████║█████╗  ██║     █████╔╝ █████╗  ██████╔╝')}
        ${chalk.bold.cyan('██║     ██╔══██║██╔══╝  ██║     ██╔═██╗ ██╔══╝  ██╔══██╗')}
        ${chalk.bold.cyan('╚██████╗██║  ██║███████╗╚██████╗██║  ██╗███████╗██║  ██║')}
        ${chalk.bold.cyan(' ╚═════╝╚═╝  ╚═╝╚══════╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝')}

                    ${chalk.dim.gray('AI-Powered Code Ethics Analysis')}

`;

    console.log(banner);
    bannerShown = true;
}

function displayResult(response) {
    console.log();
    
    // Split response into lines for processing
    const lines = response.split('\n');
    let currentSection = null;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        
        if (!currentSection && !trimmed) continue;
        
        if (trimmed === 'SUMMARY') {
            currentSection = 'SUMMARY';
            console.log(chalk.blue('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log();
            console.log(chalk.bold.blue('  SUMMARY'));
            console.log();
            console.log(chalk.blue('  ────────────────────────────────────────────────────────────────'));
            console.log();
        } else if (trimmed === 'CONCERNS') {
            currentSection = 'CONCERNS';
            console.log();
            console.log(chalk.yellow('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log();
            console.log(chalk.bold.yellow('  CONCERNS'));
            console.log();
            console.log(chalk.yellow('  ────────────────────────────────────────────────────────────────'));
            console.log();
        } else if (trimmed === 'SUGGESTIONS') {
            currentSection = 'SUGGESTIONS';
            console.log();
            console.log(chalk.green('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log();
            console.log(chalk.bold.green('  SUGGESTIONS'));
            console.log();
            console.log(chalk.green('  ────────────────────────────────────────────────────────────────'));
            console.log();
        }
        
        else if (trimmed.startsWith('•')) {
            if (trimmed.includes('—') && (trimmed.includes('Low') || trimmed.includes('Medium') || trimmed.includes('High'))) {
                const parts = trimmed.split('—');
                const concern = parts[0].replace('•', '').trim();
                const severity = parts[1].trim();
                
                if (severity.includes('High')) {
                    console.log(chalk.red.bold('  ▸ ' + concern));
                    console.log(chalk.red('    ├─ Severity: ' + severity));
                } else if (severity.includes('Medium')) {
                    console.log(chalk.yellow.bold('  ▸ ' + concern));
                    console.log(chalk.yellow('    ├─ Severity: ' + severity));
                } else {
                    console.log(chalk.blue.bold('  ▸ ' + concern));
                    console.log(chalk.blue('    ├─ Severity: ' + severity));
                }
            } else {
                const content = trimmed.replace('•', '').trim();
                console.log(chalk.green('  ▸ ') + chalk.white(content));
            }
        }
        
        else if (line.startsWith('  ') && trimmed && !trimmed.startsWith('•')) {
            console.log(chalk.gray('    └─ ' + trimmed));
        }
        
        else if (trimmed && currentSection) {
            console.log(chalk.white('  ' + trimmed));
        }
    }
    
    console.log();
    console.log(chalk.cyan('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log();
    console.log(chalk.dim.cyan('  Analysis complete'));
    console.log();
}

function displayError(message) {
    console.log();
    console.log(chalk.red.bold('  ERROR'));
    console.log();
    console.log(chalk.red('  ' + message));
    console.log();
}

function displayNoCopilot() {
    console.log();
    console.log(chalk.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log();
    console.log(chalk.red.bold('  COPILOT CLI NOT AVAILABLE'));
    console.log();
    console.log(chalk.red('  ────────────────────────────────────────────────────────────────'));
    console.log();
    console.log(chalk.yellow('  This tool requires GitHub Copilot CLI to perform ethical analysis.'));
    console.log();
    console.log(chalk.white('  AI analysis cannot be performed without Copilot CLI.'));
    console.log();
    console.log(chalk.dim('  Installation Steps:'));
    console.log();
    console.log(chalk.cyan('  1. ') + chalk.dim('Visit: https://githubnext.com/projects/copilot-cli/'));
    console.log(chalk.cyan('  2. ') + chalk.dim('Follow the installation instructions'));
    console.log(chalk.cyan('  3. ') + chalk.dim('Run: ') + chalk.white('copilot auth'));
    console.log(chalk.cyan('  4. ') + chalk.dim('Verify: ') + chalk.white('copilot --version'));
    console.log();
    console.log(chalk.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log();
}

function displayAnalyzing(filePath) {
    console.log();
    console.log(chalk.cyan('  Analyzing: ') + chalk.bold.white(filePath));
    console.log(chalk.dim('  Please wait...'));
    console.log();
}

module.exports = {
    displayBanner,
    displayResult,
    displayError,
    displayNoCopilot,
    displayAnalyzing
};