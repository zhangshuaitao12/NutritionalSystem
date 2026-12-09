<script setup>
import { ref } from 'vue'
import {
  HyButton,
  HyInput,
  HySelect,
  HyDatePicker,
  HyTextarea,
  HyFormItem,
  HyTag,
  HyTable,
  HyModal,
  HyPanel,
  HyPagination,
  HyCheckbox,
  HyRadioGroup,
  HyTabs,
  HyIcon,
  iconNames,
} from '../components/ui'

const keyword = ref('张三')
const dept = ref('营养科')
const admitFrom = ref('')
const admitTo = ref('2026-11-10')
const remark = ref('')
const checked = ref(true)
const onlyRound = ref(false)
const risk = ref('high')
const tab = ref('btn')
const page = ref(1)
const modalOpen = ref(false)

const deptOptions = [
  { label: '营养科', value: '营养科' },
  { label: '内分泌科', value: '内分泌科' },
  { label: 'ICU', value: 'ICU' },
]

const riskOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'mid' },
  { label: '低风险', value: 'low' },
]

const tabItems = [
  { key: 'btn', label: '按钮' },
  { key: 'form', label: '表单' },
  { key: 'table', label: '表格' },
]

const columns = [
  { key: 'hospNo', title: '住院号', width: '110px' },
  { key: 'name', title: '姓名', width: '90px' },
  { key: 'dept', title: '科室' },
  { key: 'ward', title: '病区' },
  { key: 'risk', title: '风险', width: '100px' },
  { key: 'action', title: '操作', width: '160px', align: 'left' },
]

const tableData = [
  {
    id: 1,
    hospNo: 'ZY202611001',
    name: '张三',
    dept: '内分泌科',
    ward: '内分泌一区',
    risk: 'high',
  },
  {
    id: 2,
    hospNo: 'ZY202611002',
    name: '李四',
    dept: 'ICU',
    ward: '重症监护',
    risk: 'mid',
  },
  {
    id: 3,
    hospNo: 'ZY202611003',
    name: '王五',
    dept: '营养科',
    ward: '营养病区',
    risk: 'low',
  },
]
</script>

