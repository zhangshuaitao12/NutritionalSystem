-- M04：全量量表目录（对齐 1216 定稿 9+8）
USE nutritional_system;

INSERT INTO scale_template (
  id, code, name, full_name, category, version, ref_source, description,
  biz_type, score_unit, enabled, need_anthropometry, content_tier
) VALUES
(
  'sc-child-nrs', 'child-nrs', '儿童营养风险筛查表', '儿童营养风险筛查表',
  '儿童', 'v1.0', '儿童住院患者营养风险筛查实践规范（行业参考）', '疾病风险、饮食、体重变化、人体测量',
  'screening', '分', 1, 1, 'prod'
),
(
  'as-diet-recall', 'diet-recall', '膳食回顾', '膳食回顾',
  '膳食评估', 'v1.0', '24 小时/三日膳食回顾法', '近 24 小时或三日膳食摄入回顾',
  'assessment', '分', 1, 0, 'prod'
),
(
  'as-glim', 'glim', 'GLIM营养不良诊断2.0', 'GLIM 营养不良诊断 2.0',
  '诊断评估', 'v2.0', 'Global Leadership Initiative on Malnutrition（GLIM）', '表型标准 + 病因标准（体重丢失、BMI、肌肉减少、摄食/吸收障碍、炎症）',
  'assessment', '分', 1, 0, 'prod'
),
(
  'sc-mna-sf-chas', 'mna-sf-chas', '微型营养筛查表（MNA-SF）', '微型营养筛查表（MNA-SF）',
  '老年筛查', 'T/CHAS 10-2-12-2020', '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）', '摄食、体重、活动、急性病/创伤、神经精神、BMI',
  'screening', '分', 1, 1, 'prod'
),
(
  'sc-mna-sf', 'mna-sf', 'MNA-SF', '简易微型营养评定 MNA-SF',
  '老年筛查', 'v1.1', 'Mini Nutritional Assessment Short Form（MNA-SF）', '食量、体重、活动、心理创伤/急性病、精神心理、BMI',
  'screening', '分', 1, 1, 'prod'
),
(
  'as-mna', 'mna', '老年人营养不良风险评估表（MNA）', '老年人营养不良风险评估表（MNA）',
  '老年评估', 'T/CHAS 10-2-12-2020', '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）', '筛查+评估共 18 项，含蛋白质摄入与人体测量',
  'assessment', '分', 1, 0, 'prod'
),
(
  'sc-must', 'must', 'MUST', '营养不良通用筛查工具 MUST',
  '成人筛查', 'v1.0', 'BAPEN Malnutrition Universal Screening Tool（MUST）', 'BMI、体重丢失、摄入不足',
  'screening', '分', 1, 1, 'prod'
),
(
  'sc-nrs2002-inpatient', 'nrs2002-inpatient', '成年住院患者营养风险筛查表（NRS2002）', '成年住院患者营养风险筛查表（NRS2002）',
  '成人筛查', 'NRS2002', '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）', '疾病评分、营养状况受损、年龄',
  'screening', '分', 1, 0, 'prod'
),
(
  'sc-nrs2002', 'nrs2002', '成年人营养风险筛查表', '成年人营养风险筛查表',
  '成人筛查', 'v1.2', '《2021年质控工作改进目标》（国卫医质量便函〔2021〕51号）', '营养状况、疾病严重程度、年龄',
  'screening', '分', 1, 0, 'prod'
),
(
  'sc-nutric', 'nutric', 'Nutric', '重症营养风险 Nutric',
  '重症', 'v1.0', 'Nutrition Risk in the Critically Ill（NUTRIC）', '年龄、APACHE、器官衰竭、并发症、ICU 时间等',
  'screening', '分', 1, 0, 'prod'
),
(
  'as-pg-sga', 'pg-sga', '肿瘤患者主观营养评估表', '肿瘤患者主观营养评估表（PG-SGA）',
  '肿瘤评估', 'v2.0', 'Patient-Generated Subjective Global Assessment（PG-SGA）', '体重下降率、进食、症状、活动技能、合并疾病、应激、体格检查',
  'assessment', '分', 1, 0, 'prod'
),
(
  'as-physical', 'physical', '体格检查', '体格检查',
  '体格评估', 'v1.0', '营养体格检查（行业参考）', '皮下脂肪、肌肉消耗、水肿等体格征象',
  'assessment', '分', 1, 0, 'prod'
),
(
  'sc-pons', 'pons', 'PONS', '围术期营养筛查 PONS',
  '围术期', 'v1.0', 'Perioperative Nutrition Screen（PONS）', 'BMI、6 月体重下降、一周摄入、白蛋白',
  'screening', '分', 1, 1, 'prod'
),
(
  'as-preg-weight', 'preg-weight', '孕期体重增长评估', '孕期体重增长评估',
  '孕产妇', 'v1.0', '孕期体重增长评估（行业参考）', '孕前 BMI、孕周、体重增长与推荐范围比较',
  'assessment', '分', 1, 0, 'prod'
),
(
  'as-sarc-f', 'sarc-f', '肌少症量表 (SARC-F)', '肌少症量表（SARC-F）',
  '肌少症', 'v1.0', 'SARC-F 肌少症快速筛查量表', '力量、辅助行走、起立、爬楼梯、跌倒',
  'assessment', '分', 1, 0, 'prod'
),
(
  'as-sga', 'sga', '主观整体评估表 (SGA)', '主观整体评估表（SGA）',
  '综合评估', 'T/CHAS 10-2-12-2020', '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）', '体重下降、饮食改变、胃肠道症状、活动能力、应激反应、肌肉萎缩、皮下脂肪丢失、踝部水肿（A/B/C 级）',
  'assessment', '级', 1, 0, 'prod'
),
(
  'sc-stamp', 'stamp', '儿科营养不良筛查表（STAMP）', '儿科营养不良筛查表（STAMP）',
  '儿童', 'T/CHAS 10-2-12-2020', '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）', '诊断影响、营养摄入、生长发育',
  'screening', '分', 1, 1, 'prod'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  full_name = VALUES(full_name),
  category = VALUES(category),
  version = VALUES(version),
  ref_source = VALUES(ref_source),
  description = VALUES(description),
  biz_type = VALUES(biz_type),
  score_unit = VALUES(score_unit),
  enabled = VALUES(enabled),
  need_anthropometry = VALUES(need_anthropometry),
  content_tier = VALUES(content_tier);
