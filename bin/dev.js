const path = require('path');
const { getArgs } = require('../src/lib/node-args.js');
const { getConfig } = require('../src/config.js');
const { Builder } = require('../src/builder.js');
const { DevDB } = require('../src/dev-db.js');
const { BASE_CONFIG_PATH } = require('../src/constants.js');

async function exec(){
    /** @type { { config:string, clean:boolean, which:boolean } } */
    const args = getArgs();
    const baseConfigPath = path.resolve(".", BASE_CONFIG_PATH);
    const metaConfigPath = args.config ? path.resolve(".", args.config) : baseConfigPath;
    
    const config = getConfig(metaConfigPath, baseConfigPath);
    
    const builder = new Builder(config);
    const devDB = new DevDB(config);

    if(args.clean){
        devDB.drop();
        return;
    }

    if(config.dev?.execBefore && config.dev.execBefore.length > 0){
        await devDB.execSqlBatch(config.dev.execBefore);
    }

    await updateDevDB(devDB, builder, args.which);
    
    if(config.dev?.execAfter && config.dev.execAfter.length > 0){
        await devDB.execSqlBatch(config.dev.execAfter);
    }
}

/**
 * 
 * @param {DevDB} devDB 
 * @param {Builder} builder 
 * @param {'init'|'patch'} how 
 */
async function updateDevDB(devDB, builder, how){
    async function execInit(){
        builder.buildInitSql();
        await devDB.execInitSql();
    }

    async function execPatch(){
        builder.buildPatchSql();
        await devDB.execPatchSql();
    }
    
    switch(how){
        case 'init': await execInit(); break;
        case 'patch': await execPatch(); break;
        default: {
            await execPatch();
        }
    }
}

exec();

