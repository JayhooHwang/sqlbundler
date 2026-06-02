const path = require('path');
const { resolvePaths, resolveTemplate, combineFilesContent, writeFileForce, removeDir } = require('./lib/filesys.js');

function resolveSqlTemplate(fileName, context){
    const templatePath = path.resolve(__dirname, `./sql-template/${fileName}.sql`);
    return resolveTemplate(templatePath, context);
}

function getVersionSql(columns){
    const { version, remark="" } = columns;
    const versionView = "version";
    return resolveSqlTemplate('version', { version, versionView, remark });;
}

function resolvePatchVersionConfig(versionConfig, patchConfig){
    let version="", files=[];
    if(typeof versionConfig === 'object' && versionConfig !== null){
        version = versionConfig.version;
        files = versionConfig.files || patchConfig.files;
    }else{
        version = versionConfig;
        files = patchConfig.files;
    }
    const paths = resolvePaths(files.map(file=>`${patchConfig.path}/${version}/${file}`));
    return { version, paths };
}

class Builder{
    /** @private */
    _config=null
    constructor(config){
        this._config = config;
    }
    clean(){
        this._config.output.clean && removeDir(this._config.output.path);
    }
    buildInitSql(){
        const { version, remark, init, output} = this._config;
        const paths = resolvePaths(init.files);
        const content = combineFilesContent(paths, { 
            every: ({content, name})=>`-- ${name}\n${content}`,
            after: ({content})=>`${getVersionSql({ version, remark })}\n\n${content}` 
        });
        const dist = path.resolve(output.path, init.target);
        writeFileForce(dist, content, output.charset);
    }
    buildPatchSql() {
        const { version, remark, patch: patchConfig, output } = this._config;
        let combinedContent = "";

        if (!patchConfig.versions.length) {
            return;
        }

        for (let verCfg of patchConfig.versions) {
            const { version: patchVer, paths } = resolvePatchVersionConfig(verCfg, patchConfig);
            let content = combineFilesContent(paths, {
                every: ({ content, name }) => `-- ${name} patch\n${content}`,
                after: ({ content }) => resolveSqlTemplate('check-version', { version: patchVer, patchCodes: content }),
                separator: "\n"
            });
            combinedContent += `${content}\n\n\n`;
        }

        combinedContent = resolveSqlTemplate('patch', { patchCodes: combinedContent });
        combinedContent += `\n\n${getVersionSql({ version, remark })}`;

        const dist = path.resolve(output.path, patchConfig.target);
        writeFileForce(dist, combinedContent, output.charset);
    }
    buildAll(){
        this.clean();
        this.buildInitSql();
        this.buildPatchSql();
    }
}

module.exports = {
    Builder
}





