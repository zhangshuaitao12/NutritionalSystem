-- 商品库存检索字段（对齐 1216 医嘱 §5.4）
USE nutritional_system;

ALTER TABLE clinic_product
  ADD COLUMN code VARCHAR(64) NULL COMMENT '编码' AFTER name,
  ADD COLUMN stock_qty INT NOT NULL DEFAULT 100 AFTER sort_no,
  ADD COLUMN liquid VARCHAR(16) NULL COMMENT '默认单次液量 ml' AFTER freq,
  ADD COLUMN density DECIMAL(10,4) NULL COMMENT 'kcal/ml' AFTER liquid,
  ADD COLUMN pack_content DECIMAL(10,2) NULL COMMENT '包装含量(与剂量单位一致)' AFTER density,
  ADD COLUMN risk_tags VARCHAR(256) NULL COMMENT '膳食风险提示标签，逗号分隔' AFTER pack_content;

UPDATE clinic_product SET code = id WHERE code IS NULL OR code = '';

UPDATE clinic_product SET
  stock_qty = 120,
  liquid = '80',
  density = 1.22,
  pack_content = 22,
  risk_tags = NULL
WHERE id = 'prod-1';

UPDATE clinic_product SET stock_qty = 80, liquid = '50', density = 0.8, pack_content = 10, risk_tags = NULL WHERE id = 'prod-2';
UPDATE clinic_product SET stock_qty = 60, liquid = '200', density = 1.0, pack_content = 50, risk_tags = NULL WHERE id = 'prod-3';
UPDATE clinic_product SET stock_qty = 45, liquid = '60', density = 0.9, pack_content = 15, risk_tags = NULL WHERE id = 'prod-4';
UPDATE clinic_product SET stock_qty = 200, liquid = '500', density = 1.0, pack_content = 500, risk_tags = NULL WHERE id = 'prod-5';
UPDATE clinic_product SET stock_qty = 30, liquid = '250', density = 2.0, pack_content = 250, risk_tags = NULL WHERE id = 'prod-p1';
UPDATE clinic_product SET stock_qty = 40, liquid = '250', density = 0.4, pack_content = 250, risk_tags = NULL WHERE id = 'prod-p2';
UPDATE clinic_product SET
  stock_qty = 500,
  liquid = NULL,
  density = NULL,
  pack_content = 1,
  risk_tags = '低盐,糖尿病饮食'
WHERE id = 'prod-d1';