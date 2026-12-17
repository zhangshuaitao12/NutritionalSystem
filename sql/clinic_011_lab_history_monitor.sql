-- M10 检验检查 / 病史 / 体格监测种子
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_lab_report (
  id             VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id   VARCHAR(36)   NOT NULL,
  patient_id     VARCHAR(36)   NOT NULL,
  report_name    VARCHAR(128)  NOT NULL,
  report_time    DATETIME      NOT NULL,
  specimen       VARCHAR(64)   NULL,
  source         VARCHAR(32)   NULL,
  abnormal       TINYINT(1)    NOT NULL DEFAULT 0,
  summary        VARCHAR(255)  NULL,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_clr_encounter (encounter_id),
  KEY idx_clr_time (report_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_lab_item (
  id             VARCHAR(36)   NOT NULL PRIMARY KEY,
  report_id      VARCHAR(36)   NOT NULL,
  item_code      VARCHAR(64)   NULL,
  item_name      VARCHAR(128)  NOT NULL,
  result_value   VARCHAR(64)   NOT NULL,
  unit           VARCHAR(32)   NULL,
  ref_range      VARCHAR(64)   NULL,
  flag           VARCHAR(8)    NULL,
  sort_no        INT           NOT NULL DEFAULT 0,
  KEY idx_cli_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_medical_history (
  encounter_id      VARCHAR(36)   NOT NULL PRIMARY KEY,
  patient_id        VARCHAR(36)   NOT NULL,
  chief_complaint   VARCHAR(512)  NULL,
  present_illness   TEXT          NULL,
  past_history      TEXT          NULL,
  allergy_history   VARCHAR(512)  NULL,
  diet_habit        VARCHAR(512)  NULL,
  family_history    VARCHAR(512)  NULL,
  updated_by        VARCHAR(64)   NULL,
  updated_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_body_measure (
  id             VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id   VARCHAR(36)   NOT NULL,
  patient_id     VARCHAR(36)   NOT NULL,
  measure_time   DATETIME      NOT NULL,
  height_cm      DECIMAL(6,2)  NULL,
  weight_kg      DECIMAL(6,2)  NULL,
  bmi            DECIMAL(6,2)  NULL,
  remark         VARCHAR(255)  NULL,
  operator_name  VARCHAR(64)   NULL,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cbm_encounter (encounter_id),
  KEY idx_cbm_time (measure_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM clinic_lab_item WHERE report_id IN ('lab1','lab2','lab3','lab4','lab5');
DELETE FROM clinic_lab_report WHERE id IN ('lab1','lab2','lab3','lab4','lab5');
DELETE FROM clinic_medical_history WHERE encounter_id IN ('e1','e3','e5');
DELETE FROM clinic_body_measure WHERE id LIKE 'bm%';

INSERT INTO clinic_lab_report
  (id, encounter_id, patient_id, report_name, report_time, specimen, source, abnormal, summary)
VALUES
('lab1', 'e1', 'p1', '生化全套', DATE_SUB(NOW(), INTERVAL 1 DAY), '静脉血', 'LIS', 1, '白蛋白 28g/L ↓'),
('lab2', 'e1', 'p1', '血常规', DATE_SUB(NOW(), INTERVAL 2 DAY), '静脉血', 'LIS', 0, '大致正常'),
('lab3', 'e3', 'p3', '肝肾功能', DATE_SUB(NOW(), INTERVAL 1 DAY), '静脉血', 'LIS', 1, '前白蛋白 120mg/L ↓'),
('lab4', 'e5', 'p5', '肾功能+电解质', DATE_SUB(NOW(), INTERVAL 1 DAY), '静脉血', 'LIS', 1, '肌酐 286μmol/L ↑'),
('lab5', 'e2', 'p2', '术后生化', DATE_SUB(NOW(), INTERVAL 3 DAY), '静脉血', 'LIS', 0, '大致正常');

INSERT INTO clinic_lab_item
  (id, report_id, item_code, item_name, result_value, unit, ref_range, flag, sort_no)
VALUES
('li1', 'lab1', 'ALB', '白蛋白', '28', 'g/L', '40-55', 'L', 1),
('li2', 'lab1', 'TP', '总蛋白', '58', 'g/L', '65-85', 'L', 2),
('li3', 'lab1', 'GLU', '空腹血糖', '8.6', 'mmol/L', '3.9-6.1', 'H', 3),
('li4', 'lab1', 'TG', '甘油三酯', '1.8', 'mmol/L', '<1.7', 'H', 4),
('li5', 'lab2', 'WBC', '白细胞', '6.2', '10^9/L', '3.5-9.5', 'N', 1),
('li6', 'lab2', 'HGB', '血红蛋白', '128', 'g/L', '130-175', 'L', 2),
('li7', 'lab2', 'PLT', '血小板', '210', '10^9/L', '125-350', 'N', 3),
('li8', 'lab3', 'PA', '前白蛋白', '120', 'mg/L', '200-400', 'L', 1),
('li9', 'lab3', 'ALB', '白蛋白', '26', 'g/L', '40-55', 'L', 2),
('li10', 'lab3', 'ALT', '谷丙转氨酶', '42', 'U/L', '9-50', 'N', 3),
('li11', 'lab4', 'CREA', '肌酐', '286', 'μmol/L', '57-111', 'H', 1),
('li12', 'lab4', 'UREA', '尿素', '14.2', 'mmol/L', '3.1-8.0', 'H', 2),
('li13', 'lab4', 'K', '钾', '5.4', 'mmol/L', '3.5-5.3', 'H', 3),
('li14', 'lab5', 'ALB', '白蛋白', '36', 'g/L', '40-55', 'L', 1),
('li15', 'lab5', 'GLU', '空腹血糖', '5.2', 'mmol/L', '3.9-6.1', 'N', 2);

INSERT INTO clinic_medical_history
  (encounter_id, patient_id, chief_complaint, present_illness, past_history, allergy_history, diet_habit, family_history, updated_by)
VALUES
('e1', 'p1',
 '血糖控制不佳伴体重下降 2 月余',
 '患者 2 型糖尿病病史 10 年，近 2 月饮食控制欠佳，空腹血糖波动 8~12 mmol/L，体重下降约 4kg，伴乏力。入院完善筛评提示营养风险。',
 '2 型糖尿病 10 年；高血压 5 年，规律服药。否认肝炎结核。',
 '青霉素过敏',
 '主食偏多，蔬菜摄入不足，少运动',
 '母亲有糖尿病史',
 '李营养'),
('e3', 'p3',
 '发热伴呼吸困难 5 天',
 'ICU 收治脓毒症、呼吸衰竭患者，肠内耐受欠佳，予 PN+EN 联合支持。',
 '既往体健',
 '无',
 '目前经口摄入极少',
 '无特殊',
 '李营养'),
('e5', 'p5',
 '乏力、食欲下降伴肌酐升高',
 '慢性肾病 4 期，近期食欲下降，蛋白摄入不足，NRS 提示高风险。',
 'CKD 4 期 3 年；贫血',
 '无',
 '低蛋白饮食执行不严格',
 '无特殊',
 '李营养');

INSERT INTO clinic_body_measure
  (id, encounter_id, patient_id, measure_time, height_cm, weight_kg, bmi, remark, operator_name)
VALUES
('bm1', 'e1', 'p1', DATE_SUB(NOW(), INTERVAL 20 DAY), 168.00, 56.00, 19.84, '入院初测', '护士站'),
('bm2', 'e1', 'p1', DATE_SUB(NOW(), INTERVAL 10 DAY), 168.00, 54.00, 19.13, '治疗中复测', '李营养'),
('bm3', 'e1', 'p1', DATE_SUB(NOW(), INTERVAL 1 DAY), 168.00, 52.00, 18.40, '近期复测', '李营养'),
('bm4', 'e3', 'p3', DATE_SUB(NOW(), INTERVAL 14 DAY), 170.00, 60.00, 20.76, '入 ICU', '护士站'),
('bm5', 'e3', 'p3', DATE_SUB(NOW(), INTERVAL 2 DAY), 170.00, 58.00, 20.10, '复测', '李营养'),
('bm6', 'e5', 'p5', DATE_SUB(NOW(), INTERVAL 12 DAY), 165.00, 50.00, 18.37, '入院', '护士站'),
('bm7', 'e5', 'p5', DATE_SUB(NOW(), INTERVAL 1 DAY), 165.00, 48.00, 17.60, '复测', '李营养');

UPDATE encounter e
JOIN (
  SELECT encounter_id, summary FROM clinic_lab_report r
  WHERE r.abnormal = 1
    AND r.report_time = (
      SELECT MAX(r2.report_time) FROM clinic_lab_report r2
      WHERE r2.encounter_id = r.encounter_id AND r2.abnormal = 1
    )
) x ON x.encounter_id = e.id
SET e.lab_abnormal = x.summary;
