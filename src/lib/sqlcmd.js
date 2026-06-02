const { cmd } = require('./cmd.js');

/**
 * @typedef DBConfig
 * @property {string} user - The username for the database.
 * @property {string} password - The password for the database.
 * @property {string} db - The name of the database.
 */

async function execSqlFile(sqlFilePath, dbConfig){
    const { user="", password="", db="" } = dbConfig;
    const command = `mysql -u${user} -p${password} ${db} --default-character-set=utf8 < "${sqlFilePath}"`;
    return await cmd(command);
}

async function execSqlCommand(sqlCommand, dbConfig){
    const { user="", password="", db="" } = dbConfig;
    const command = `mysql -u${user} -p${password} ${db} -e "${sqlCommand}"`;
    return await cmd(command);
}

async function execDBDump(outputPath, dbConfig){
    const { user="", password="", db="" } = dbConfig;
    const command = `mysqldump -u${user} -p${password} ${db} > "${outputPath}"`;
    return await cmd(command);
}

/**
 * 先删除数据库，再重新创建
 * @param {DBConfig} dbCofig 
 */
async function recreateDatabase(dbCofig){
    const sql = `DROP DATABASE IF EXISTS \`${dbCofig.db}\`; CREATE DATABASE \`${dbCofig.db}\`;`
    await execSqlCommand(sql, {...dbCofig, db: ""});
}

/**
 * 如果数据库不存在，则创建
 * @param {DBConfig} dbCofig 
 */
async function createDatabase(dbCofig){
    const sql = `CREATE DATABASE IF NOT EXISTS \`${dbCofig.db}\`;`;
    await execSqlCommand(sql, {...dbCofig, db: ""});
}

/**
 * 删除一个数据库
 * @param {DBConfig} dbCofig 
 */
async function dropDatabase(dbCofig){
    const sql = `DROP DATABASE IF EXISTS \`${dbCofig.db}\`;`;
    await execSqlCommand(sql, {...dbCofig, db:""});
}

/**
 * 批量删除多个数据库
 * @param {string[]} dbs 
 * @param {DBConfig} dbCofig 
 */
async function dropDatabasesBatch(dbs, dbCofig){
    const sql = dbs.reduce((s,db)=> s + `DROP DATABASE IF EXISTS \`${db}\`;`);
    await execSqlCommand(sql, {...dbCofig, db:""});
}

module.exports = {
    execSqlCommand,
    execSqlFile,
    execDBDump,
    createDatabase,
    recreateDatabase,
    dropDatabase,
    dropDatabasesBatch
}