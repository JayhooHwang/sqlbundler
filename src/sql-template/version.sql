-- # Create Version View ############################
DROP VIEW IF EXISTS `${versionView}`;
CREATE VIEW `version` AS select '${version}' AS `version`, '${remark}' AS `remark`;