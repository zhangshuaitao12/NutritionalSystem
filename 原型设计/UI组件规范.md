# 原型 UI 组件规范（纯 HTML）

| 项 | 内容 |
| --- | --- |
| 主题色 | `#00A478` |
| 工程路径 | `原型设计/html` |
| 样式目录 | `css/tokens.css` · `css/app.css` · `css/components.css` |
| 入口 | **双击 `index.html`**（无需构建） |
| 展示页 | `ui-kit.html` |

---

## 1. 设计 Token

定义于 `html/css/tokens.css`：

- 主色：`--hy-color-primary: #00A478`
- 主色浅底 / 描边：`--hy-color-primary-soft` / `--hy-color-primary-border`
- 聚焦光晕：`--hy-color-focus-ring`
- 危险 / 警告：红、橙语义色（中风险文案色 `--hy-color-warning-text`）
- 风险标签：`risk-high` / `risk-mid` / `risk-low`
- 页面最小宽度：`--hy-page-min-width: 1280px`
- 左右结构右侧面板：`--hy-side-panel-w: 280px`（筛查/评估/开嘱等统一，勿各写一套）

后续页面**不要写死零散色值**，优先用 CSS 变量。

---

## 2. 组件类名（`css/components.css`）

| 类名 | 用途 |
| --- | --- |
| `.hy-btn` / `--primary` `--ghost` `--secondary` `--link` `--danger` `--icon` | 按钮；`--icon` 方形图标钮（如列表「+」）；危险操作用 `--danger` |
| `HyWidgets.linkBtn(attr, id, text)` | 操作列文字按钮；文案为「删除/停止/作废/移除」时自动套 `--danger` |
| `HyWidgets.confirm` / `confirmDanger` | 危险操作二次确认弹框（作废/停止/删除/移除等） |
| `.hy-input` / `.hy-input__suffix` | 单行输入；带单位时后缀浅底分隔（见 ui-kit） |
| `input[readonly]` / `:disabled` | 只读/禁用浅底，不可获焦（`HyWidgets.lockNonEditableFields`） |
| `[data-hy-select]` + `js/hy-widgets.js` | 可搜索下拉（主题色面板，可清空） |
| `[data-hy-date]` + `js/hy-widgets.js` | 日期面板（主题色选中/今天/清除） |
| `.hy-checkbox` | 复选 |
| `.hy-panel` | 内容面板 |
| `.screen-form-layout` | 左右结构：左主区 + 右栏 `var(--hy-side-panel-w)` |
| `.thr-order__chrome` | 左栏工具行（搜索/操作），**不在**内容面板内 |
| `.screen-form-main` / `.thr-order__scroll` | 左内容面板：中滚动 + 底营养素对照 |
| `.screen-score-panel` | 右栏汇总/评分；跨工具行+内容面板等高，底栏操作钉住 |
| `.hy-table-wrap` + `.hy-table` | 数据表格；表头吸顶；**默认单行省略**；空值 `-`；数字列 `.is-num` |
| `.hy-table td.is-wrap` | 本就多行的单元格（保留换行，不省略） |
| `.hy-table--sticky-ends` | 宽表：首列 + 末列（操作）横向固定 |
| `.hy-table--sticky-patient` | 患者列表：关注 + 住院号 + 操作固定 |
| `HyWidgets.syncTableCellTips` | 超长单行单元格自动 `data-tip`；`autoMount` 内会调用 |
| `.action-cell` + `HyWidgets.linkBtn` | 操作列；删除/停止/作废/移除自动红色 |
| `.hy-tag` / `--risk-*` | 标签 |
| `.hy-tabs` | 选项卡 |
| `.filters` | 查询区（自适应换行） |
| `[data-tip]` + `.hy-tooltip` | 图标/按钮悬停提示 |
| `HyWidgets.toast(msg, type)` | 顶部 Toast（success/info/warning/error） |
| `HyWidgets.confirmDanger(action, subject, fn)` | 例：`confirmDanger('作废', '该医嘱', fn)` |

图标：`js/icons.js` → `hyIcon(name, size)`。  
悬停提示：给元素加 `data-tip="文案"`（勿再用原生 `title` 以免双提示）。

---

## 3. 页面设计前置原则

**避免不必要的辅助标签与说明，让布局本身发挥解释作用。**

- 用分区、标题、列名、按钮与字段标签表达含义；不堆 hint / 副标题复述标题。
- 外层已有区块标题时，内层不要再重复强调同一语义。
- 仅保留决策与操作所需文案；安全风险提示、校验/离开确认、截断全文的 `data-tip` 可保留。

---

## 4. 使用约定（原型阶段）

1. 只做静态演示：数据写死 / 本地 mock，不接数据库与真实接口。  
2. 业务页布局：查询区 → 列表区 → 详情跳转。  
3. **新增页只加在 `原型设计/html`**，并更新 `js/menu.js`。  
4. 交付整夹 `html/`，对方双击 `index.html` 查看。  
5. 不做 Vue/Vite 打包交付。  
6. 操作列「删除 / 停止 / 作废 / 移除」统一红色：优先 `HyWidgets.linkBtn(...)`；**点击后须 `HyWidgets.confirmDanger` 二次确认再执行**。  
7. 表格/详情等字段空值统一显示英文 `-`（不要用 `—` / 空串占位）。  
8. 业务列表宽表默认加 `hy-table--sticky-ends`；患者列表用 `hy-table--sticky-patient`（示例见 `ui-kit.html`）。  
9. 表格默认单行不换行、超出省略；超长 hover 用系统 tooltip。本就多行的单元格加 `is-wrap`（或内部 `.cell-stack` / `<br>`）。勿给 `td` 加会改 `display` 的 `.ellipsis` 内联块写法。

---

## 5. 本地预览

直接双击：

`原型设计/html/index.html`
