# 营养系统（后台管理 + 诊疗）

合并后的统一工程：后台管理系统与华医汇宇智能营养诊疗系统共用同一后端，前端分两个子工程。

## 技术栈（统一）

- 前端：Vue 2 + Element UI + Vue CLI
- 后端：Java 8 + Spring Boot 2.7 + MyBatis-Plus + Spring Security + JWT
- 数据库：MySQL 8（库名 `nutritional_system`，账号 `root` / 密码 `123456`）

## 目录结构

```text
nutritionalSystem/
├── server/                 # 统一后端（admin + clinic）
├── sql/
│   ├── init.sql            # 后台管理表与种子
│   ├── clinic_001_core_schema.sql
│   ├── clinic_002_seed_m1.sql
│   ├── clinic_003_screening.sql
│   ├── clinic_004_assessment.sql
│   ├── clinic_005_diagnosis.sql
│   ├── clinic_006_therapy.sql
│   ├── clinic_007_inpatients_align.sql
│   ├── clinic_008_rounds_consult.sql
│   ├── clinic_009_prepare_delivery.sql
│   ├── clinic_010_education.sql
│   ├── clinic_011_lab_history_monitor.sql
│   ├── clinic_012_delivery_work_order.sql
│   ├── clinic_013_discharged_patients.sql
│   ├── clinic_015_history_lab_align_1216.sql  # 病史九项 + 检验扩展（1216 原型）
│   └── clinic_016_rescreen_tasks.sql          # 筛评复查任务
└── web/
    ├── admin/              # 后台管理前端（:8081）
    └── clinic/             # 诊疗系统前端（:8082）
```

## 功能模块

### 后台管理

1. 审批管理（医嘱/采购/库存审批）
2. 数据管理（营养筛查/诊断/设定/医嘱，支持导入导出）
3. 院区仓库
4. 组织机构（含同步）
5. 用户管理（含同步）
6. 角色管理
7. 系统管理-字典表管理

### 诊疗系统（P0-A）

- UI 壳：对齐原型白侧栏 / 顶栏 / 多页签 / Hy token 与组件样式（菜单未实现页进占位）
- M1：登录 stub、工作站、在院患者列表、患者详情壳、核心表结构
- M2/M3：营养筛查 / 评估（1216 定稿 **9+8** 量表，选表填写计分落库；`scripts/export-scales-from-1216.js` 同步题目）
- M4：营养诊断（49 种 ICD 字典，下达/签名/作废，可插入筛查评估依据）
- M5：营养治疗（营养设定 + 开临嘱：肠内/肠外/膳食，签名/停止/作废）
- M6：病历总览时间线（聚合入院 / 筛 / 评 / 诊 / 治 / 查房 / 会诊）
- M7：查房任务 + 患者查房登记 / 计划；会诊列表 + 患者会诊登记（模板 / 同步演示）
- M8：配制列表 / 配制工单；配送列表
- M9：营养宣教（资料模板 + 患者宣教记录；运动/食谱等后续扩展）
- M10：检验检查（1216：同步/手工/关注/曲线/作废）/ 病史只读同步九项 / 营养监测聚合；工作台真实待办统计
- M11：配送工单（创建 / 执行确定 / 异常登记，对齐配制工单）
- M12：出院患者列表（按出院日查询，可进详情 / 病历总览）
- M13：工作组患者 / 工作组管理（科室病区范围 + 成员权限细分，对齐需求 M01-03）
- M14：筛评复查列表（任务表 + 工作台待复筛/待复评 + 提交筛评后自动生成下次任务）
- M15：营养治疗 · 营养素分析弹层（1216：明细/占比环图/餐次供能比 + 列表/开嘱维度）；医嘱暂存/续编（`status=draft`）；存为/引入个人模板（`therapyTemplates.js` + 公共种子）；开嘱离开确认 / 服务项目入口 toast / 当日有效 / 膳食高级筛选与调整日期；肠内剂型+可用天数/能量密度自动算、肠外 NPC:N（`therapyOrderCalc.js`）；医嘱 `prep/order_dept/deliver_meal`（`clinic_017`）；库存商品检索 `GET /v1/products/search`（§5.4，`clinic_018`）；提交 `nutrientSnapshot` / `mealEnergy` / `dietPlan`（§5.5，`clinic_019`）；膳食详情按 `dietPlan` 多日展示；分析聚合优先快照与 `mealEnergy`；营养设定对齐 1216（公式 Tab / 微量营养素 / 停止作废，`clinic_020`）；肠内/肠外高级筛选 + 库存检索加载更多（`subCategory`）；医嘱模板入库（`clinic_021`）；执行单只读落库（`clinic_022` + 演示种子 `clinic_024`，对齐 1216：新开嘱无执行行、M10~M12 不写回）；营养分析肠内设定 `enteralTargets`

营养治疗（M06）逐步验收见：[docs/M06_营养治疗_验收清单.md](docs/M06_营养治疗_验收清单.md)（含演示 toast 与 PRD 边界）。

## 快速启动

### 1. 初始化数据库

```bash
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/init.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_001_core_schema.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_002_seed_m1.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_003_screening.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_004_assessment.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_005_diagnosis.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_006_therapy.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_007_inpatients_align.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_008_rounds_consult.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_009_prepare_delivery.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_010_education.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_011_lab_history_monitor.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_012_delivery_work_order.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_013_discharged_patients.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_014_workgroup.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_015_history_lab_align_1216.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_016_rescreen_tasks.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_017_therapy_order_meta.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_018_product_inventory.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_019_order_nutrient_snapshot.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_020_nutrition_setting_align.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_021_therapy_templates.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_022_order_execution.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_024_therapy_demo_seed.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_025_diet_ingredients.sql
C:\mysql\bin\mysql.exe -uroot -p123456 --default-character-set=utf8mb4 < sql/clinic_026_scales_full_catalog.sql
```

量表 JSON 变更后需**重启后端**（`ScaleDefinitionStore` 启动时加载）；目录元数据可单独跑 `clinic_026`。

### 2. 启动后端

```bash
cd server
set JAVA_HOME=C:\Program Files\Java\jdk1.8.0_131
d:\tools\apache-maven-3.9.6\bin\mvn.cmd -s d:\tools\apache-maven-3.9.6\conf\settings-nutrition.xml spring-boot:run
```

后端地址：`http://localhost:8080/api`

也可双击：`start-server.bat`

### 3. 启动前端

建议使用 Node 16+（`d:\tools\node-v16.20.2-win-x64`）：

后台管理：

```bash
set PATH=d:\tools\node-v16.20.2-win-x64;%PATH%
cd web\admin
npm install
npm run serve
```

诊疗系统：

```bash
set PATH=d:\tools\node-v16.20.2-win-x64;%PATH%
cd web\clinic
npm install
npm run serve
```

也可双击：

- `start-web-admin.bat` → `http://localhost:8081`
- `start-web-clinic.bat` → `http://localhost:8082`

## 登录账号

### 后台管理

- 用户名：`admin`
- 密码：`admin123`

### 诊疗系统

| 账号 | 密码 | 姓名 |
| --- | --- | --- |
| liyy | demo | 李营养 |
| wangyy | demo | 王营养 |
| admin | demo | 系统管理员 |
