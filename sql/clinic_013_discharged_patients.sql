-- M12 出院患者
USE nutritional_system;

SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'nutritional_system'
    AND TABLE_NAME = 'encounter'
    AND COLUMN_NAME = 'discharge_date'
);
SET @ddl := IF(@col_exists = 0,
  'ALTER TABLE encounter ADD COLUMN discharge_date DATE NULL AFTER admit_date',
  'SELECT 1');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

INSERT IGNORE INTO patient (id, name, sex, birth_date) VALUES
  ('p6', '孙八', '女', '1965-04-18'),
  ('p7', '周九', '男', '1952-09-03'),
  ('p8', '吴十', '女', '1988-12-25');

DELETE FROM encounter WHERE id IN ('e6', 'e7', 'e8');

INSERT INTO encounter (
  id, patient_id, visit_no, hosp_no, status, admit_date, discharge_date,
  dept_name, ward_name, bed_no, admit_diagnosis,
  height_cm, weight_kg, bmi, balance, manager_name, risk,
  screen_summary, assess_summary, diagnosis_summary, treat_summary,
  consult_summary, lab_abnormal, round_plan,
  tags_json, starred, in_workbench, age_years, age_months
) VALUES
  ('e6', 'p6', 'V202610088', 'ZY202610088', 'discharged',
   DATE_SUB(CURDATE(), INTERVAL 45 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY),
   '普外科', '外科二区', '11床', '结肠癌术后康复期',
   158.00, 49.00, 19.60, 0.00, '王营养', 'mid',
   'NRS2002 · 3分 · 有风险', 'PG-SGA B', '肿瘤相关营养不良', '肠内已停 · 口服营养补充',
   '已会诊', '-', '-',
   JSON_ARRAY('术后', '肿瘤'), 0, 0, 61, 2),
  ('e7', 'p7', 'V202609055', 'ZY202609055', 'discharged',
   DATE_SUB(CURDATE(), INTERVAL 60 DAY), DATE_SUB(CURDATE(), INTERVAL 20 DAY),
   '内分泌科', '内分泌一区', '06床', '2型糖尿病酮症酸中毒好转',
   172.00, 70.00, 23.70, 35.00, '李营养', 'high',
   'NRS2002 · 4分', '已评估', '糖尿病相关营养不良风险', '糖尿病膳食 · 已结束',
   '-', '出院前白蛋白偏低', '-',
   JSON_ARRAY('糖尿病'), 1, 0, 73, 5),
  ('e8', 'p8', 'V202611012', 'ZY202611012', 'discharged',
   DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY),
   '产科', '产科一区', '02床', '剖宫产术后',
   160.00, 64.00, 25.00, 120.00, '王营养', 'low',
   'NRS2002 · 1分', '待评估', '-', '未开营养医嘱',
   '-', '-', '-',
   JSON_ARRAY('孕产妇'), 0, 0, 37, 0);
