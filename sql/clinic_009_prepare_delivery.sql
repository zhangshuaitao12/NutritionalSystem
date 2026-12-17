-- M8 配制 / 配送：订单、配制工单 + 演示种子
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_prepare_order (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)   NULL,
  patient_id      VARCHAR(36)   NULL,
  campus          VARCHAR(32)   NULL,
  exec_date       DATE          NOT NULL,
  exec_meal       VARCHAR(32)   NULL,
  product_name    VARCHAR(128)  NOT NULL,
  form_type       VARCHAR(16)   NULL,
  volume_text     VARCHAR(32)   NULL,
  hosp_no         VARCHAR(64)   NULL,
  patient_name    VARCHAR(64)   NULL,
  sex             VARCHAR(8)    NULL,
  age_years       INT           NULL,
  dept_name       VARCHAR(64)   NULL,
  ward_name       VARCHAR(64)   NULL,
  bed_no          VARCHAR(32)   NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'pending',
  qty             INT           NOT NULL DEFAULT 1,
  unit            VARCHAR(16)   NULL,
  work_order_id   VARCHAR(36)   NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cpo_date (exec_date),
  KEY idx_cpo_status (status),
  KEY idx_cpo_wo (work_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_prepare_work_order (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  wo_no           VARCHAR(32)   NOT NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'preparing',
  creator_name    VARCHAR(64)   NULL,
  exec_date_from  DATE          NULL,
  exec_date_to    DATE          NULL,
  order_count     INT           NOT NULL DEFAULT 0,
  qty_total       INT           NOT NULL DEFAULT 0,
  has_exception   TINYINT(1)    NOT NULL DEFAULT 0,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_cwo_no (wo_no),
  KEY idx_cwo_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_prepare_wo_item (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  work_order_id   VARCHAR(36)   NOT NULL,
  prepare_order_id VARCHAR(36)  NOT NULL,
  product_name    VARCHAR(128)  NOT NULL,
  form_type       VARCHAR(16)   NULL,
  volume_text     VARCHAR(32)   NULL,
  exec_date       DATE          NULL,
  exec_meal       VARCHAR(32)   NULL,
  hosp_no         VARCHAR(64)   NULL,
  patient_name    VARCHAR(64)   NULL,
  sex             VARCHAR(8)    NULL,
  age_years       INT           NULL,
  dept_name       VARCHAR(64)   NULL,
  ward_name       VARCHAR(64)   NULL,
  bed_no          VARCHAR(32)   NULL,
  qty             INT           NOT NULL DEFAULT 1,
  unit            VARCHAR(16)   NULL,
  line_status     VARCHAR(16)   NOT NULL DEFAULT 'normal',
  exception_note  VARCHAR(255)  NULL,
  KEY idx_cwi_wo (work_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_delivery_order (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)   NULL,
  patient_id      VARCHAR(36)   NULL,
  order_type      VARCHAR(16)   NOT NULL,
  campus          VARCHAR(32)   NULL,
  exec_date       DATE          NOT NULL,
  deliver_req     VARCHAR(32)   NULL,
  deliver_time    VARCHAR(32)   NULL,
  exec_meal       VARCHAR(64)   NULL,
  product_name    VARCHAR(128)  NOT NULL,
  form_type       VARCHAR(16)   NULL,
  volume_text     VARCHAR(32)   NULL,
  hosp_no         VARCHAR(64)   NULL,
  patient_name    VARCHAR(64)   NULL,
  sex             VARCHAR(8)    NULL,
  age_years       INT           NULL,
  dept_name       VARCHAR(64)   NULL,
  ward_name       VARCHAR(64)   NULL,
  bed_no          VARCHAR(32)   NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'pending',
  qty             INT           NOT NULL DEFAULT 1,
  unit            VARCHAR(16)   NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cdo_date (exec_date),
  KEY idx_cdo_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM clinic_prepare_wo_item WHERE work_order_id IN ('pwo1','pwo2');
DELETE FROM clinic_prepare_work_order WHERE id IN ('pwo1','pwo2');
DELETE FROM clinic_prepare_order WHERE id LIKE 'pr%';
DELETE FROM clinic_delivery_order WHERE id LIKE 'dl%';

INSERT INTO clinic_prepare_order
  (id, encounter_id, patient_id, campus, exec_date, exec_meal, product_name, form_type, volume_text,
   hosp_no, patient_name, sex, age_years, dept_name, ward_name, bed_no, status, qty, unit, work_order_id)
VALUES
  ('pr1', 'e2', 'p2', '总院', CURDATE(), '早餐', '短肽型肠内营养混悬液（配制）', '液', '200ml',
   'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床', 'preparing', 2, '袋', 'pwo1'),
  ('pr2', 'e1', 'p1', '总院', CURDATE(), '午餐', '糖尿病专用肠内营养液（配制）', '液', '200ml',
   'ZY202611001', '张三', '男', 68, '内分泌科', '内分泌一区', '12床', 'preparing', 1, '袋', 'pwo1'),
  ('pr3', 'e4', 'p4', '总院', CURDATE(), '晚餐', '整蛋白型肠内营养粉剂（配制）', '粉', '250ml',
   'ZY202611033', '赵六', '女', 36, '产科', '产科一区', '08床', 'preparing', 3, '袋', 'pwo1'),
  ('pr4', 'e3', 'p3', '总院', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '午餐', '高蛋白肠内营养混悬液（配制）', '液', '180ml',
   'ZY202611026', '王五', '男', 41, 'ICU', '重症监护', 'A2', 'pending', 2, '袋', NULL),
  ('pr5', 'e5', 'p5', '总院', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '早餐', '要素膳（配制）', '液', '300ml',
   'ZY202611040', '钱七', '男', 79, '老年科', '老年病区', '15床', 'pending', 1, '袋', NULL),
  ('pr6', 'e1', 'p1', '总院', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '早餐', '匀浆膳全营养粉（配制）', '粉', '200ml',
   'ZY202611001', '张三', '男', 68, '内分泌科', '内分泌一区', '12床', 'pending', 2, '袋', NULL),
  ('pr7', 'e5', 'p5', '总院', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '午餐', '肿瘤高蛋白配制粉', '粉', '220ml',
   'ZY202611040', '钱七', '男', 79, '老年科', '老年病区', '15床', 'pending', 2, '袋', NULL),
  ('pr8', 'e2', 'p2', '总院', CURDATE(), '加餐', '低脂肠内营养液（配制）', '液', '150ml',
   'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床', 'done', 1, '袋', 'pwo2'),
  ('pr9', 'e3', 'p3', '总院', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '晚餐', '肠外过渡配制液', '液', '500ml',
   'ZY202611026', '王五', '男', 41, 'ICU', '重症监护', 'A2', 'done', 1, '袋', NULL);

INSERT INTO clinic_prepare_work_order
  (id, wo_no, status, creator_name, exec_date_from, exec_date_to, order_count, qty_total, has_exception, created_at)
VALUES
  ('pwo1', CONCAT('PG', DATE_FORMAT(CURDATE(), '%Y%m%d'), '001'), 'preparing', '李营养',
   CURDATE(), CURDATE(), 3, 6, 0, CONCAT(CURDATE(), ' 08:20:00')),
  ('pwo2', CONCAT('PG', DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '%Y%m%d'), '001'), 'done', '王营养',
   CURDATE(), CURDATE(), 1, 1, 0, CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 16:10:00'));

INSERT INTO clinic_prepare_wo_item
  (id, work_order_id, prepare_order_id, product_name, form_type, volume_text, exec_date, exec_meal,
   hosp_no, patient_name, sex, age_years, dept_name, ward_name, bed_no, qty, unit, line_status)
VALUES
  ('pwi1', 'pwo1', 'pr1', '短肽型肠内营养混悬液（配制）', '液', '200ml', CURDATE(), '早餐',
   'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床', 2, '袋', 'normal'),
  ('pwi2', 'pwo1', 'pr2', '糖尿病专用肠内营养液（配制）', '液', '200ml', CURDATE(), '午餐',
   'ZY202611001', '张三', '男', 68, '内分泌科', '内分泌一区', '12床', 1, '袋', 'normal'),
  ('pwi3', 'pwo1', 'pr3', '整蛋白型肠内营养粉剂（配制）', '粉', '250ml', CURDATE(), '晚餐',
   'ZY202611033', '赵六', '女', 36, '产科', '产科一区', '08床', 3, '袋', 'normal'),
  ('pwi4', 'pwo2', 'pr8', '低脂肠内营养液（配制）', '液', '150ml', CURDATE(), '加餐',
   'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床', 1, '袋', 'normal');

INSERT INTO clinic_delivery_order
  (id, encounter_id, patient_id, order_type, campus, exec_date, deliver_req, deliver_time, exec_meal,
   product_name, form_type, volume_text, hosp_no, patient_name, sex, age_years, dept_name, ward_name, bed_no,
   status, qty, unit)
VALUES
  ('dl1', 'e1', 'p1', '预包装', '总院', CURDATE(), '整单配送', '早餐', '早餐',
   '纽迪希亚全安素（香草）', '-', '-', 'ZY202611001', '张三', '男', 68, '内分泌科', '内分泌一区', '12床',
   'pending', 1, '包'),
  ('dl2', 'e2', 'p2', '配制', '总院', CURDATE(), '按餐次', '午餐', '午餐',
   '短肽型肠内营养混悬液（配制）', '液', '200ml', 'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床',
   'pending', 2, '袋'),
  ('dl3', 'e3', 'p3', '预包装', '总院', CURDATE(), '整单配送', '晚餐', '晚餐',
   '佳维体（纤维型）', '-', '-', 'ZY202611026', '王五', '男', 41, 'ICU', '重症监护', 'A2',
   'delivering', 1, '包'),
  ('dl4', 'e4', 'p4', '配制', '总院', CURDATE(), '按餐次', '早餐', '早餐/午餐',
   '整蛋白型肠内营养粉剂（配制）', '液', '250ml', 'ZY202611033', '赵六', '女', 36, '产科', '产科一区', '08床',
   'pending', 3, '袋'),
  ('dl5', 'e5', 'p5', '预包装', '总院', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '整单配送', '午餐', '午餐',
   '能全力（1.5kcal）', '-', '-', 'ZY202611040', '钱七', '男', 79, '老年科', '老年病区', '15床',
   'done', 2, '包'),
  ('dl6', 'e1', 'p1', '配制', '总院', CURDATE(), '按餐次', '晚餐', '晚餐',
   '糖尿病专用肠内营养液（配制）', '液', '200ml', 'ZY202611001', '张三', '男', 68, '内分泌科', '内分泌一区', '12床',
   'delivering', 1, '袋'),
  ('dl7', 'e2', 'p2', '预包装', '总院', CURDATE(), '整单配送', '加餐', '加餐',
   '瑞能（肿瘤型）', '-', '-', 'ZY202611018', '李四', '女', 54, '普外科', '外科二区', '03床',
   'pending', 1, '包'),
  ('dl8', 'e5', 'p5', '配制', '总院', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '按餐次', '午餐', '午餐',
   '高蛋白肠内营养混悬液（配制）', '液', '180ml', 'ZY202611040', '钱七', '男', 79, '老年科', '老年病区', '15床',
   'done', 1, '袋');
