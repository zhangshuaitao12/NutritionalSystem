# YST（医膳通）接口文档

| 项 | 内容 |
| --- | --- |
| 来源 | `e:\营养系统\YST接口文档.docx` |
| 用途 | 互联互通 / 免登录跳转 / 数据同步设计基线 |
| 对应模块 | 业务系统 M24 互联互通、M01-07 免登录跳转、M04 筛评、M05 诊断、M10 收费、M09 LIS、M17 质控等 |
| 整理版本 | V0.1 |
| 日期 | 2026-11-10 |

> 说明：由原 Word「2 API文档」整理为 Markdown，字段与样例尽量保留原文口径；原文笔误或歧义在「备注 / 待澄清」中标注。

---

## 1. 接口总览

| 编号 | 接口名称 | 路径 | 方向（设计理解） | 关联业务 |
| --- | --- | --- | --- | --- |
| 2.1 | 科室同步 | `dept/syncDeptToSaas` | HIS → 营养 | 基础设置-科室 |
| 2.2 | 院方账号同步 | `/doctor/syncToSaaS` | HIS → 营养 | 基础设置-用户 |
| 2.3 | 患者诊疗信息同步 | `/patient/syncToSaaS` | HIS → 营养 | 患者工作站、诊疗主数据 |
| 2.4 | 第三方医生免登录跳转 | `/apis/ystHis/tranView`（GET） | HIS/护理 → 营养 | 免登录跳转 |
| 2.5 | 患者出院 | `/patient/syncDischargePatient` | HIS → 营养 | 出院患者 |
| 2.6 | 营养风险筛查（NRS2002） | `/apis/ystHis/nrs2002rs` | HIS → 营养 | 营养筛评 |
| 2.7 | 接收 His 处方消息 | （原文未给出完整路径） | HIS → 营养 | 肠内医嘱/收费 |
| 2.8 | 收费状态更新 | `/bill/updateBillStatus` | HIS → 营养 | 收费中心 |
| 2.9 | 会诊申请 | `/apis/ystHis/hisSyncConsultation` | HIS → 营养 | 会诊患者 |
| 2.10 | 会诊意见 | `/apis/ystHis/hisSyncConsultationOpinion` | HIS ↔ 营养（待确认） | 会诊意见同步 |
| 2.11 | LIS 系统同步 | `/lis/syncToSaaS` | LIS → 营养 | 监测中心 |
| 2.12 | 质控对接 | （按院方要求另定） | 双方协商 | 质控中心 / 数据上报 |
| 2.13 | 膳食医嘱（含营养诊断字段） | `/workbench/diagnosis` | HIS → 营养 | 营养诊断 / 膳食医嘱 |

### 通用响应约定（多数接口）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| code | Int | `200` 成功；其他失败（部分业务有专用错误码） |
| msg | String | 提示信息 |
| data | 视接口 | 可选，如操作结果数、单号等 |

---

## 2. 接口明细

### 2.1 科室同步接口

- **路径**：`dept/syncDeptToSaas`
- **说明**：HIS 同步科室到营养系统（SaaS）。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| saveDeptOnHisParamDtos | 科室 JSON 数组 | Object | — | 是 | `"saveDeptOnHisParamDtos":[]` |

#### saveDeptOnHisParamDtos[]

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| deptCode | 科室编码 | String | 100 | 是 | |
| deptParentCode | 上级科室编码 | String | 100 | 是 | 一级科室上级填空白；样例为 `"0"` |
| deptName | 科室名称 | String | 50 | 是 | |
| deptDesc | 科室描述 | String | 200 | 否 | |
| deptId | 科室 id | String | 50 | 否 | |
| updateTime | 数据更新时间 | String | 50 | 是 | `yyyy-MM-dd HH:mm:ss` |

#### 请求样例

```json
{
  "saveDeptOnHisParamDtos": [
    {
      "deptCode": "11330022",
      "deptDesc": "测试导入",
      "deptId": "",
      "deptName": "测试科室his",
      "updateTime": "2021-08-30 10:00:00",
      "deptParentCode": "0"
    }
  ]
}
```

#### 返回参数

| 字段 | 描述 | 类型 | 备注 |
| --- | --- | --- | --- |
| code | 操作码 | Int | `200` 成功 |
| msg | 提示 | String | `"成功"` |
| data | 返回值 | Int | 原文：大于 1 表示操作成功（样例为 `1`，口径待确认） |

