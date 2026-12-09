# 中国食物成分表标准版（第 6 版）· 能量和一般营养成分

> 供华医汇宇 **膳食医嘱 / 营养素分析** 原型与需求准备。  
> **版权**：原书版权归原作者及出版社所有。本文件由公开 OCR/结构化数据整理，仅供华医汇宇原型与需求准备；正式商用须取得授权数据源，并以正式出版物为准。  
> **数据质量**：电子内容基于 OCR/视觉识别，可能存在错误；Tr=痕迹量按 0；—/空=缺失(null)；带*为引用国外数据。

## 文件

| 文件 | 说明 |
|------|------|
| `china-fct-v6.full.json` | 全量 1677 条，61 亚类 |
| `china-fct-v6.sample.json` | 临床常用样本（约 103 条） |
| `build-fct-v6.mjs` | 从 Sanotsu CSV 重新生成 |
| `原型设计/html/js/data/china-fct-v6.sample.json` | 原型侧同结构样本 |

## 数据口径

- 计量基础：每100g可食部
- 结构化来源：[Sanotsu/china-food-composition-data](https://github.com/Sanotsu/china-food-composition-data)
- 网页对照：[FoodSect 讨论帖](https://foodsect.com/d/1932-zhong-guo-shi-wu-cheng-fen-biao-biao-zhun-ban-di-6-ban-neng-liang-he-shi-wu-yi-ban-ying-yang-cheng-fen)
- 原书：杨月欣 主编.《中国食物成分表》标准版 第6版. 北京大学医学出版社

## 与系统营养素键对齐

本 JSON 的 `foods[].nutrients` 已映射到 `mock-therapy.js` 的 `NUTRIENT_KEYS` 常用键：

| 系统键 | 原表字段 | 单位 |
|--------|----------|------|
| energy | energyKCal | kcal |
| energyKj | energyKJ | kJ |
| protein / fat / carb | protein / fat / CHO | g |
| fiber | dietaryFiber | g |
| cholesterol | cholesterol | mg |
| va | vitaminA | μg RAE |
| vb1 / vb2 / niacin / vc / ve | thiamin / riboflavin / niacin / vitaminC / vitaminETotal | mg |
| ca / p / k / na / mg / fe / zn / se / cu / mn | Ca…Mn | mg 或 μg(Se) |

原书本表**未覆盖**、系统侧仍有的键（摄入按 0 / 另数据源补）：  
`cl` / `i` / `mo` / `f` / `cr` / `vd` / `vk` / `vb6` / `vb12` / `pantothenic` / `folate` / `biotin` / `choline` / `fiberSoluble` / `fiberInsoluble`

### 特殊值

| 原值 | JSON |
|------|------|
| 数值 | number |
| `Tr` | `0`，`flags[key]="trace"` |
| `—` / 空 | `null`，`flags[key]="na"` |
| 带 `*` | 去星后的 number，`flags[key]="foreign"` |

## 条目结构

```json
{
  "code": "012001x",
  "name": "稻米（代表值）",
  "nameEn": "Rice, grained",
  "category": "谷类及其制品",
  "subCategory": "稻米",
  "categoryKey": "谷类及其制品-稻米",
  "edible": 100,
  "isRepresentative": true,
  "remark": "",
  "basis": "per_100g_edible_portion",
  "nutrients": { "energy": 346, "protein": 7.9, "fat": 0.9, "carb": 77.2 },
  "flags": { "fiber": "na" }
}
```

代码末尾 `x` 或名称含「代表值」→ `isRepresentative: true`，膳食配餐优先用代表值。

## 分类汇总

| 大类 | 亚类数 | 条目数 |
|------|--------|--------|
| 畜肉类及其制品 | 6 | 196 |
| 蛋类及其制品 | 4 | 30 |
| 动物油脂类 | 1 | 7 |
| 干豆类及其制品 | 6 | 81 |
| 谷类及其制品 | 6 | 112 |
| 坚果种子类 | 2 | 64 |
| 菌藻类 | 2 | 66 |
| 其他类 | 1 | 21 |
| 禽肉类及其制品 | 5 | 71 |
| 乳类及其制品 | 6 | 240 |
| 蔬菜类及其制品 | 8 | 313 |
| 薯类淀粉及其制品 | 2 | 26 |
| 水果类及其制品 | 6 | 182 |
| 鱼虾蟹贝类 | 5 | 249 |
| 植物油 | 1 | 19 |
| **合计** | **61** | **1677** |


## 膳食治疗接入建议

1. **菜品/食材主数据**挂 `foodCode`，用量按可食部克数；营养素 = `nutrients × (用量g / 100) × (edible/100)`（若用量已按可食部计，则不再乘 edible）。
2. **代表值优先**：同名多条时默认 `isRepresentative`；无代表值再用产地备注条。
3. **与营养设定对照**：仅使用系统已有键；原书缺键不在本表硬补。
4. **正式环境**：替换为授权电子版/院内食材库；本 OCR 包仅作 0-1 原型。

## 重新生成

```bash
# 下载 CSV 后
curl -L -o food_composition_full.csv "https://raw.githubusercontent.com/Sanotsu/china-food-composition-data/main/json_data_v3_20260825_qwen38max_kimi_k3_fixed_en/food_composition_full.csv"
node build-fct-v6.mjs ./food_composition_full.csv
```

生成日期：2026-12-06
