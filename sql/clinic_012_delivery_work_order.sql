-- M11 配送工单
USE nutritional_system;

SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'nutritional_system'
    AND TABLE_NAME = 'clinic_delivery_order'
    AND COLUMN_NAME = 'work_order_id'
);
SET @ddl := IF(@col_exists = 0,
  'ALTER TABLE clinic_delivery_order ADD COLUMN work_order_id VARCHAR(36) NULL AFTER unit',
  'SELECT 1');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS clinic_delivery_work_order (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  wo_no           VARCHAR(32)   NOT NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'delivering',
  creator_name    VARCHAR(64)   NULL,
  exec_date_from  DATE          NULL,
  exec_date_to    DATE          NULL,
  order_count     INT           NOT NULL DEFAULT 0,
  qty_total       INT           NOT NULL DEFAULT 0,
  has_exception   TINYINT(1)    NOT NULL DEFAULT 0,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_dwo_no (wo_no),
  KEY idx_dwo_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_delivery_wo_item (
  id                VARCHAR(36)   NOT NULL PRIMARY KEY,
  work_order_id     VARCHAR(36)   NOT NULL,
  delivery_order_id VARCHAR(36)   NOT NULL,
  order_type        VARCHAR(16)   NULL,
  product_name      VARCHAR(128)  NOT NULL,
  form_type         VARCHAR(16)   NULL,
  volume_text       VARCHAR(32)   NULL,
  exec_date         DATE          NULL,
  deliver_req       VARCHAR(32)   NULL,
  deliver_time      VARCHAR(32)   NULL,
  exec_meal         VARCHAR(64)   NULL,
  hosp_no           VARCHAR(64)   NULL,
  patient_name      VARCHAR(64)   NULL,
  sex               VARCHAR(8)    NULL,
  age_years         INT           NULL,
  dept_name         VARCHAR(64)   NULL,
  ward_name         VARCHAR(64)   NULL,
  bed_no            VARCHAR(32)   NULL,
  qty               INT           NOT NULL DEFAULT 1,
  unit              VARCHAR(16)   NULL,
  line_status       VARCHAR(16)   NOT NULL DEFAULT 'normal',
  exception_note    VARCHAR(255)  NULL,
  KEY idx_dwi_wo (work_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM clinic_delivery_wo_item WHERE work_order_id IN ('dwo1');
DELETE FROM clinic_delivery_work_order WHERE id IN ('dwo1');

UPDATE clinic_delivery_order SET work_order_id = NULL WHERE work_order_id = 'dwo1';

UPDATE clinic_delivery_order
SET status = 'delivering', work_order_id = 'dwo1'
WHERE id IN ('dl3', 'dl6');

INSERT INTO clinic_delivery_work_order
  (id, wo_no, status, creator_name, exec_date_from, exec_date_to, order_count, qty_total, has_exception, created_at)
VALUES
('dwo1', CONCAT('PS', DATE_FORMAT(CURDATE(), '%Y%m%d'), '101'), 'delivering', '李营养',
 CURDATE(), CURDATE(), 2, 2, 0, NOW());

INSERT INTO clinic_delivery_wo_item
  (id, work_order_id, delivery_order_id, order_type, product_name, form_type, volume_text,
   exec_date, deliver_req, deliver_time, exec_meal, hosp_no, patient_name, sex, age_years,
   dept_name, ward_name, bed_no, qty, unit, line_status)
VALUES
('dwi1', 'dwo1', 'dl3', '预包装', '佳维体（纤维型）', '-', '-',
 CURDATE(), '整单配送', '晚餐', '晚餐', 'ZY202611026', '王五', '男', 41,
 'ICU', '重症监护', 'A2', 1, '包', 'normal'),
('dwi2', 'dwo1', 'dl6', '配制', '糖尿病专用肠内营养液（配制）', '液', '200ml',
 CURDATE(), '按餐次', '晚餐', '晚餐', 'ZY202611001', '张三', '男', 68,
 '内分泌科', '内分泌一区', '12床', 1, '袋', 'normal');