```json
{ "code": 200, "msg": "成功", "data": 1 }
```

---

### 2.2 院方账号信息同步接口

- **路径**：`/doctor/syncToSaaS`
- **说明**：同步院方职工账号；入参为 JSON 对象数组（样例根字段为 `saveUsersParams`）。

#### 请求参数（数组元素）

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| deptCode | 医生所属科室代码 | String | 50 | 是 | 对应科室编码 |
| doctorRoleType | 院方角色类型 | String | 3 | 是 | `1`医生 `2`护士 `3`仓管 `4`收费员 `5`配制员；无法判断时统一归护士 |
| skillPoints | 擅长 | String | 600 | 否 | |
| userBirth | 出生日期 | String | 20 | 否 | `2000-01-01`（样例有 `20190102`） |
| userDesc | 职工简介 | String | 6000 | 否 | |
| userEducation | 学历 | String | 20 | 否 | 如：本科 |
| userEmail | 邮箱 | String | 50 | 否 | |
| userIdcard | 身份证号码 | String | 50 | 否 | |
| userLoginId | 登录名 | String | 50 | 是 | HIS 登录账号，一般是工号 |
| userLoginPassword | 登录密码 | String | 50 | 否 | 不填默认 `123456` |
| userMarry | 婚姻状况 | String | 1 | 否 | `0`已婚 `1`未婚 |
| userMobile | 手机号码 | String | 20 | 否 | |
| userName | 姓名 | String | 50 | 是 | |
| userNation | 民族 | String | 100 | 否 | 如：汉族 |
| userNowAddress | 现居地址 | String | 200 | 否 | |
| userPolitical | 政治面貌 | String | 50 | 否 | 如：党员 |
| userRegisterAddress | 户籍地址 | String | 200 | 否 | |
| userSex | 性别 | String | 1 | 是 | `F`女 `M`男 `O`其他 |
| userTitle | 职称 | String | 100 | 否 | 如：护师 |
| userWorkNo | 工号 | String | 20 | 否 | |
| updateTime | 数据更新时间 | String | 50 | 是 | `yyyy-MM-dd HH:mm:ss` |

#### 请求样例

```json
{
  "saveUsersParams": [
    {
      "deptCode": "0001",
      "doctorRoleType": "1",
      "skillPoints": "技能点",
      "userBirth": "20190102",
      "userDesc": "医生简介",
      "userEducation": "本科",
      "userEmail": "123@123.com",
      "userIdcard": "123321",
      "userLoginId": "123aa",
      "userLoginPassword": "11",
      "userMarry": "0",
      "userMobile": "13232223333",
      "userName": "莫医生",
      "userNation": "中国",
      "userNowAddress": "广东省广州市番禺区",
      "userPolitical": "党员",
      "userRegisterAddress": "广东省广州市番禺区",
      "userSex": "M",
      "userTitle": "营养师",
      "updateTime": "2021-08-30 10:00:00",
      "userWorkNo": "001123"
    }
  ]
}
```

#### 返回

| 字段 | 说明 |
| --- | --- |
| code | `200` 成功，其他失败 |
| msg | 提示 |

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.3 患者诊疗信息同步接口

