-- M2：营养筛查（量表目录 + 答卷记录）
-- 量表题目定义放在后端 classpath：server/src/main/resources/scales/*.json
USE nutritional_system;

CREATE TABLE IF NOT EXISTS screening_record (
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
  screened_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_scr_encounter (encounter_id),
  KEY idx_scr_patient (patient_id),
  KEY idx_scr_scale (scale_code),
  KEY idx_scr_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO scale_template (
  id, code, name, full_name, category, version, ref_source, description,
  biz_type, score_unit, enabled, need_anthropometry, content_tier
) VALUES
(
  'sc-nrs2002', 'nrs2002', '成年人营养风险筛查表', '成年人营养风险筛查表',
  '成人筛查', 'v1.2',
  '《2021年质控工作改进目标》（国卫医质量便函〔2021〕51号）',
  '营养状况、疾病严重程度、年龄',
  'screening', '分', 1, 0, 'demo'
),
(
  'sc-must', 'must', '营养不良通用筛查工具 MUST', 'Malnutrition Universal Screening Tool',
  '成人筛查', 'v1.0', 'BAPEN MUST',
  'BMI、体重丢失、急性疾病影响（演示简化）',
  'screening', '分', 1, 1, 'demo'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  full_name = VALUES(full_name),
  enabled = 1,
  content_tier = 'demo';
