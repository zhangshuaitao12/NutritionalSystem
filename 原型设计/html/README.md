# 华医汇宇 · 纯 HTML 静态原型（正式交付）

**双击 `index.html` 即可浏览**，无需 Node / npm / 构建。

主题色：`#00A478`  
公共样式：`css/` · 壳子与菜单：`js/shell.js` + `js/menu.js`

## 怎么发给客户 / 研发

1. 将整个 `原型设计/html` 文件夹打包成 zip  
2. 对方解压后双击打开 **`index.html`**  
3. 从左侧菜单进入「在院患者」等页面

## 已有页面

| 文件 | 说明 |
| --- | --- |
| `index.html` | 个人工作台 |
| `patients-in.html` | 在院患者列表（查询 / 筛选 / 表格） |
| `rounds-tasks.html` | 查房任务列表 |
| `consult-list.html` | 会诊患者列表（同步院方 / 登记 / 模板） |
| `delivery-list.html` | 配送列表 |
| `prepare-list.html` | 配制列表 |
| `prepare-orders.html` | 配制工单（列表 / 执行合并 / 异常） |
| `patient-detail.html` | 患者详情（`?id=p1&tab=timeline` 病历总览；`tab=history` 病史只读） |
| `ui-kit.html` | 基础控件示意 |
| `placeholder.html` | 其余菜单占位（`?title=xxx`） |

## 新增页面约定

1. 在本目录新增 `xxx.html`（复制 `placeholder.html` 或 `patients-in.html` 骨架）  
2. `body` 上设置 `data-page="唯一标识"`，与 `js/menu.js` 中该项的 `page` 一致  
3. 在 `js/menu.js` 把对应菜单的 `href` 改成新文件  
4. 页面内容放在 `<div id="page-root">…</div>` 内，脚本顺序保持：

```html
<script src="js/icons.js"></script>
<script src="js/menu.js"></script>
<script src="js/hy-widgets.js"></script>
<script src="js/shell.js"></script>
<!-- 页面私有脚本 -->
```

5. 下拉 / 日期 / 标签录入 / 下拉多选用公共组件（主题色面板，勿用原生 select/date）：

```html
<div id="f-dept" data-hy-select data-placeholder="查询科室"
     data-options='[{"label":"内分泌科","value":"内分泌科"}]' style="width:140px"></div>
<div id="f-date" data-hy-date data-placeholder="入院起" style="width:140px"></div>
<div id="f-tags" data-hy-tags data-placeholder="回车添加" data-value='["海鲜"]'></div>
<div id="f-multi" data-hy-multiselect data-placeholder="请选择"
     data-options='[{"label":"海鲜","value":"海鲜"}]' data-value='[]'></div>
<!-- 读写：HyWidgets.getValue / setValue；tags/multiselect 值为字符串数组 -->
```

6. 图标悬停提示 / Toast（公共样式在 `css/components.css`）：

```html
<button type="button" data-tip="消息">...</button>
<script>
  HyWidgets.toast('成功关注')              // success
  HyWidgets.toast('余额偏低', 'warning')
</script>
```

7. 表格固定列（公共样式）：

```html
<!-- 首列 + 操作列 -->
<table class="hy-table hy-table--sticky-ends">...</table>
<!-- 患者列表：关注 + 住院号 + 操作 -->
<table class="hy-table hy-table--sticky-patient">...</table>
```

8. 交互只用原生 JS + 本地 mock，不要引入构建工具

## 说明

- 旧 Vue 工程 `原型设计/nutrition-prototype` **不再扩展**，仅作历史草稿  
- 后续所有新增原型页只加在本目录