- **路径**：`/patient/syncToSaaS`
- **原文备注**：目前提供的接口：缺少身高、体重、主诉、现病史、既往史（但参数表中已有相关字段，可能为历史备注，**对接前需与院方再确认**）。
- **样例根字段**：`saveUsersParams`（命名易与账号接口混淆，设计时建议按「患者同步」理解）。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| tfType | 看诊类型 | String | 2 | 是 | `0`门诊 `1`住院 |
| patName | 患者姓名 | String | 200 | 是 | 新增患者必传 |
| patSex | 患者性别 | String | 2 | 是 | `F`/`M`/`O` |
| patCardid | 身份证号 | String | 200 | 否 | |
| patBirth | 出生日期 | String | 50 | 建议填写 | `YYYY-MM-DD`，影响业务 |
| patAge | 年龄 | int | — | 否 | |
| patNation | 民族 | String | 200 | 建议填写 | 自治区/州/盟等场景建议填 |
| patAddress | 住址 | String | 200 | 否 | |
| patPhone | 联系电话 | String | 200 | 建议填写 | |
| patEmail | 邮箱 | String | 200 | 否 | |
| patProfession | 职业 | String | 200 | 否 | |
| patMedicalCardNo | 诊疗卡号 | String | 200 | 否 | |
| patHeight | 身高 | BigDecimal | 15,2 | 建议填写 | 单位 cm；影响筛评；门诊可无；住院可后补推 |
| patWeight | 体重 | BigDecimal | 15,2 | 建议填写 | 单位 kg；同上 |
| patAllergicFoods | 过敏食物 | String | 200 | 否 | |
| patAllergicDrugs | 过敏药品 | String | 200 | 否 | |
| patWorkType | 体力活动 | String | 2 | 否 | `01`静态 `02`轻 `03`中 `04`中（原文两处均为中体力，待澄清） |
| patGroupType | 人群类型 | String | 2 | 否 | `01`普通 `02`孕妇(早) `03`孕妇(中) `04`孕妇(晚) `05`乳母 |
| deptCode | 科室编码 | String | 50 | 是 | |
| deptName | 科室名称 | String | 200 | 是 | |
| tfHospNo | 门诊号/住院号 | String | 50 | 是 | 需确认多次入院是否相同 |
| tfInhospDate | 入院日期 | String | 20 | 入院必填 | 住院必填，`YYYY-MM-DD` |
| register_time | 挂号时间 | String | 50 | 挂号必填 | 门诊必填，`yyyy-MM-dd hh:mm:ss` |
| tfWard | 病区名称 | String | 200 | 住院影响业务必填 | 仅住院 |
| tfSickroom | 房号 | String | 200 | 否 | 仅住院 |
| tfBed | 床号 | String | 200 | 住院影响业务必填 | 仅住院 |
| tfHospitalIdentity | 院方标识 | String | 200 | 是 | 多次入院保持不变的患者唯一标识 |
| tfChiefComplaint | 主诉 | String | 5000 | 建议填写 | 影响业务 |
| tfPreIllnessHistory | 现病史 | String | 5000 | 建议填写 | 影响业务 |
| tfPastIllnessHistory | 既往病史 | String | 5000 | 建议填写 | 影响业务 |
| personalHistory | 个人史 | String | 5000 | 否 | |
| marriageHistory | 婚育史、月经史 | String | 5000 | 否 | |
| familyHistory | 家族史 | String | 5000 | 否 | |
| tfInitialDiagnosis | 初步诊断 | String | 5000 | 建议填写 | |
| tfInitialOpinions | 初步处理意见 | String | 5000 | 否 | |
| url360 | 360 数据地址 | String | 200 | 否 | |
| description360 | 360 数据文本 | String | 2000 | 否 | |
| pacsUrl | PACS 数据地址 | String | 200 | 否 | |
| pacsDescription | PACS 数据文本 | String | 2000 | 否 | |
| lisUrl | LIS 数据地址 | String | 200 | 否 | |
| lisDescription | LIS 数据文本 | String | 2000 | 否 | |
| updateTime | 数据更新时间 | String | 200 | 是 | |
| beHospStatus | 在院状态 | String | 20 | 否 | 在院/出院/预出院；视图对接则必填 |
| dischargeTime | 出院时间 | String | 20 | 否 | `2022-02-01 10:00:00`；视图对接已出院必填 |
| serialNumber | 就诊流水号 | String | 50 | 是 | 同一患者每次入院不同 |

#### 请求样例（节选结构）

```json
{
  "saveUsersParams": [
    {
      "tfType": "0",
      "patName": "张大明",
      "patCardid": "120022",
      "serialNumber": "521632",
      "patBirth": "1985-01-11",
      "patAge": "34",
      "patNation": "汉",
      "patSex": "F",
      "deptCode": "900010",
      "deptName": "心脏科",
      "tfHospNo": "273618919",
      "tfHospitalIdentity": 12122,
      "updateTime": "2020-11-21 13:32:44"
    }
  ]
}
```

#### 返回

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.4 第三方医生免登录接口（签名方式）

- **方法**：GET（浏览器打开）
- **路径**：`/apis/ystHis/tranView`
- **场景**：护理系统（住院）筛查界面；医生工作站（门诊+住院）开方界面 / 看筛查界面；点击后免登录跳转营养系统。
- **部署**：`http://IP:Port/...`（上线后提供）
- **浏览器兼容**：避免 360 浏览器 10.0.1581.0（中文乱码）、IE、Chrome 49 以下。

#### 示例 URL

