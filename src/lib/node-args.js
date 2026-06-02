function getArgs(){
    const args = process.argv.slice(2);
    const parsedArgs = {};

    args.forEach(arg => {
        const match = arg.match(/^--(\w+)(?:=(.*))?$/);
        if (match) {
            const key = match[1];
            const value = match[2] || true;
            parsedArgs[key] = value;
        }
    });

    return parsedArgs;
}

module.exports = {
    getArgs
}