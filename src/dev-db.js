const { DB } = require('./lib/db.js');

class DevDB{
    /** @private */
    _db = null
    /** @private */
    _config = null
    constructor(config){
        this._config = config;
        const { user, password, db, recover } = this._config.dev;
        this._db = new DB({ user, password, db }, recover);
    }
    async execInitSql(){
        const { init, output } = this._config;
        const initSqlPath = `${output.path}/${init.target}`;
        await this._db.init(initSqlPath);
    }
    
    async execPatchSql(){
        const { patch, output } = this._config;
        const patchSqlPath = `${output.path}/${patch.target}`;
        await this._db.execSql(patchSqlPath, { recover: true });
    }
    
    async drop(){
        await this._db.drop();
    }
    
    async execSql(sqlPath, options){
        await this._db.execSql(sqlPath, options);
    }

    async execSqlBatch(sqlPaths, options){
        for(const sqlPath of sqlPaths){
            await this._db.execSql(sqlPath, options);
        }
    }
}

module.exports = {
    DevDB
}