```text
http://IP:Port/apis/ystHis/tranView?userLoginId=4&deptCode=11&userName=test&patName=patTest&patSex=F&tfHospNo=4&tfType=0&patCardid=440101010101012135&patDeptCode=22&doctorRoleType=1&tfHospitalIdentity=12111&tfHospTimes=1&serialNumber=60434761&routeName=EnteralNutrition&isUpdateDept=1&timestamp=1663145782&sign=25525xxxx
```

#### Query 参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| userLoginId | 院方登录名 | String | 50 | 是 | 对应账号同步的登录名 |
| deptCode | 医生科室代码 | String | 50 | 是 | |
| userName | 医生名称 | String | 50 | 是 | |
| patName | 患者姓名 | String | 200 | 是 | `routeName=home` 可不传 |
| patSex | 患者性别 | String | 2 | 是 | `F`/`M`/`O`；home 可不传 |
| tfHospNo | 门诊号/住院号 | String | 50 | 是 | home 可不传 |
| tfType | 看诊类型 | String | 2 | 是 | `0`门诊 `1`住院；home 可不传 |
| patCardid | 身份证号 | String | 50 | 是 | home 可不传 |
| patDeptCode | 患者科室代码 | String | 50 | 是 | home 可不传 |
| doctorRoleType | 角色类型 | String | 3 | 是 | `1`医生 `2`护士 `3`仓管 `4`收费员 `5`配制员 |
| tfHospitalIdentity | 患者院方唯一标识 | String | 200 | 是 | 需与患者同步接口/视图中标识一致；home 可不传 |
| tfHospTimes | 住院次数 | int | 10 | 是 | |
| serialNumber | 住院流水号 | String | 50 | （原文未标必填） | |
| routeName | 跳转类型 | String | 20 | 是 | 见下表 |
| isUpdateDept | 是否更新医生科室 | String | — | 否 | `1`更新 `0`不更新 |
| timestamp | 请求时间戳 | long | — | 是 | 精确到毫秒（样例似秒级，待确认） |
| sign | 签名 | String | — | 是 | MD5 32 位小写 |

#### routeName 取值

| 身份/场景 | routeName |
| --- | --- |
| 医生 | `EnteralNutrition` |
| 护士 | `NutritionScreening` |
| 仓管 | `Warehouse` |
| 财务 | `OutpatientorHospitalization` |
| 药品配制员 | `EN-PrepackagedPrescription` |
| 首页 | `home` |

#### 错误码

| 状态码 | 含义 |
| --- | --- |
| 140095 | 请求过期 |
| 140096 | 签名不一致 |

#### 签名规则

1. 按**与请求相同顺序**拼接参数，末尾追加双方约定 `key`，得到待签名字符串。  
2. 对待签名字符串做 MD5（32 位小写）。  
3. 将 `sign` 拼在请求参数最后。

**示例**

- 请求参数：  
  `userLoginId=4&deptCode=11&userName=test&patName=patTest&patSex=F&tfHospNo=4&tfType=0&patCardid=440101010101012135&patDeptCode=22&doctorRoleType=1&tfHospitalIdentity=12111&routeName=EnteralNutrition&isUpdateDept=1&timestamp=1663145782`
- key：`ggbg`
- 待签名字符串：上述参数 + `ggbg`
- MD5：`ec93c2191e71f7e45a3855427c7122d9`
- 最终 URL 追加：`&sign=ec93c2191e71f7e45a3855427c7122d9`

---

### 2.5 患者出院接口

- **路径**：`/patient/syncDischargePatient`
- **说明**：HIS 同步出院患者到营养系统；支持批量。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| patientList | 出院患者列表 | List | — | 是 | 见下表 |

#### patientList[]

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| tfType | 看诊类型 | String | 2 | 是 | `0`门诊 `1`住院 |
| tfHospNo | 门诊号/住院号 | String | 200 | 是 | |
| tfHospitalIdentity | 院方标识 | String | 200 | 是 | 多次入院不变 |
| out_time | 出院时间 | String | 50 | 是 | 住院必填，`yyyy-MM-dd hh:mm:ss` |

#### 请求样例

```json
{
  "patientList": [
    {
      "tfHospitalIdentity": "患者院方唯一标识",
      "tfType": "0",
      "tfHospNo": "门诊号"
    },
    {
      "tfHospitalIdentity": "患者院方唯一标识",
      "tfType": "1",
      "tfHospNo": "住院号"
    }
  ]
}
```

> 样例未含 `out_time`，与必填说明不一致，对接时需确认。

#### 返回示例

```json
{ "code": 200, "msg": "成功" }
```

