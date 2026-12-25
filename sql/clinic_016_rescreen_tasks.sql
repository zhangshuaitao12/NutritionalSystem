-- M01-06 筛评复查任务
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_screen_review_task (
  id                VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id      VARCHAR(36)   NOT NULL,
  patient_id        VARCHAR(36)   NOT NULL,
  task_type         VARCHAR(16)   NOT NULL COMMENT 'screen|assess',
  due_date          DATE          NOT NULL,
  status            VARCHAR(16)   NOT NULL DEFAULT 'pending' COMMENT 'pending|done|cancelled',
  ref_screening_id  VARCHAR(36)   NULL,
  last_scale_name   VARCHAR(64)   NULL,
  last_score        DECIMAL(8,2)  NULL,
  last_result       VARCHAR(255)  NULL,
  last_screened_at  DATETIME      NULL,
  created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  done_at           DATETIME      NULL,
  KEY idx_csrt_encounter (encounter_id),
  KEY idx_csrt_due (due_date),
  KEY idx_csrt_type_status (task_type, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM clinic_screen_review_task WHERE id LIKE 'srt%';

INSERT INTO clinic_screen_review_task
  (id, encounter_id, patient_id, task_type, due_date, status, ref_screening_id,
   last_scale_name, last_score, last_result, last_screened_at)
VALUES
('srt1', 'e1', 'p1', 'screen', CURDATE(), 'pending', NULL, 'NRS2002', 4, '营养风险', DATE_SUB(NOW(), INTERVAL 6 DAY)),
('srt2', 'e1', 'p1', 'assess', CURDATE(), 'pending', NULL, NULL, NULL, NULL, NULL),
('srt3', 'e3', 'p3', 'screen', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'pending', NULL, 'NRS2002', 5, '高风险', DATE_SUB(NOW(), INTERVAL 8 DAY)),
('srt4', 'e3', 'p3', 'assess', CURDATE(), 'pending', NULL, NULL, NULL, NULL, NULL),
('srt5', 'e5', 'p5', 'screen', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'pending', NULL, 'MUST', 2, '中风险', DATE_SUB(NOW(), INTERVAL 2 DAY));