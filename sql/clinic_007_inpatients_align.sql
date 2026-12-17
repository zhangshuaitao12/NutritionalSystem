-- 在院患者列表对齐原型：会诊/检验异常/查房计划字段 + 演示数据回填
USE nutritional_system;

SET @db := DATABASE();

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'encounter' AND COLUMN_NAME = 'consult_summary'
);
SET @sql := IF(@exist = 0,
  'ALTER TABLE encounter ADD COLUMN consult_summary VARCHAR(128) NULL AFTER treat_summary',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'encounter' AND COLUMN_NAME = 'lab_abnormal'
);
SET @sql := IF(@exist = 0,
  'ALTER TABLE encounter ADD COLUMN lab_abnormal VARCHAR(128) NULL AFTER consult_summary',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'encounter' AND COLUMN_NAME = 'round_plan'
);
SET @sql := IF(@exist = 0,
  'ALTER TABLE encounter ADD COLUMN round_plan VARCHAR(64) NULL AFTER lab_abnormal',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE encounter SET
  consult_summary = '待会诊',
  lab_abnormal = '白蛋白 28g/L ↓',
  round_plan = '明日查房',
  risk = 'high',
  screen_summary = 'NRS2002 · 4分 · 有风险',
  assess_summary = '待评估',
  treat_summary = '肠内长嘱生效'
WHERE id = 'e1';

UPDATE encounter SET
  consult_summary = '-',
  lab_abnormal = '-',
  round_plan = '-',
  risk = 'mid',
  screen_summary = 'NRS2002 · 2分',
  assess_summary = 'PG-SGA 已评',
  treat_summary = '膳食医嘱·少渣半流'
WHERE id = 'e2';

UPDATE encounter SET
  consult_summary = '会诊中',
  lab_abnormal = '前白蛋白 120mg/L ↓',
  round_plan = '明日查房',
  risk = 'high',
  screen_summary = 'Nutric · 高风险',
  assess_summary = '已评估',
  treat_summary = '肠外+肠内联合'
WHERE id = 'e3';

UPDATE encounter SET
  consult_summary = '-',
  lab_abnormal = '-',
  round_plan = '-',
  treat_summary = CASE
    WHEN treat_summary IS NULL OR treat_summary = '' OR treat_summary LIKE '%未开%' THEN '未开营养医嘱'
    ELSE treat_summary
  END
WHERE id = 'e4';

UPDATE encounter SET
  consult_summary = '待会诊',
  lab_abnormal = '肌酐 286μmol/L ↑',
  round_plan = '明日查房',
  risk = 'high',
  screen_summary = 'NRS2002 · 5分',
  assess_summary = 'SGA B',
  treat_summary = '肠内临嘱'
WHERE id = 'e5';