```json
{ "code": 400, "msg": "门诊号或住院号不能为空" }
```

---

### 2.6 营养风险筛查（成人营养风险筛查 / NRS2002）

- **路径**：`/apis/ystHis/nrs2002rs`

#### 请求参数（顶层）

| 字段名称 | 字段描述 | 类型 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- |
| userLoginId | 医生登录名 | String | 是 | 与 HIS 一致，医生唯一标识 |
| patient | 患者信息 | Object | 是 | 见下表 |
| answer | 答案列表 | Object | 是 | 见下表 |
| createTime | 创建时间 | String | 是 | `yyyy-MM-dd HH:mm:ss` |
| scrNo | 筛查号 | String | 是 | 筛查唯一标识 |
| surveyTime | 筛查时间 | String | 是 | `yyyy-MM-dd HH:mm:ss` |

#### patient

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 备注 |
| --- | --- | --- | --- | --- | --- |
| tfHospitalIdentity | 院方标识 | String | 100 | 是 | |
| patName | 姓名 | String | 200 | 是 | |
| patSex | 性别 | String | 2 | 是 | `F`/`M`/`O` |
| tfHospNo | 门诊号/住院号 | String | 50 | 是 | |
| tfType | 就诊类型 | String | 2 | 是 | `0`门诊 `1`住院 |
| patCardid | 身份证 | String | 50 | 是 | |
| patDeptCode | 就诊科室编码 | String | 50 | 是 | |

#### answer

| 字段名称 | 字段描述 | 类型 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- |
| height | 身高（cm） | String | 否 | `180` / `180.00` |
| weight | 体重（kg） | String | 否 | |
| bmi | BMI | String | 否 | `18.5` |
| albuminLessThirty | 白蛋白&lt;30g/L 替代条件 | String | 否 | `1` |
| nutReqIncLight | 营养需要量轻度增加选项 | List | 否 | 见原文选项 1~8；如 `["1","2"]` |
| nutReqIncModerate | 营养需要量中度增加 | List | 否 | 选项 1~5 |
| nutReqIncSerious | 营养需要量重度增加 | List | 否 | 选项 1~4 |
| weightLoss | 1~3 月体重下降 | String | 否 | `1`~`4` |
| eatLess | 一周进食减少 | String | 否 | `1`~`4` |
| ageScore | 年龄评分 | String | 否 | `1` 70 以下；`2` 70 及以上 |
| scrResult | 筛查结论 | String | 是 | |
| scrScore | 筛查分数 | String | 是 | |

#### 返回

| 字段 | 说明 |
| --- | --- |
| code | `200` 成功 |
| msg | 提示 |
| data | 筛查单号 |

```json
{ "code": 200, "msg": "成功", "data": "筛查单号" }
```

---

### 2.7 接收 His 处方消息

- **路径**：原文**未给出完整接口地址**（待补）。
- **关键说明**：  
  - 可用 `prescriptionId` 作为处方唯一标识；同一 `prescriptionId` 的营养制剂一起收费（整收），退费/作废同理。  
  - `nutritionHisCode` 作为营养制剂价格编码及唯一标识。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 必传 | 示例/备注 |
| --- | --- | --- | --- | --- |
| tfType | 看诊类型 | String | 是 | `0`门诊 `1`住院 |
| prescriptionId | 处方收费 id | String | 是 | |
| ealDate | 开方日期 | String | 是 | `2024-04-01 08:09:10` |
| deptCode | 开方医生科室 code | String | 是 | |
| deptName | 开方医生科室名称 | String | 是 | |
| prescriptionMoney | 处方金额 | BigDecimal | 是 | |
| patId | 患者唯一标识 | String | 是 | |
| tfHospNo | 住院号/门诊号 | String | 是 | |
| billId | 收费 Id | String | 是 | |
| dtList | 产品明细 | Object/List | 是 | 见下表 |
| patName | 患者姓名 | String | 是 | |
| patSex | 患者性别 | String | 是 | |
| patDeptCode | 患者科室 | String | 是 | |
| userName | 医生姓名 | String | 是 | |
| patMedicalCardNo | 就诊卡号 | String | 否 | |
| ealType | 处方类型 | String | 否 | `0`配制 `1`预包装 |
| serialNumber | 就诊流水号 | String | 否 | |

#### dtList[]

