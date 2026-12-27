USE nutritional_system;

DELETE FROM clinic_edu_template WHERE id LIKE 'ex-%';

INSERT INTO clinic_edu_template (id, scope, edu_type, category, name, description, content) VALUES
('ex-dm-1500', 'public', 'exchange', '疾病能量方案', '糖尿病 1500kcal 交换份', '控糖能量档 · 蛋白 20% / 脂肪 25% / 碳水 55%',
 '{"crowd":"糖尿病","kcal":1500,"proteinPct":20,"fatPct":25,"carbPct":55}'),
('ex-gdm-1800', 'public', 'exchange', '疾病能量方案', '妊娠糖尿病 1800kcal 交换份', '妊糖能量档 · 蛋白 18% / 脂肪 25% / 碳水 57%',
 '{"crowd":"妊娠","kcal":1800,"proteinPct":18,"fatPct":25,"carbPct":57}'),
('ex-tumor-2000', 'public', 'exchange', '疾病能量方案', '肿瘤高蛋白 2000kcal 交换份', '高蛋白供能 · 蛋白 25% / 脂肪 30% / 碳水 45%',
 '{"crowd":"肿瘤","kcal":2000,"proteinPct":25,"fatPct":30,"carbPct":45}'),
('ex-gen-1800', 'public', 'exchange', '一般方案', '一般人群 1800kcal 交换份', '均衡供能 · 蛋白 15% / 脂肪 25% / 碳水 60%',
 '{"crowd":"","kcal":1800,"proteinPct":15,"fatPct":25,"carbPct":60}');