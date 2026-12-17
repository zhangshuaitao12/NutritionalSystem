-- M13 工作组患者 / 工作组管理（对齐需求 M01-03）

USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_work_group (
  id            VARCHAR(36)   NOT NULL PRIMARY KEY,
  name          VARCHAR(64)   NOT NULL,
  remark        VARCHAR(256)  NULL,
  enabled       TINYINT(1)    NOT NULL DEFAULT 1,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_wg_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工作组负责科室/病区（病区可空=整科室）
CREATE TABLE IF NOT EXISTS clinic_work_group_scope (
  id            VARCHAR(36)   NOT NULL PRIMARY KEY,
  group_id      VARCHAR(36)   NOT NULL,
  dept_name     VARCHAR(64)   NOT NULL,
  ward_name     VARCHAR(64)   NULL,
  KEY idx_wgs_group (group_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_work_group_member (
  id            VARCHAR(36)   NOT NULL PRIMARY KEY,
  group_id      VARCHAR(36)   NOT NULL,
  user_id       VARCHAR(36)   NOT NULL,
  KEY idx_wgm_group (group_id),
  KEY idx_wgm_user (user_id),
  UNIQUE KEY uk_wgm_group_user (group_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 成员仅负责本组某科室/病区；无记录表示沿用组级全部范围
CREATE TABLE IF NOT EXISTS clinic_work_group_member_scope (
  id            VARCHAR(36)   NOT NULL PRIMARY KEY,
  member_id     VARCHAR(36)   NOT NULL,
  dept_name     VARCHAR(64)   NOT NULL,
  ward_name     VARCHAR(64)   NULL,
  KEY idx_wgms_member (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO clinic_work_group (id, name, remark, enabled) VALUES
  ('wg1', '内分泌营养组', '负责内分泌相关病区在院患者', 1),
  ('wg2', '外科重症营养组', '负责普外与 ICU 病区', 1);

INSERT IGNORE INTO clinic_work_group_scope (id, group_id, dept_name, ward_name) VALUES
  ('wgs1', 'wg1', '内分泌科', '内分泌一区'),
  ('wgs2', 'wg1', '产科', '产科一区'),
  ('wgs3', 'wg2', '普外科', '外科二区'),
  ('wgs4', 'wg2', 'ICU', '重症监护');

INSERT IGNORE INTO clinic_work_group_member (id, group_id, user_id) VALUES
  ('wgm1', 'wg1', 'u1'),
  ('wgm2', 'wg1', 'u2'),
  ('wgm3', 'wg2', 'u1'),
  ('wgm4', 'wg2', 'u2');

-- 王营养在内分泌组仅负责产科一区（演示成员权限细分）
INSERT IGNORE INTO clinic_work_group_member_scope (id, member_id, dept_name, ward_name) VALUES
  ('wgms1', 'wgm2', '产科', '产科一区');
