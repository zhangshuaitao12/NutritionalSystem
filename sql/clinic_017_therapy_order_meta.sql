-- 医嘱扩展字段：剂型 / 开单科室 / 配送餐次（对齐 1216 原型）
USE nutritional_system;

ALTER TABLE clinic_order
  ADD COLUMN prep VARCHAR(8) NULL COMMENT '肠内制剂：粉/液；肠外膳食为-' AFTER category,
  ADD COLUMN order_dept VARCHAR(32) NULL DEFAULT '营养科' AFTER prep,
  ADD COLUMN deliver_meal VARCHAR(16) NULL DEFAULT '早餐' AFTER order_dept;