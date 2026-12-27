-- M9 营养宣教：资料模板 + 患者宣教记录
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_edu_template (
  id           VARCHAR(36)   NOT NULL PRIMARY KEY,
  scope        VARCHAR(16)   NOT NULL DEFAULT 'public',
  edu_type     VARCHAR(32)   NOT NULL DEFAULT 'edu',
  category     VARCHAR(64)   NULL,
  name         VARCHAR(128)  NOT NULL,
  description  VARCHAR(255)  NULL,
  content      MEDIUMTEXT    NOT NULL,
  enabled      TINYINT(1)    NOT NULL DEFAULT 1,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clinic_edu_record (
  id             VARCHAR(36)   NOT NULL PRIMARY KEY,
  encounter_id   VARCHAR(36)   NOT NULL,
  patient_id     VARCHAR(36)   NOT NULL,
  edu_type       VARCHAR(32)   NOT NULL DEFAULT 'edu',
  title          VARCHAR(128)  NOT NULL,
  description    VARCHAR(255)  NULL,
  content        MEDIUMTEXT    NOT NULL,
  dept_name      VARCHAR(64)   NULL,
  status         VARCHAR(16)   NOT NULL DEFAULT 'submitted',
  operator_id    VARCHAR(36)   NULL,
  operator_name  VARCHAR(64)   NULL,
  edu_time       DATETIME      NOT NULL,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cer_encounter (encounter_id),
  KEY idx_cer_time (edu_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELETE FROM clinic_edu_template WHERE id IN ('et1','et2','et3','et4','et5','et6','et8','et9');
INSERT INTO clinic_edu_template (id, scope, category, name, description, content) VALUES
('et1', 'public', '肿瘤患者', '肿瘤缺铁性贫血的健康营养宣教', '肿瘤相关贫血饮食与铁剂要点',
 '<p>肿瘤患者缺铁性贫血的原因较多，治疗时间较长，需持续关注饮食与铁剂使用。</p><p><b>■ 饮食营养方式</b></p><ol><li>适当增加动物性食物摄入，如动物血、瘦肉、鱼类等。</li><li>搭配富含维生素 C 的食物促进铁吸收；避免茶、咖啡与含铁餐同食。</li></ol><p><b>■ 食物选择</b></p><p>宜选：瘦肉、动物血、黑木耳、芝麻、绿叶菜、柑橘类水果等。</p><p>宜少：浓茶、咖啡、高磷加工食品等。</p><p><b>■ 铁剂治疗</b></p><p>口服铁剂宜空腹或餐间服用；如有胃肠不适可改为餐后，并遵医嘱调整疗程。</p>'),
('et2', 'public', '呼吸系统疾病', '慢性阻塞性肺疾病营养宣教', 'COPD 能量蛋白与进餐节奏',
 '<p>慢阻肺患者常伴能量消耗增加与食欲下降，需保证优质蛋白与适量能量。</p><p>建议少食多餐，餐后避免立即平卧；限制产气食物，按医嘱调整液体与盐分。</p>'),
('et3', 'public', '肾脏疾病', '慢性肾脏病低蛋白饮食宣教', 'CKD 蛋白质量与优质蛋白比例',
 '<p>在医师指导下控制蛋白质总量，优先选择优质蛋白；注意钾、磷与钠的摄入限制。</p>'),
('et4', 'public', '消化系统疾病', '肝硬化腹水饮食宣教', '限钠、优质蛋白与分期进食',
 '<p>限钠饮食，保证优质蛋白；有肝性脑病风险时按医嘱调整蛋白来源与总量。</p>'),
('et5', 'public', '妊娠期疾病', '妊娠期糖尿病营养宣教', '餐次分配与碳水总量管理',
 '<p>控制总能量与碳水质量，规律三餐+加餐；监测血糖并配合运动指导。</p>'),
('et6', 'public', '营养素缺乏', '维生素D缺乏营养宣教', '日照、饮食与补充剂提示',
 '<p>适当日照；增加富含维生素 D 食物；补充剂剂量遵医嘱。</p>'),
('et8', 'public', '食物过敏与食物不耐受', '食物过敏原回避宣教', '标签阅读与交叉污染防范',
 '<p>明确过敏原后严格回避；阅读预包装食品标签；注意外食交叉污染风险。</p>'),
('et9', 'public', '消化系统疾病', '2型糖尿病饮食营养宣教', '控糖、餐次分配与食物交换',
 '<p>控制总能量与精制碳水，优先选择低 GI 主食；规律三餐并配合加餐，避免低血糖。</p><p>增加蔬菜与优质蛋白，限制含糖饮料与高油煎炸食品；按医嘱监测血糖。</p>');

DELETE FROM clinic_edu_record WHERE id IN ('edu1','edu2');
INSERT INTO clinic_edu_record
  (id, encounter_id, patient_id, edu_type, title, description, content, dept_name, status,
   operator_id, operator_name, edu_time)
VALUES
('edu1', 'e1', 'p1', 'edu', '2型糖尿病饮食营养宣教', '控糖、餐次分配与食物交换',
 '控制总能量与精制碳水，优先选择低 GI 主食；规律三餐并配合加餐，避免低血糖。\n增加蔬菜与优质蛋白，限制含糖饮料与高油煎炸食品；按医嘱监测血糖。',
 '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('edu2', 'e5', 'p5', 'edu', '慢性肾脏病低蛋白饮食宣教', 'CKD 蛋白质量与优质蛋白比例',
 '在医师指导下控制蛋白质总量，优先选择优质蛋白；注意钾、磷与钠的摄入限制。',
 '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 5 DAY));
