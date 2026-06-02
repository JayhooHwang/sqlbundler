const path = require('path');
const { getArgs } = require('../src/lib/node-args.js');
const { Builder } = require('../src/builder.js');
const { BASE_CONFIG_PATH } = require('../src/constants.js');
const { getConfig } = require('../src/config.js');

function build(){
    /** @type { { config:string } } */
    const args = getArgs();
    const baseConfigPath = path.resolve(".", BASE_CONFIG_PATH);
    const metaConfigPath = args.config ? path.resolve(".", args.config) : baseConfigPath;

    const config = getConfig(metaConfigPath, baseConfigPath);
    
    const builder = new Builder(config);
    builder.buildAll();
}

build();





