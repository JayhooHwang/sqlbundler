const fs = require('fs');
const { execSqlFile, createDatabase, recreateDatabase, dropDatabase, execDBDump } = require('./sqlcmd.js');

class DB{
    /** @private */
    _dbConfig = {}
    /** @private */
    _recoverConfig = ""
    /**
     * @param {import('./sqlcmd.js').DBConfig} dbConfig 
     * @param {string | object} recoverConfig 
     */
    constructor(dbConfig, recoverConfig){
        this._dbConfig = dbConfig;
        this._recoverConfig = recoverConfig;
    }
    /**
     * @private
     * @returns {string} recover sql path
     */
    async _getRecoverSql(){
        if(typeof this._recoverConfig === 'object' && this._recoverConfig != null){
            const { db, user, password, path, cache } = this._recoverConfig;
            if(db){
                if(cache && fs.existsSync(path)){
                    return path;
                }
                await execDBDump(path, { 
                    db,
                    user: user || this._dbConfig.user,
                    password: password || this._dbConfig.password
                });
            }
            return path;
        }else{
            return this._recoverConfig;
        }
    }

    async create(){
        await createDatabase(this._dbConfig);
    }
    
    async recreate(){
        await recreateDatabase(this._dbConfig);
    }

    async init(initSqlPath){
        await this.recreate();
        await execSqlFile(initSqlPath, this._dbConfig);
    }

    async recover(){
        await this.drop();
        await this.create();
        const recoverSql = await this._getRecoverSql();
        await execSqlFile(recoverSql, this._dbConfig);
    }

    async drop(){
        await dropDatabase(this._dbConfig);
    }

    async dump(outputPath){
        await execDBDump(outputPath, this._dbConfig);
    }
    
    async execSql(sqlPath, options={}){
        const { recover=false, init=false } = options;
        if(init){
            await this.init();
        }else if(recover){
            await this.recover();
        }else{
            await this.create();
        }
        await execSqlFile(sqlPath, this._dbConfig);
    }
}

module.exports = {
    DB
}





