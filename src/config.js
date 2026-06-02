const path = require('path');
const { mergeConfigurations } = require('./lib/config-merger.js');
const devPackageJson = path.resolve(".", "package.json");

const DefaultConfig = {
    version: require(devPackageJson).version,
    remark: "",
    init: {
        files: [
            "./src/init/table/*.sql",
            "./src/init/data/*.sql",
        ],
        target: "init.sql"
    },
    patch: {
        path: "./src/versions",
        versions: [],   // 数组元素：string | { version:string, files:string[] }
        files: ["schema.sql", "data.sql"],
        target: "patch.sql"
    },
    output: {
        path: "./dist",
        clean: true,
        charset: 'utf-8'
    },
    dev: {
        user: "",
        password: "",
        db: "sqlbundler_dev",
        recover: {
            // 可以从本地的另一个数据库恢复，只要设置这里的 db、user、password（用户和密码如果不设置会默认等同于 dev.user、dev.password）
            // 也可以不设置 db，这样就不会从其它数据库恢复，而是直接执行 path 所指向的 sql
            user: "",
            password: "",
            db: "", 
            path: "./dev/recover.sql",
            cache: true //表示是否开启缓存，如果开启缓存，那么当 recover 文件就不会生成，否则每次都会生成新的 recover 文件。你也可以通过删掉 recover 文件来重新生成
        },
        execBefore: [], // string[]，执行 dev 更新前预先执行的一组 sql 文件路径
        execAfter: [] // string[]，执行 dev 更新后追加执行的一组 sql 文件路径
    },
    driver: "mysql"
}

function getConfig(metaConfigPath, baseConfigPath){
    const metaConfig = require(metaConfigPath);
    let finalConfig = metaConfig;
    
    if(baseConfigPath && baseConfigPath !== metaConfigPath){
        const baseConfig = require(baseConfigPath);
        finalConfig = mergeConfigurations(finalConfig, baseConfig);
    }
    
    finalConfig = mergeConfigurations(finalConfig, DefaultConfig);
    return finalConfig;
}

module.exports = {
    getConfig
}
