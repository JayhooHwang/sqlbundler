const fs = require('fs');
const path = require('path');
const glob = require('glob');

function resolvePaths(pathGroup){
    const resolvedGroup = [];
    for(let p of pathGroup){
        resolvedGroup.push(...glob.sync(p))
    }
    return resolvedGroup;
}

function resolveTemplate(templateAbsolutePath, context){
    const templateContent = fs.readFileSync(templateAbsolutePath, 'utf-8');
    return templateContent.replace(/\$\{(\w+)\}/g, (match, p1) => context[p1] || '');
}

function combineFilesContent(sourceFilePaths, { every, after, separator='\n\n' }) {
    let combinedContent = '';
    sourceFilePaths.forEach(file => {
        if (fs.existsSync(file)) {
            const fileName = path.basename(file);
            let content = fs.readFileSync(file, 'utf-8');

            if(typeof every === 'function'){
                const fileInfo = {
                    name: fileName,
                    content
                }
                content = every(fileInfo);
            }

            combinedContent += content + separator;
        }
    });

    if(typeof after === 'function'){
        const totalInfo = {
            content: combinedContent
        }
        combinedContent = after(totalInfo);
    }

    return combinedContent;
}

/**
 * 强制写文件（如果路径不存在会自动创建）
 * @param {string} filePath 
 * @param {string} content 
 */
function writeFileForce(filePath, content, charset='utf8'){
    const dirPath = path.dirname(filePath);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
    fs.writeFileSync(filePath, content, charset);
}

function removeDir(path){
    if (fs.existsSync(path)) {
        fs.rmSync(path, { recursive: true });
    }
}

module.exports = {
    resolvePaths,
    resolveTemplate,
    combineFilesContent,
    writeFileForce,
    removeDir
}