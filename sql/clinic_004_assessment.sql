-- M3：营养评估
USE nutritional_system;

CREATE TABLE IF NOT EXISTS assessment_record (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)   NOT NULL,
  patient_id      VARCHAR(36)   NOT NULL,
  scale_code      VARCHAR(64)   NOT NULL,
  scale_name      VARCHAR(128)  NOT NULL,
  score           DECIMAL(8,2)  NOT NULL DEFAULT 0,
  result_text     VARCHAR(512)  NOT NULL,
  risk            VARCHAR(16)   NOT NULL,
  advice          VARCHAR(256)  NULL,
  rule_key        VARCHAR(32)   NULL,
  answers_json    JSON          NOT NULL,
  status          VARCHAR(16)   NOT NULL DEFAULT 'submitted',
  operator_id     VARCHAR(36)   NULL,
  operator_name   VARCHAR(64)   NULL,
  assessed_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_ass_encounter (encounter_id),
  KEY idx_ass_patient (patient_id),
  KEY idx_ass_scale (scale_code),
  KEY idx_ass_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO scale_template (
  id, code, name, full_name, category, version, ref_source, description,
  biz_type, score_unit, enabled, need_anthropometry, content_tier
) VALUES
(
  'as-pg-sga', 'pg-sga', '肿瘤患者主观营养评估表', '肿瘤患者主观营养评估表（PG-SGA）',
  '肿瘤评估', 'v2.0',
  'Patient-Generated Subjective Global Assessment（PG-SGA）',
  '体重下降率、进食、症状、活动技能（演示简化）',
  'assessment', '分', 1, 0, 'demo'
),
(
  'as-sarc-f', 'sarc-f', '肌少症量表（SARC-F）', '肌少症量表（SARC-F）',
  '肌少症', 'v1.0',
  'SARC-F 肌少症快速筛查量表',
  '力量、辅助行走、起立、爬楼梯、跌倒',
  'assessment', '分', 1, 0, 'demo'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  full_name = VALUES(full_name),
  biz_type = 'assessment',
  enabled = 1,
  content_tier = 'demo';
