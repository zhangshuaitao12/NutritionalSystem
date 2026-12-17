-- M1 演示种子（可重复执行：先按 login/visit 判空思路，这里用 INSERT IGNORE）

USE nutritional_system;

INSERT IGNORE INTO dept (id, name, enabled) VALUES
  ('d1', '营养科', 1),
  ('d2', '内分泌科', 1),
  ('d3', '普外科', 1),
  ('d4', 'ICU', 1);

INSERT IGNORE INTO app_user (id, login_id, display_name, dept_id, role, password_stub, enabled) VALUES
  ('u1', 'liyy', '李营养', 'd1', 'nutritionist', 'demo', 1),
  ('u2', 'wangyy', '王营养', 'd1', 'nutritionist', 'demo', 1),
  ('u3', 'admin', '系统管理员', 'd1', 'admin', 'demo', 1);

INSERT IGNORE INTO patient (id, name, sex, birth_date) VALUES
  ('p1', '张三', '男', '1958-03-12'),
  ('p2', '李四', '女', '1972-08-21'),
  ('p3', '王五', '男', '1985-01-05'),
  ('p4', '赵六', '女', '1990-11-18'),
  ('p5', '钱七', '男', '1947-06-30');

INSERT IGNORE INTO encounter (
  id, patient_id, visit_no, hosp_no, status, admit_date,
  dept_name, ward_name, bed_no, admit_diagnosis,
  height_cm, weight_kg, bmi, balance, manager_name, risk,
  screen_summary, assess_summary, diagnosis_summary, treat_summary,
  tags_json, starred, in_workbench, age_years, age_months
) VALUES
  ('e1', 'p1', 'V202611001', 'ZY202611001', 'inpatient', '2026-11-02',
   '内分泌科', '内分泌一区', '12床', '2型糖尿病，营养不良风险',
   168.00, 52.00, 18.40, 1286.50, '李营养', 'high',
   'NRS2002 · 4分 · 有风险', '待评估', '营养不良风险', '肠内长嘱生效',
   JSON_ARRAY('糖尿病', '高风险'), 1, 1, 68, 4),
  ('e2', 'p2', 'V202611018', 'ZY202611018', 'inpatient', '2026-11-05',
   '普外科', '外科二区', '03床', '胃部分切除术后',
   160.00, 55.00, 21.50, 420.00, '王营养', 'mid',
   'NRS2002 · 2分', 'PG-SGA 已评', '-', '膳食医嘱·少渣半流',
   JSON_ARRAY('术后'), 0, 0, 54, 2),
  ('e3', 'p3', 'V202611026', 'ZY202611026', 'inpatient', '2026-10-28',
   'ICU', '重症监护', 'A2', '脓毒症，呼吸衰竭',
   170.00, 58.00, 20.10, 56.80, '李营养', 'high',
   'Nutric · 高风险', '已评估', '重度营养不良', '肠外+肠内联合',
   JSON_ARRAY('ICU', '肠外'), 1, 1, 41, 0),
  ('e4', 'p4', 'V202611033', 'ZY202611033', 'inpatient', '2026-11-08',
   '产科', '产科一区', '08床', '孕晚期，贫血',
   158.00, 62.00, 24.80, 980.00, '王营养', 'low',
   'NRS2002 · 1分', '待评估', '-', '未开营养医嘱',
   JSON_ARRAY('孕产妇'), 0, 0, 36, 1),
  ('e5', 'p5', 'V202611040', 'ZY202611040', 'inpatient', '2026-11-01',
   '老年科', '老年病区', '15床', '慢性肾病 4 期',
   165.00, 48.00, 17.60, 210.00, '李营养', 'high',
   'NRS2002 · 5分', 'SGA B', '慢性肾病相关营养不良', '肠内临嘱',
   JSON_ARRAY('肾病', '老年'), 1, 1, 79, 3);