<template>
  <div class="hy-page">
    <h1 class="hy-page-title">UI 组件库</h1>
    <p class="hy-page-desc">
      主题色 <code>#00A478</code>。后续业务原型统一使用
      <code>src/components/ui</code> 下的 Hy* 组件。
    </p>

    <section class="hy-section">
      <h2 class="hy-section-title">图标 HyIcon（面性扁平）</h2>
      <HyPanel>
        <p class="icon-tip">用法：<code>&lt;HyIcon name="home" :size="16" /&gt;</code>，颜色继承 currentColor 或传 color。</p>
        <div class="icon-grid">
          <div v-for="name in iconNames" :key="name" class="icon-item">
            <HyIcon :name="name" :size="20" color="var(--hy-color-primary)" />
            <span>{{ name }}</span>
          </div>
        </div>
      </HyPanel>
    </section>

    <section class="hy-section">
      <h2 class="hy-section-title">按钮 HyButton</h2>
      <HyPanel>
        <div class="hy-row">
          <HyButton type="primary">主按钮</HyButton>
          <HyButton type="secondary">次按钮</HyButton>
          <HyButton type="ghost">描边按钮</HyButton>
          <HyButton type="danger">危险按钮</HyButton>
          <HyButton type="link">文字按钮</HyButton>
          <HyButton type="primary" disabled>禁用</HyButton>
        </div>
        <div class="hy-row" style="margin-top: 12px">
          <HyButton size="sm">小尺寸</HyButton>
          <HyButton size="md">中尺寸</HyButton>
          <HyButton size="lg">大尺寸</HyButton>
          <HyButton type="primary" @click="modalOpen = true">打开弹框</HyButton>
        </div>
      </HyPanel>
    </section>

    <section class="hy-section">
      <h2 class="hy-section-title">标签 HyTag</h2>
      <HyPanel>
        <div class="hy-row">
          <HyTag>默认</HyTag>
          <HyTag type="primary">主题</HyTag>
          <HyTag type="warning">预警</HyTag>
          <HyTag type="danger">异常</HyTag>
          <HyTag type="risk-high">高风险</HyTag>
          <HyTag type="risk-mid">中风险</HyTag>
          <HyTag type="risk-low">低风险</HyTag>
        </div>
      </HyPanel>
    </section>

    <section class="hy-section">
      <h2 class="hy-section-title">表单 HyFormItem / Input / Select / Date / Checkbox</h2>
      <HyPanel title="查询条件示意">
        <HyFormItem label="患者姓名" required>
          <HyInput v-model="keyword" placeholder="请输入姓名" clearable />
        </HyFormItem>
        <HyFormItem label="科室">
          <HySelect v-model="dept" :options="deptOptions" placeholder="查询科室" clearable filterable />
        </HyFormItem>
        <HyFormItem label="入院时间">
          <div class="hy-row">
            <HyDatePicker v-model="admitFrom" placeholder="入院起" style="width: 160px" />
            <span style="color: var(--hy-color-text-placeholder)">至</span>
            <HyDatePicker v-model="admitTo" placeholder="入院止" style="width: 160px" />
          </div>
        </HyFormItem>
        <HyFormItem label="风险等级">
          <HyRadioGroup v-model="risk" :options="riskOptions" />
        </HyFormItem>
        <HyFormItem label="筛选">
          <div class="hy-row">
            <HyCheckbox v-model="checked" label="仅看我关注的患者" />
            <HyCheckbox v-model="onlyRound" label="明日查房" />
            <HyCheckbox label="禁用示例" disabled />
          </div>
        </HyFormItem>
        <HyFormItem label="备注" tip="原型演示用，静态展示即可">
          <HyTextarea v-model="remark" placeholder="请输入备注" />
        </HyFormItem>
        <div class="hy-row" style="padding-left: 108px">
          <HyButton type="primary">查询</HyButton>
          <HyButton type="ghost">重置</HyButton>
        </div>
      </HyPanel>
    </section>

    <section class="hy-section">
      <h2 class="hy-section-title">表格 HyTable + 分页</h2>
      <HyPanel title="在院患者列表示意" :padded="false">
        <template #extra>
          <HyButton size="sm" type="secondary">导出</HyButton>
        </template>
        <div style="padding: 0 0 8px">
          <HyTable :columns="columns" :data="tableData">
            <template #risk="{ row }">
              <HyTag v-if="row.risk === 'high'" type="risk-high">高风险</HyTag>
              <HyTag v-else-if="row.risk === 'mid'" type="risk-mid">中风险</HyTag>
              <HyTag v-else type="risk-low">低风险</HyTag>
            </template>
            <template #action>
              <HyButton type="link" size="sm">详情</HyButton>
              <HyButton type="link" size="sm">关注</HyButton>
            </template>
          </HyTable>
          <div style="padding: 0 16px 12px">
            <HyPagination v-model="page" :total="36" :page-size="10" />
          </div>
        </div>
      </HyPanel>
    </section>

    <section class="hy-section">
      <h2 class="hy-section-title">选项卡 HyTabs</h2>
      <HyPanel>
        <HyTabs v-model="tab" :items="tabItems">
          <p v-if="tab === 'btn'">当前：按钮规范区</p>
          <p v-else-if="tab === 'form'">当前：表单规范区</p>
          <p v-else>当前：表格规范区</p>
        </HyTabs>
      </HyPanel>
    </section>

    <HyModal v-model="modalOpen" title="确认操作" @confirm="modalOpen = false">
      <p>这是统一弹框组件 <strong>HyModal</strong> 的示意内容。</p>
      <p style="margin-top: 8px; color: var(--hy-color-text-secondary)">
        后续筛查提交、医嘱确认、删除确认等均使用此组件。
      </p>
    </HyModal>
  </div>
</template>

<style scoped>
.icon-tip {
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--hy-color-text-secondary);
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  background: var(--hy-color-fill);
  font-size: 11px;
  color: var(--hy-color-text-secondary);
}
</style>
