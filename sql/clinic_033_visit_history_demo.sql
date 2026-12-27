-- M01-02 历次住院演示：p6 两次出院记录
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_readmit_log (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  patient_id VARCHAR(32) NOT NULL,
  from_encounter_id VARCHAR(32) NOT NULL,
  to_encounter_id VARCHAR(32) NOT NULL,
  operator_name VARCHAR(64) NULL,
  readmit_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM encounter WHERE id = 'e6a';
INSERT INTO encounter (
  id, patient_id, visit_no, hosp_no, status, admit_date, discharge_date,
  dept_name, ward_name, bed_no, admit_diagnosis,
  height_cm, weight_kg, bmi, balance, manager_name, risk,
  screen_summary, assess_summary, diagnosis_summary, treat_summary,
  consult_summary, lab_abnormal, round_plan,
  tags_json, starred, in_workbench, age_years, age_months
) VALUES
  ('e6a', 'p6', 'V202608012', 'ZY202608012', 'discharged',
   DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_SUB(CURDATE(), INTERVAL 95 DAY),
   '普外科', '外科一区', '08床', '结肠癌根治术后化疗',
   158.00, 52.00, 20.80, 0.00, '王营养', 'mid',
   'NRS2002 · 3分', 'PG-SGA B', '恶性肿瘤营养不良', '肠内营养 support',
   '-', '-', '-',
   JSON_ARRAY('术后', '肿瘤'), 0, 0, 60, 11);