-- # DROP Befare ####################################
DROP PROCEDURE IF EXISTS DeployProc_Main;
DROP FUNCTION IF EXISTS DeployFun_ResolveVersion;
DROP FUNCTION IF EXISTS DeployFun_IsLowVersion;
DELIMITER //

-- # Temp Functions For Deploy ######################
-- 解析版本号为数值型的版本序号，可直接用于版本号比较
CREATE FUNCTION `DeployFun_ResolveVersion`(version VARCHAR(20)) 
	RETURNS BIGINT
	READS SQL DATA
BEGIN
	DECLARE str_release VARCHAR(20);
	DECLARE major INT;
	DECLARE minor INT;
	DECLARE patch INT;
	DECLARE prerelease INT;
	DECLARE version_index BIGINT;
    DECLARE errmsg varchar(255);

	DECLARE _WEIGHT_MAJOR INT DEFAULT 100; -- 仅用来限制主版本号长度
	DECLARE _WEIGHT_MINOR INT DEFAULT 100;
	DECLARE _WEIGHT_PATCH INT DEFAULT 1000;
	DECLARE _WEIGHT_PRERELEASE INT DEFAULT 1000;

	-- 验证版本号格式
	IF NOT version REGEXP '^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9]+)?$' THEN
		SET errmsg = 'Invalid version format. Must be like "1.2.3" or "1.2.3-1"';
		SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = errmsg;
	END IF;
	
	-- 分离版本号和预发布版本号
	IF LOCATE('-', version) > 0 THEN
		SET str_release = SUBSTRING_INDEX(version , '-', 1);
		SET prerelease = CAST(SUBSTRING_INDEX(version, '-', -1) AS UNSIGNED);
	ELSE
		SET str_release = version;
		SET prerelease = 0;
	END IF;

	-- 验证预发布版本号
	IF prerelease >= _WEIGHT_PRERELEASE THEN
		SET errmsg = CONCAT('Prerelease version number cannot be greater than ', _WEIGHT_PRERELEASE - 1);
		SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = errmsg;	
	END IF;

	-- 分离主版本号、次版本号和补丁版本号
	SET major = CAST(SUBSTRING_INDEX(str_release , '.', 1) AS UNSIGNED);
	SET minor = CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(str_release , '.', 2), '.', -1) AS UNSIGNED);
	SET patch = CAST(SUBSTRING_INDEX(str_release, '.', -1) AS UNSIGNED);

	-- 验证主版本号、次版本号和补丁版本号
	IF major >= _WEIGHT_MAJOR OR minor >= _WEIGHT_MINOR OR patch >= _WEIGHT_PATCH THEN
		SET errmsg = CASE 
			WHEN major >= _WEIGHT_MAJOR THEN CONCAT('Major version number cannot be greater than ', _WEIGHT_MAJOR - 1)  
			WHEN minor >= _WEIGHT_MINOR THEN CONCAT('Minor version number cannot be greater than ', _WEIGHT_MINOR - 1)
			ELSE CONCAT('Patch version number cannot be greater than ', _WEIGHT_PATCH - 1)
		END;
		SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = errmsg;
	END IF;

	-- 计算版本序号
	SET version_index = major * _WEIGHT_MINOR * _WEIGHT_PATCH * _WEIGHT_PRERELEASE 
		+ minor * _WEIGHT_PATCH * _WEIGHT_PRERELEASE 
		+ patch * _WEIGHT_PRERELEASE;

	-- 如果存在预发布版本，则调整版本序号
	IF prerelease > 0 THEN
		SET version_index = version_index - _WEIGHT_PRERELEASE + prerelease;
	END IF;

	-- 返回版本序号
	RETURN version_index;
END //

-- 判断当前版本是否低于指定版本
CREATE FUNCTION `DeployFun_IsLowVersion`(compare_version VARCHAR(20)) 
	RETURNS BOOLEAN
	READS SQL DATA
BEGIN
	DECLARE current_version VARCHAR(20);
	DECLARE compare_version_index INT;
	
	IF @current_version_index IS NULL THEN
		IF EXISTS (SELECT * FROM information_schema.views WHERE table_schema = DATABASE() AND table_name = 'version') THEN
			SET current_version = (SELECT `version` FROM `version`);
			SET @current_version_index = DeployFun_ResolveVersion(current_version);
		ELSE
			SET @current_version_index = 0;
		END IF;
	END IF;
	
	SET compare_version_index = DeployFun_ResolveVersion(compare_version);
	
	RETURN @current_version_index < compare_version_index;
END //

DELIMITER //

-- # Main PROCEDURE #################################
CREATE PROCEDURE DeployProc_Main()
BEGIN
${patchCodes}
END //
DELIMITER ;
CALL DeployProc_Main();

-- # DROP After  ####################################
DROP FUNCTION IF EXISTS DeployFun_IsLowVersion;
DROP FUNCTION IF EXISTS DeployFun_ResolveVersion;
DROP PROCEDURE IF EXISTS DeployProc_Main;