-- P0-A M1 核心表（MySQL 8 / nutritional_system）
-- 约定：仅增量；演示内容用 content_tier 标记

USE nutritional_system;

CREATE TABLE IF NOT EXISTS dept (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  name          VARCHAR(64)  NOT NULL,
  enabled       TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS app_user (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  login_id      VARCHAR(64)  NOT NULL,
  display_name  VARCHAR(64)  NOT NULL,
  dept_id       VARCHAR(36)  NULL,
  role          VARCHAR(32)  NOT NULL DEFAULT 'nutritionist',
  password_stub VARCHAR(64)  NOT NULL DEFAULT 'demo',
  enabled       TINYINT(1)   NOT NULL DEFAULT 1,
  UNIQUE KEY uk_app_user_login (login_id),
  KEY idx_app_user_dept (dept_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS patient (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  name          VARCHAR(64)  NOT NULL,
  sex           VARCHAR(8)   NOT NULL,
  birth_date    DATE         NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS encounter (
  id                 VARCHAR(36)   NOT NULL PRIMARY KEY,
  patient_id         VARCHAR(36)   NOT NULL,
  visit_no           VARCHAR(32)   NOT NULL,
  hosp_no            VARCHAR(32)   NOT NULL,
  status             VARCHAR(16)   NOT NULL DEFAULT 'inpatient',
  admit_date         DATE          NOT NULL,
  dept_name          VARCHAR(64)   NOT NULL,
  ward_name          VARCHAR(64)   NOT NULL,
  bed_no             VARCHAR(32)   NOT NULL,
  admit_diagnosis    VARCHAR(256)  NULL,
  height_cm          DECIMAL(6,2)  NULL,
  weight_kg          DECIMAL(6,2)  NULL,
  bmi                DECIMAL(5,2)  NULL,
  balance            DECIMAL(12,2) NULL,
  manager_name       VARCHAR(64)   NULL,
  risk               VARCHAR(16)   NULL,
  screen_summary     VARCHAR(128)  NULL,
  assess_summary     VARCHAR(128)  NULL,
  diagnosis_summary  VARCHAR(128)  NULL,
  treat_summary      VARCHAR(128)  NULL,
  tags_json          JSON          NULL,
  starred            TINYINT(1)    NOT NULL DEFAULT 0,
  in_workbench       TINYINT(1)    NOT NULL DEFAULT 0,
  age_years          INT           NULL,
  age_months         INT           NULL,
  created_at         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_encounter_visit (visit_no),
  KEY idx_encounter_status (status),
  KEY idx_encounter_hosp (hosp_no),
  KEY idx_encounter_dept (dept_name),
  KEY idx_encounter_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 以下为后续里程碑预留壳（M1 可不写业务，仅建表）
CREATE TABLE IF NOT EXISTS scale_template (
  id                   VARCHAR(36)  NOT NULL PRIMARY KEY,
  code                 VARCHAR(64)  NOT NULL,
  name                 VARCHAR(128) NOT NULL,
  full_name            VARCHAR(256) NULL,
  category             VARCHAR(64)  NULL,
  version              VARCHAR(32)  NULL,
  ref_source           VARCHAR(256) NULL,
  description          VARCHAR(512) NULL,
  biz_type             VARCHAR(32)  NOT NULL,
  score_unit           VARCHAR(16)  NOT NULL DEFAULT '分',
  enabled              TINYINT(1)   NOT NULL DEFAULT 1,
  need_anthropometry   TINYINT(1)   NOT NULL DEFAULT 0,
  content_tier         VARCHAR(16)  NOT NULL DEFAULT 'demo',
  UNIQUE KEY uk_scale_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS nutrition_diagnosis_dict (
  icd_code  VARCHAR(32)  NOT NULL PRIMARY KEY,
  name      VARCHAR(128) NOT NULL,
  category  VARCHAR(64)  NULL,
  builtin   TINYINT(1)   NOT NULL DEFAULT 1,
  enabled   TINYINT(1)   NOT NULL DEFAULT 1,
  sort_no   INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
