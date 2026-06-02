const { exec } = require('child_process');
// Console Style
const CmdLogStyle = {
    Red: '\x1b[31m%s\x1b[0m',
    Yellow: '\x1b[33m%s\x1b[0m'
}
function consoleError(...msg){
    console.error(CmdLogStyle.Red, ...msg);
}
function consoleWarning(...msg){
    console.error(CmdLogStyle.Yellow, ...msg);
}
// Ignore Errors
const ignoreErrors = ["[Warning] Using a password on the command line interface can be insecure."];
/**
 * @param {string} errMsg 
 * @returns 
 */
function isIgnoreError(errMsg){
    errMsg = errMsg.trim();
    for(let ignore of ignoreErrors){
        if(errMsg.includes(ignore)){
            return true;
        }
    }
    return false;
}

function handleExecResult(error, stdout, stderr) {
    if (error) {
        consoleError(`exec error: ${error}`);
    } else {
        if (stderr) {
            if(!isIgnoreError(stderr)){
                consoleWarning(`stderr: ${stderr}`);
            }
        }
        if (stdout) {
            console.log(`stdout: ${stdout}`);
        }
    }
}

async function cmd(command) {
    return new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
            handleExecResult(error, stdout, stderr);
            if (error) {
                reject(error);
            } else {
                resolve(stdout);
            }
        });
    });
}

module.exports = {
    cmd
};