| 字段名称 | 字段描述 | 类型 | 必传 | 示例/备注 |
| --- | --- | --- | --- | --- |
| nutritionName | 产品名称 | String | 是 | |
| nutritionStyle | 规格 | String | 是 | `1000g/袋` |
| nutritionPackageUnit | 包装单位 | String | 是 | |
| nutritionDosage | 用量 | String | 是 | |
| nutritionDosageUnit | 用量单位 | String | 是 | |
| nutritionNum | 数量 | BigDecimal | 是 | |
| prescriptionMoney | 总金额 | BigDecimal | 是 | |
| nutritionSalePrice | 单价 | BigDecimal | 是 | |
| nutritionHisCode | 院方编码 | String | 是 | |
| nutritionWay | 用法 | String | 是 | 如口服 |
| nutritionFrequency | 频次 | String | 是 | |
| nutritionDays | 用药天数 | Integer | 否 | |
| totalDosage | 总用量 | String | 否 | |
| totalDosageUnit | 总用量单位 | String | 否 | |
| nutritionConfigSalePrice | 用量销售价格 | BigDecimal | 否 | |

#### 请求样例

```json
{
  "prescriptionId": "123445556",
  "tfType": "0",
  "ealDate": "2024-04-01 08:09:10",
  "deptCode": "123",
  "deptName": "临床营养科",
  "prescriptionMoney": 84.22,
  "patId": "7385993",
  "tfHospNo": "7385993",
  "billId": "78545621",
  "dtList": [
    {
      "nutritionName": "匀浆膳",
      "nutritionStyle": "1000g/袋",
      "nutritionPackageUnit": "g",
      "nutritionDosage": "100",
      "nutritionDosageUnit": "g",
      "nutritionNum": 1,
      "prescriptionMoney": 84.22,
      "nutritionSalePrice": 84.22,
      "nutritionHisCode": "99900088",
      "nutritionWay": "口服",
      "nutritionFrequency": "一天一次",
      "nutritionDays": 1,
      "totalDosage": "100",
      "totalDosageUnit": "g",
      "nutritionConfigSalePrice": 84.22
    }
  ],
  "patName": "张三",
  "patSex": "M",
  "patDeptCode": "123",
  "userName": "李医生",
  "patMedicalCardNo": "7385993",
  "ealType": "0",
  "serialNumber": "89"
}
```

---

### 2.8 收费状态更新接口

- **路径**：`/bill/updateBillStatus`
- **作用**：HIS 开方后，同步已收费等状态到医膳通/营养系统。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| prescriptionId | 处方单 id | String | 50 | 是 | 可扫描处方二维码获得 |
| billStatus | 收费状态 | String | 1 | 是 | `0`已收费 `1`待收费 `2`已作废 `3`已退费 |
| updateUser | 操作用户 id | String | 50 | 否 | |
| updateUserName | 操作用户名称 | String | 50 | 是 | 交易操作人 |
| billWay | 收费方式 | String | 50 | 是 | 原文：`hisPay=其他收费`；用 hisPay 时医膳通无法退费 |

#### 请求样例

```json
{
  "billStatus": "0",
  "prescriptionId": "1176672022050250752",
  "updateUser": "4",
  "updateUserName": "4",
  "billWay": "0"
}
```

#### 返回

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.9 会诊申请接口

- **路径**：`/apis/ystHis/hisSyncConsultation`

#### 请求参数

| 名称 | 类型 | 是否必须 | 备注 |
| --- | --- | --- | --- |
| tfHospitalIdentity | string | 必须 | 院方标识 |
| hisApplyId | string | 必须 | HIS 会诊申请 ID |
| consultationType | string | 必须 | 会诊类型（HIS 传入） |
| reqDeptCode | string | 必须 | 请求会诊科室编码 |
| reqDeptName | string | 必须 | 请求会诊科室名称 |
| reqDocName | string | 必须 | 请求会诊医生姓名 |
| reqDate | string | 非必须 | `yyyy-MM-dd HH:mm:ss` |
| consultationExpandList | List | 非必须 | 会诊医生及科室列表 |
| consultationStatus | integer | 必须 | `0`待会诊 `1`已会诊 `2`已作废 |
| consultationPurpose | string | 非必须 | 会诊目的 |
| medicalRecordAbstract | string | 非必须 | 病历摘要 |
| userConsultationId | string | 必须 | 会诊医生登录账号 |

#### consultationExpandList[]

