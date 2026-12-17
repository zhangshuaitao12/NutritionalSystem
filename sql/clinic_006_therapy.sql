-- M5：营养治疗（设定 + 医嘱演示切片）
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_product (
  id            VARCHAR(36)   NOT NULL PRIMARY KEY,
  name          VARCHAR(128)  NOT NULL,
  category      VARCHAR(32)   NOT NULL DEFAULT '肠内',
  unit          VARCHAR(16)   NULL,
  price         DECIMAL(10,2) NOT NULL DEFAULT 0,
  usage_text    VARCHAR(64)   NULL,
  dose          VARCHAR(32)   NULL,
  dose_unit     VARCHAR(16)   NULL,
  freq          VARCHAR(64)   NULL,
  energy_kcal   DECIMAL(10,2) NULL,
  protein_g     DECIMAL(10,2) NULL,
  fat_g         DECIMAL(10,2) NULL,
  carb_g        DECIMAL(10,2) NULL,
  enabled       TINYINT(1)    NOT NULL DEFAULT 1,
  sort_no       INT           NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_nutrition_setting (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)   NOT NULL,
  patient_id      VARCHAR(36)   NOT NULL,
  energy_kcal     DECIMAL(10,2) NOT NULL,
  protein_g       DECIMAL(10,2) NOT NULL,
  fat_g           DECIMAL(10,2) NOT NULL,
  carb_g          DECIMAL(10,2) NOT NULL,
  remark          VARCHAR(256)  NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'active',
  operator_id     VARCHAR(36)   NULL,
  operator_name   VARCHAR(64)   NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cns_encounter (encounter_id),
  KEY idx_cns_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_order (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)   NOT NULL,
  patient_id      VARCHAR(36)   NOT NULL,
  order_type      VARCHAR(16)   NOT NULL DEFAULT '临嘱',
  category        VARCHAR(32)   NOT NULL DEFAULT '肠内',
  content_summary VARCHAR(256)  NULL,
  usage_summary   VARCHAR(256)  NULL,
  amount          DECIMAL(12,2) NOT NULL DEFAULT 0,
  urgent          TINYINT(1)    NOT NULL DEFAULT 0,
  signed          TINYINT(1)    NOT NULL DEFAULT 0,
  status          VARCHAR(16)   NOT NULL DEFAULT 'active',
  items_json      JSON          NOT NULL,
  operator_id     VARCHAR(36)   NULL,
  operator_name   VARCHAR(64)   NULL,
  ordered_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  stopped_at      DATETIME      NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_co_encounter (encounter_id),
  KEY idx_co_status (status),
  KEY idx_co_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO clinic_product (id, name, category, unit, price, usage_text, dose, dose_unit, freq, energy_kcal, protein_g, fat_g, carb_g, enabled, sort_no) VALUES
('prod-1', '优博启瑞', '肠内', '盒', 138.00, '口服', '22', 'g', '一日两次', 195.58, 7.92, 6.16, 26.76, 1, 1),
('prod-2', '蛋白粉（香草味）', '肠内', '罐', 168.00, '口服', '10', 'g', '一日两次', 80.00, 16.00, 0.50, 2.00, 1, 2),
('prod-3', '佳膳悠选', '肠内', '听', 198.00, '口服', '50', 'g', '一日一次', 250.00, 12.00, 8.00, 32.00, 1, 3),
('prod-4', '冬泽能骨胶原蛋白复合粉', '肠内', '盒', 128.00, '口服', '15', 'g', '一日一次', 90.00, 14.00, 1.00, 5.00, 1, 4),
('prod-5', '瑞代', '肠内', '瓶', 88.00, '管饲', '500', 'ml', '一日一次', 500.00, 20.00, 15.00, 60.00, 1, 5),
('prod-p1', '20%中长链脂肪乳注射液', '肠外', '袋', 56.00, '静滴', '250', 'ml', '一日一次', 500.00, 0.00, 50.00, 0.00, 1, 11),
('prod-p2', '复方氨基酸注射液(18AA)', '肠外', '瓶', 42.00, '静滴', '250', 'ml', '一日一次', 100.00, 25.00, 0.00, 0.00, 1, 12),
('prod-d1', '低盐半流', '膳食', '份', 18.00, '口服', '1', '份', '一日三次', 450.00, 20.00, 10.00, 60.00, 1, 21)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  price = VALUES(price),
  enabled = 1;
