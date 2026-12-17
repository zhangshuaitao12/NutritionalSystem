-- M7 查房 / 会诊：任务、记录、计划 + 演示种子
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_round_task (
  id                  VARCHAR(36)  NOT NULL PRIMARY KEY,
  encounter_id        VARCHAR(36)  NOT NULL,
  patient_id          VARCHAR(36)  NOT NULL,
  task_date           DATE         NOT NULL,
  status              VARCHAR(16)  NOT NULL DEFAULT 'pending',
  source              VARCHAR(32)  NULL,
  hospital_tag        VARCHAR(64)  NULL,
  recent_rx           VARCHAR(128) NULL,
  last_round_summary  VARCHAR(255) NULL,
  done_at             DATETIME     NULL,
  created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_crt_date (task_date),
  KEY idx_crt_encounter (encounter_id),
  KEY idx_crt_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_round_record (
  id                  VARCHAR(36)  NOT NULL PRIMARY KEY,
  encounter_id        VARCHAR(36)  NOT NULL,
  patient_id          VARCHAR(36)  NOT NULL,
  task_id             VARCHAR(36)  NULL,
  round_time          DATETIME     NOT NULL,
  content             TEXT         NOT NULL,
  quick_options_json  TEXT         NULL,
  adverse_events_json TEXT         NULL,
  signed              TINYINT(1)   NOT NULL DEFAULT 0,
  status              VARCHAR(16)  NOT NULL DEFAULT 'submitted',
  operator_id         VARCHAR(36)  NULL,
  operator_name       VARCHAR(64)  NULL,
  dept_name           VARCHAR(64)  NULL,
  source              VARCHAR(32)  NULL,
  created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_crr_encounter (encounter_id),
  KEY idx_crr_time (round_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_round_plan (
  encounter_id   VARCHAR(36)  NOT NULL PRIMARY KEY,
  patient_id     VARCHAR(36)  NOT NULL,
  active         TINYINT(1)   NOT NULL DEFAULT 1,
  mode           VARCHAR(16)  NOT NULL DEFAULT 'interval',
  interval_days  INT          NULL,
  next_date      DATE         NULL,
  remark         VARCHAR(128) NULL,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_consult_task (
  id              VARCHAR(36)  NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)  NOT NULL,
  patient_id      VARCHAR(36)  NOT NULL,
  his_apply_id    VARCHAR(64)  NULL,
  req_date        DATETIME     NOT NULL,
  status          VARCHAR(16)  NOT NULL DEFAULT 'pending',
  consult_type    VARCHAR(32)  NULL,
  invited_dept    VARCHAR(64)  NULL,
  req_dept        VARCHAR(64)  NULL,
  req_doctor      VARCHAR(64)  NULL,
  purpose         VARCHAR(512) NULL,
  hospital_tag    VARCHAR(64)  NULL,
  assess_summary  VARCHAR(128) NULL,
  starred         TINYINT(1)   NOT NULL DEFAULT 0,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cct_status (status),
  KEY idx_cct_encounter (encounter_id),
  KEY idx_cct_req (req_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_consult_record (
  id              VARCHAR(36)  NOT NULL PRIMARY KEY,
  encounter_id    VARCHAR(36)  NOT NULL,
  patient_id      VARCHAR(36)  NOT NULL,
  task_id         VARCHAR(36)  NULL,
  consult_time    DATETIME     NOT NULL,
  content         TEXT         NOT NULL,
  signed          TINYINT(1)   NOT NULL DEFAULT 0,
  status          VARCHAR(16)  NOT NULL DEFAULT 'submitted',
  synced          TINYINT(1)   NOT NULL DEFAULT 0,
  operator_id     VARCHAR(36)  NULL,
  operator_name   VARCHAR(64)  NULL,
  dept_name       VARCHAR(64)  NULL,
  source          VARCHAR(32)  NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_ccr_encounter (encounter_id),
  KEY idx_ccr_time (consult_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 查房任务种子（相对今天：今日待办 / 逾期 / 历史已完成）
DELETE FROM clinic_round_task WHERE id IN ('rt-t1','rt-t2','rt-t3','rt-t4','rt-t5','rt-t6','rt-t7');
INSERT INTO clinic_round_task
  (id, encounter_id, patient_id, task_date, status, source, hospital_tag, recent_rx, last_round_summary, done_at)
VALUES
  ('rt-t1', 'e1', 'p1', CURDATE(), 'pending', '长期医嘱', '', '肠内长嘱·瑞代 500ml', '昨日肠内耐受可', NULL),
  ('rt-t2', 'e3', 'p3', CURDATE(), 'pending', '长期医嘱', 'ICU重点', '肠外长嘱·TNA', '胃储留偏多，已调整输注', NULL),
  ('rt-t3', 'e5', 'p5', CURDATE(), 'pending', '配送签收', '', '肠内临嘱', '耐受可，继续现行方案', NULL),
  ('rt-t4', 'e4', 'p4', CURDATE(), 'pending', '手动新增', '', '膳食·少渣半流', '-', NULL),
  ('rt-t5', 'e2', 'p2', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'overdue', '定期规则', '', '膳食·少渣半流', '-', NULL),
  ('rt-t6', 'e1', 'p1', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'done', '长期医嘱', '', '肠内长嘱·瑞代 500ml', '肠内耐受可，无腹泻腹胀',
    DATE_SUB(NOW(), INTERVAL 1 DAY)),
  ('rt-t7', 'e3', 'p3', DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'done', '长期医嘱', 'ICU重点', '肠外+肠内', 'PN 输注顺利',
    DATE_SUB(NOW(), INTERVAL 2 DAY));

DELETE FROM clinic_round_record WHERE id IN ('rr1','rr2');
INSERT INTO clinic_round_record
  (id, encounter_id, patient_id, task_id, round_time, content, quick_options_json, adverse_events_json,
   signed, status, operator_id, operator_name, dept_name, source)
VALUES
  ('rr1', 'e1', 'p1', 'rt-t6', DATE_SUB(NOW(), INTERVAL 1 DAY),
   '【查房记录】\n肠内耐受可，无腹泻腹胀。白蛋白偏低，继续监测。已调整肠内加量方案。',
   JSON_ARRAY('腹胀'), NULL, 1, 'submitted', 'u1', '李营养', '营养科', '本系统'),
  ('rr2', 'e3', 'p3', 'rt-t7', DATE_SUB(NOW(), INTERVAL 2 DAY),
   '【查房记录】\nICU 患者 PN 输注中，观察胃储留偏多。已记录不良事件并调整输注速度。',
   JSON_ARRAY('胃储留','其它'),
   JSON_ARRAY(JSON_OBJECT('title','胃储留偏多','level','一般','type','肠内相关','desc','胃储留量持续 >200ml，已减慢输注并抬高床头。')),
   1, 'submitted', 'u1', '李营养', '营养科', '本系统');

DELETE FROM clinic_round_plan WHERE encounter_id IN ('e1','e3','e5');
INSERT INTO clinic_round_plan (encounter_id, patient_id, active, mode, interval_days, next_date, remark)
VALUES
  ('e1', 'p1', 1, 'interval', 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '每 1 天查房'),
  ('e3', 'p3', 1, 'interval', 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'ICU 每日查房'),
  ('e5', 'p5', 1, 'once', NULL, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '指定下次查房');

UPDATE encounter SET round_plan = '明日查房' WHERE id IN ('e1','e3','e5');
UPDATE encounter SET round_plan = '-' WHERE id IN ('e2','e4');

-- 会诊任务 / 记录
DELETE FROM clinic_consult_task WHERE id IN ('ct1','ct2','ct3','ct4','ct5');
INSERT INTO clinic_consult_task
  (id, encounter_id, patient_id, his_apply_id, req_date, status, consult_type, invited_dept, req_dept, req_doctor,
   purpose, hospital_tag, assess_summary, starred)
VALUES
  ('ct1', 'e1', 'p1', 'HIS-C-001', DATE_SUB(NOW(), INTERVAL 2 HOUR), 'pending', '普通会诊', '营养科', '内分泌科', '陈医生',
   '筛查阳性，请营养科评估是否需要营养支持', '', '待评估', 1),
  ('ct2', 'e3', 'p3', 'HIS-C-002', DATE_SUB(NOW(), INTERVAL 3 HOUR), 'pending', '紧急会诊', '营养科', 'ICU', '刘医生',
   '脓毒症患者营养支持方案调整', 'ICU重点', '已评估 · 重度营养不良', 1),
  ('ct3', 'e5', 'p5', 'HIS-C-003', DATE_SUB(NOW(), INTERVAL 1 DAY), 'pending', '普通会诊', '营养科', '老年科', '周医生',
   '慢性肾病营养支持评估', '肾病', 'SGA B', 0),
  ('ct4', 'e2', 'p2', 'HIS-C-004', DATE_SUB(NOW(), INTERVAL 3 DAY), 'done', '普通会诊', '营养科', '普外科', '王医生',
   '术后饮食过渡指导', '', 'PG-SGA 已评', 0),
  ('ct5', 'e4', 'p4', 'HIS-C-005', DATE_SUB(NOW(), INTERVAL 5 DAY), 'void', '普通会诊', '营养科', '产科', '赵医生',
   '孕晚期贫血营养指导（已取消）', '孕产妇', '-', 0);

DELETE FROM clinic_consult_record WHERE id IN ('cr1','cr2');
INSERT INTO clinic_consult_record
  (id, encounter_id, patient_id, task_id, consult_time, content, signed, status, synced,
   operator_id, operator_name, dept_name, source)
VALUES
  ('cr1', 'e2', 'p2', 'ct4', DATE_SUB(NOW(), INTERVAL 3 DAY),
   '【会诊意见】\n术后患者建议少渣半流过渡，监测摄入与体重，必要时启动口服营养补充。',
   1, 'submitted', 1, 'u1', '李营养', '营养科', '本系统'),
  ('cr2', 'e1', 'p1', NULL, DATE_SUB(NOW(), INTERVAL 30 DAY),
   '【会诊意见】\nNRS2002 提示存在营养风险。建议完善评估并启动口服营养补充，必要时肠内支持。',
   1, 'submitted', 1, 'u1', '李营养', '营养科', '本系统');

UPDATE encounter SET consult_summary = '待会诊' WHERE id IN ('e1','e5');
UPDATE encounter SET consult_summary = '会诊中' WHERE id = 'e3';
UPDATE encounter SET consult_summary = '已会诊' WHERE id = 'e2';
UPDATE encounter SET consult_summary = '-' WHERE id = 'e4';
