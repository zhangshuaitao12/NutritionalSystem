-- 1216 原型对齐：病史九项只读 + 检验检查扩展字段
USE nutritional_system;

ALTER TABLE clinic_medical_history
  ADD COLUMN physical_exam TEXT NULL COMMENT '体检' AFTER family_history,
  ADD COLUMN course_record TEXT NULL COMMENT '病程' AFTER physical_exam,
  ADD COLUMN advice TEXT NULL COMMENT '建议' AFTER course_record,
  ADD COLUMN marriage_history VARCHAR(512) NULL COMMENT '婚姻史' AFTER advice,
  ADD COLUMN data_source VARCHAR(64) NULL COMMENT '数据来源' AFTER marriage_history,
  ADD COLUMN sync_time DATETIME NULL COMMENT '院方同步时间' AFTER data_source;

UPDATE clinic_medical_history
SET physical_exam = 'T 36.6℃，P 78 次/分，R 18 次/分，BP 128/76 mmHg。消瘦貌，皮肤弹性稍差，双肺呼吸音清，腹软无压痛。',
    course_record = '入院后完善检验，白蛋白偏低；已行营养风险筛查，拟启动肠内营养支持并监测耐受。',
    advice = '加强营养支持，监测体重与白蛋白；控制血糖，观察胃肠道耐受。',
    marriage_history = '已婚已育。',
    data_source = '医院系统',
    sync_time = COALESCE(updated_at, NOW())
WHERE encounter_id = 'e1';

ALTER TABLE clinic_lab_report
  ADD COLUMN project_name VARCHAR(128) NULL AFTER report_name,
  ADD COLUMN title VARCHAR(128) NULL AFTER project_name,
  ADD COLUMN report_type VARCHAR(16) NULL COMMENT 'LIS/手工' AFTER source,
  ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT '已审核' AFTER report_type,
  ADD COLUMN apply_dept VARCHAR(64) NULL,
  ADD COLUMN apply_doctor VARCHAR(64) NULL,
  ADD COLUMN apply_time DATETIME NULL,
  ADD COLUMN clinical_note VARCHAR(255) NULL,
  ADD COLUMN report_url VARCHAR(512) NULL;

UPDATE clinic_lab_report
SET project_name = report_name,
    title = report_name,
    report_type = CASE WHEN source = '手工' THEN '手工' ELSE 'LIS' END,
    status = '已审核',
    apply_dept = '内分泌科',
    apply_time = report_time
WHERE project_name IS NULL;

ALTER TABLE clinic_lab_item
  ADD COLUMN starred TINYINT(1) NOT NULL DEFAULT 0 AFTER sort_no;