| 名称 | 类型 | 是否必须 | 备注 |
| --- | --- | --- | --- |
| consultationDeptCode | string | 必须 | 会诊科室编码 |
| consultationDeptName | string | 必须 | 会诊科室名称 |
| consultationDocName | string | 必须 | 会诊医生 |

#### 请求样例

```json
{
  "tfHospitalIdentity": "院方标识",
  "hisApplyId": "HIS会诊申请ID",
  "consultationType": "会诊类型(由HIS传进来)",
  "reqDeptCode": "请求会诊科室编码",
  "reqDeptName": "请求会诊科室名称",
  "reqDocName": "请求会诊医生姓名",
  "reqDate": "请求会诊日期",
  "consultationStatus": 1,
  "consultationPurpose": "请求会诊目的",
  "medicalRecordAbstract": "病历摘要",
  "userConsultationId": "会诊医生登录账号",
  "consultationExpandList": [
    {
      "consultationDeptCode": "会诊科室编码",
      "consultationDeptName": "会诊科室名称",
      "consultationDocName": "会诊医生"
    }
  ]
}
```

#### 返回

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.10 会诊意见接口

- **路径**：`/apis/ystHis/hisSyncConsultationOpinion`
- **设计备注**：业务需求中会诊意见由营养系统填写并回写院方；本接口字段形态偏「写入营养侧」。方向（HIS→营养 / 营养→HIS）**待对接确认**。

#### 请求参数

| 名称 | 类型 | 是否必须 | 备注 |
| --- | --- | --- | --- |
| hisApplyId | string | 必须 | HIS 会诊申请 ID |
| userConsultationId | string | 必须 | 会诊医生登录账号 |
| consultationDeptCode | string | 必须 | 会诊科室编码 |
| consultationDeptName | string | 必须 | 会诊科室名称 |
| consultationDocName | string | 必须 | 会诊医生 |
| consultationOpinion | string | 非必须 | 会诊意见 |
| consultationStatus | integer | 必须 | `0`待会诊 `1`已会诊 `2`已作废 |
| consultationDate | string | 必须 | 会诊日期；原文格式写为 `yyy-MM-dd HH:mm:ss`（疑似少一个 y） |

#### 请求样例

```json
{
  "hisApplyId": "HIS会诊申请ID",
  "userConsultationId": "会诊医生登录账号",
  "consultationDeptCode": "会诊科室编码",
  "consultationDeptName": "会诊科室名称",
  "consultationDocName": "会诊医生",
  "consultationOpinion": "会诊意见",
  "consultationStatus": 1,
  "consultationDate": "会诊日期"
}
```

#### 返回

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.11 LIS 系统同步接口

- **路径**：`/lis/syncToSaaS`

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| tfHospNo | 门诊号/住院号 | String | 50 | 是 | |
| patName | 病人名字 | String | 200 | 是 | |
| patSex | 病人性别 | String | 2 | 是 | `F`/`M`/`O` |
| patCardid | 病人身份证 | String | 200 | （未标） | |
| patMedicalCardNo | 病人就诊卡 | String | 200 | （未标） | |
| url | 数据地址 | String | 200 | 是 | |
| description | 数据文本 | String | 2000 | 否 | |
| tfHospitalIdentity | 院方标识 | String | 200 | 是 | 对接方患者 id |

#### 请求样例

```json
{
  "tfHospNo": "20190329141121947036151",
  "patName": "测试患者",
  "patSex": "F",
  "patCardid": "333221818",
  "patMedicalCardNo": "3381392018",
  "url": "http://xxxx/xx",
  "description": "20190329141121947036151",
  "tfHospitalIdentity": "12122"
}
```

#### 返回

```json
{ "code": 200, "msg": "成功" }
```

---

### 2.12 质控对接

- **说明**：按医院要求确定对接方式与数据内容；需与营养科及相关第三方系统共同沟通。
- **设计动作**：另出《质控对接 / 数据上报口径》文档（P1）。

---

### 2.13 膳食医嘱（接口实为诊断+膳食医嘱同步）

- **路径**：`/workbench/diagnosis`
- **说明**：HIS 开的膳食医嘱同步给营养系统（字段含 `foodAdvice`）；同时包含营养诊断相关字段。
- **支持批量**。

#### 请求参数

