function deepClone(obj){
    return JSON.parse(JSON.stringify(obj));
}

function sallowClone(obj){
    if(isObject(obj)){
        return {...obj};
    }else if(Array.isArray(obj)){
        return [...obj];
    }else{
        return obj;
    }
}

function notEmpty(val){
    return !(val === undefined || val === null || val === "");
}

function isObject(val){
    return typeof val === 'object' && !Array.isArray(val) && val !== null;
}

/**
 * 以 defaultConfig 为基准，合并 customConfig
 * 
 * * 保留双方特有属性，对于共有属性，则以 customConfig 为准
 * * 对于对象属性，按以上规则递归合并
 * * 对于数组属性，直接深拷贝覆盖
 * @param {*} customConfig 
 * @param {*} defaultConfig 
 * @returns 
 */
function mergeConfigurations(customConfig, defaultConfig) {
    const config = sallowClone(defaultConfig);
    if(customConfig){
        for(const key in customConfig){
            if(defaultConfig.hasOwnProperty(key)){
                const customVal = customConfig[key], defaultVal = defaultConfig[key];
                if(isObject(defaultVal)){
                    config[key] = mergeConfigurations(customVal, defaultVal);
                }else if(Array.isArray(defaultVal)){
                    config[key] = deepClone(customVal);
                }else{
                    config[key] = notEmpty(customVal) ? customVal : defaultVal;
                }
            }else{
                config[key] = deepClone(customConfig[key]);
            }
        }
    }
    return config;
}

// 旧的算法
// function mergeConfigurations(customConfig, defaultConfig) {
//     if(customConfig){
//         const config = {};
//         for(const key in defaultConfig){
//             if(defaultConfig.hasOwnProperty(key)){
//                 const defaultVal = defaultConfig[key];
//                 if(isObject(defaultVal)){
//                     config[key] = {...customConfig[key], ...mergeConfigurations(customConfig[key], defaultVal)};
//                 }else if(Array.isArray(defaultVal)){
//                     config[key] = deepClone(customConfig[key] || defaultVal);
//                 }else{
//                     config[key] = notEmpty(customConfig[key]) ? customConfig[key] : defaultVal;
//                 }
//             }
//         }
//         return {...customConfig, ...config};
//     }else{
//         return deepClone(defaultConfig);
//     }
// }

module.exports = {
    mergeConfigurations
}