| 字段名称 | 字段描述 | 类型 | 长度 | 必填 | 示例/备注 |
| --- | --- | --- | --- | --- | --- |
| userLoginId | 诊断医生 | String | 50 | 是 | 与医生同步接口登录名一致 |
| tfHospitalIdentity | 患者院方标识 | String | 200 | 是 | 通常为患者唯一 id |
| createTime | 诊断时间 | String | 50 | 否 | `yyyy-MM-dd HH:mm:ss`，默认接收时间 |
| diaBasis | 诊断依据 | String | 5000 | 否 | 建议参考 ICD-11 或 krause 营养诊断 |
| diaDisease | 营养诊断 | String | 5000 | 是 | 无则传空字符串 `" "` |
| diaDoctorAdvice | 营养医嘱 | String | 5000 | 否 | |
| foodAdvice | 膳食医嘱 | String | 5000 | 是 | 如「少渣半流质」「低盐低脂饮食」 |
| serialNumber | 就诊流水号 | String | 50 | 是 | 同一患者每次入院 |

#### 请求样例

```json
[
  {
    "tfHospitalIdentity": "患者院方唯一标识",
    "userLoginId": "医生唯一标识",
    "serialNumber": "521632",
    "createTime": "2021-02-24 15:21:15",
    "diaBasis": "月经的第一天，且伴有下腹部疼痛",
    "diaDisease": "痛经",
    "diaDoctorAdvice": "少渣半流质",
    "foodAdvice": "少渣半流质"
  }
]
```

#### 返回示例

```json
{ "code": 200, "msg": "成功", "data": "诊断单号（19位数字）" }
```

```json
{ "code": 23001, "msg": "医生不存在，请再次同步医生信息" }
```

```json
{ "code": 23004, "msg": "患者不存在，请先同步患者信息" }
```

---

## 3. 关键主数据与对接依赖

建议设计与联调时按如下依赖顺序理解：

```text
科室同步(2.1)
  → 账号同步(2.2)
    → 患者诊疗同步(2.3)
      → 免登录跳转(2.4) / 筛查(2.6) / 会诊(2.9-2.10) / 诊断膳食(2.13) / LIS(2.11)
      → 处方(2.7) → 收费状态(2.8)
      → 出院(2.5)
质控(2.12)：单独协商
```

### 关键标识字段（贯穿多接口）

| 标识 | 含义 | 出现接口 |
| --- | --- | --- |
| `tfHospitalIdentity` | 患者院方唯一标识（多次入院不变） | 2.3 / 2.4 / 2.5 / 2.6 / 2.9 / 2.11 / 2.13 |
| `tfHospNo` | 门诊号/住院号 | 2.3 / 2.4 / 2.5 / 2.6 / 2.7 / 2.11 |
| `serialNumber` | 就诊流水号（每次入院） | 2.3 / 2.4 / 2.7 / 2.13 |
| `userLoginId` | 院方登录名 | 2.2 / 2.4 / 2.6 / 2.13 |
| `prescriptionId` | 处方唯一标识（整收整退） | 2.7 / 2.8 |
| `hisApplyId` | HIS 会诊申请 ID | 2.9 / 2.10 |

---

## 4. 待澄清清单（设计前建议对齐）

| # | 问题 | 出处 |
| --- | --- | --- |
| 1 | 2.3 文首称「缺少身高体重主诉等」，但参数表已有，以哪版为准？ | 2.3 |
| 2 | 患者多次入院时 `tfHospNo` 是否变化？ | 2.3 |
| 3 | `patWorkType` 的 `03`/`04` 原文均为「中体力活动」？ | 2.3 |
| 4 | 2.7 完整路径、HTTP Method、是否有统一网关前缀？ | 2.7 |
| 5 | 2.5 样例缺少必填 `out_time` | 2.5 |
| 6 | 2.4 `timestamp`「精确到毫秒」与样例秒级是否一致？签名是否含 `tfHospTimes`/`serialNumber`？ | 2.4 |
| 7 | 2.10 会诊意见是 HIS→营养还是营养→HIS？ | 2.10 |
| 8 | 2.8 `billWay` 枚举值：`hisPay` 与样例 `"0"` 关系？ | 2.8 |
| 9 | 2.1 返回 `data`「大于 1 成功」与样例 `1` 冲突 | 2.1 |
| 10 | 2.12 质控 / 数据上报具体字段与周期 | 2.12 |
| 11 | Base URL、鉴权（除免登录签名外）、环境与错误码全集 | 全文 |

---

## 5. 修订记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V0.1 | 2026-11-10 | 自 `YST接口文档.docx` 整理为 Markdown，补充总览、依赖关系与待澄清项 |
