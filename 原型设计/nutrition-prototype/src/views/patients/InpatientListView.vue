<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  HyButton,
  HyInput,
  HySelect,
  HyDatePicker,
  HyCheckbox,
  HyTag,
  HyTable,
  HyPanel,
  HyPagination,
  HyModal,
  HyIcon,
} from '../../components/ui'
import { formatPatientLabel, inpatientList } from '../../mock/inpatients'

const router = useRouter()
const page = ref(1)
const pageSize = 10
const tipOpen = ref(false)
const tipText = ref('')

const filters = reactive({
  keyword: '',
  hospNo: '',
  dept: '',
  ward: '',
  tag: '',
  risk: '',
  treat: '',
  admitFrom: '',
  admitTo: '',
  onlyStar: false,
  onlyRoundPlan: false,
})

const applied = reactive({ ...filters })

const deptOptions = [
  { label: '内分泌科', value: '内分泌科' },
  { label: '普外科', value: '普外科' },
  { label: 'ICU', value: 'ICU' },
  { label: '产科', value: '产科' },
  { label: '肿瘤科', value: '肿瘤科' },
  { label: '肾内科', value: '肾内科' },
  { label: '老年科', value: '老年科' },
]

const wardOptions = [
  { label: '内分泌一区', value: '内分泌一区' },
  { label: '外科一区', value: '外科一区' },
  { label: '外科二区', value: '外科二区' },
  { label: '重症监护', value: '重症监护' },
  { label: '产科一区', value: '产科一区' },
  { label: '肿瘤三区', value: '肿瘤三区' },
  { label: '内科一区', value: '内科一区' },
  { label: '老年病区', value: '老年病区' },
]

const riskOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'mid' },
  { label: '低风险/无风险', value: 'low' },
]

const tagOptions = [
  { label: '糖尿病', value: '糖尿病' },
  { label: '术后', value: '术后' },
  { label: 'ICU', value: 'ICU' },
  { label: '孕产妇', value: '孕产妇' },
  { label: '肿瘤', value: '肿瘤' },
  { label: '肾病', value: '肾病' },
  { label: '老年', value: '老年' },
]

const treatOptions = [
  { label: '有肠内医嘱', value: '肠内' },
  { label: '有肠外医嘱', value: '肠外' },
  { label: '有膳食医嘱', value: '膳食' },
  { label: '未开营养医嘱', value: '未开' },
]

const rows = ref(inpatientList.map((p) => ({ ...p })))

const columns = [
  { key: 'star', title: '关注', width: '56px', align: 'center', fixed: 'left', ellipsis: false },
  { key: 'hospNo', title: '住院号', width: '118px', fixed: 'left' },
  {
    key: 'patient',
    title: '姓名',
    width: '168px',
    ellipsis: false,
    tip: (row) => formatPatientLabel(row),
  },
  { key: 'tags', title: '标签', width: '130px', tip: (row) => row.tags.join('、') },
  { key: 'admitDate', title: '入院时间', width: '100px' },
  { key: 'dept', title: '科室', width: '90px' },
  { key: 'ward', title: '病区', width: '100px' },
  { key: 'bed', title: '床号', width: '64px' },
  { key: 'manager', title: '管理人', width: '80px' },
  { key: 'screen', title: '筛查动态', width: '150px', tipKey: 'screen' },
  { key: 'assess', title: '评估', width: '100px' },
  { key: 'diagnosis', title: '诊断', width: '110px' },
  { key: 'treat', title: '治疗动态', width: '130px' },
  { key: 'labAbnormal', title: '检验异常', width: '130px' },
  { key: 'roundPlan', title: '查房计划', width: '90px' },
  { key: 'action', title: '操作', width: '220px', align: 'left', fixed: 'right', ellipsis: false },
]

const filtered = computed(() => {
  return rows.value.filter((row) => {
    if (applied.onlyStar && !row.starred) return false
    if (applied.onlyRoundPlan && row.roundPlan === '—') return false
    if (applied.risk && row.risk !== applied.risk) return false
    if (applied.dept && row.dept !== applied.dept) return false
    if (applied.ward && row.ward !== applied.ward) return false
    if (applied.tag && !row.tags.includes(applied.tag)) return false
    if (applied.hospNo && !row.hospNo.includes(applied.hospNo.trim())) return false
    if (applied.keyword) {
      const k = applied.keyword.trim()
      if (!row.name.includes(k) && !row.hospNo.includes(k)) return false
    }
    if (applied.treat) {
      if (applied.treat === '未开') {
        if (!row.treat.includes('未开')) return false
      } else if (!row.treat.includes(applied.treat)) {
        return false
      }
    }
    if (applied.admitFrom && row.admitDate < applied.admitFrom) return false
    if (applied.admitTo && row.admitDate > applied.admitTo) return false
    return true
  })
})

const paged = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

const riskStats = computed(() => {
  const list = filtered.value
  return {
    total: list.length,
    high: list.filter((r) => r.risk === 'high').length,
    mid: list.filter((r) => r.risk === 'mid').length,
    low: list.filter((r) => r.risk === 'low').length,
    round: list.filter((r) => r.roundPlan !== '—').length,
  }
})

function search() {
  Object.assign(applied, filters)
  page.value = 1
}

function reset() {
  Object.assign(filters, {
    keyword: '',
    hospNo: '',
    dept: '',
    ward: '',
    tag: '',
    risk: '',
    treat: '',
    admitFrom: '',
    admitTo: '',
    onlyStar: false,
    onlyRoundPlan: false,
  })
  search()
}

function quickRisk(risk) {
  filters.risk = risk
  search()
}

function toggleStar(row) {
  row.starred = !row.starred
  tipText.value = row.starred
    ? `已关注患者 ${row.name}`
    : `已取消关注 ${row.name}`
  tipOpen.value = true
}

function toggleWorkbench(row) {
  row.inWorkbench = !row.inWorkbench
  if (row.inWorkbench) row.starred = true
  tipText.value = row.inWorkbench
    ? `已将 ${row.name} 移入个人工作台`
    : `已将 ${row.name} 移出个人工作台`
  tipOpen.value = true
}

function goDetail(row) {
  router.push(`/patients/${row.id}`)
}

function goTimeline(row) {
  router.push(`/patients/${row.id}?tab=timeline`)
}
</script>

<template>
  <div class="page">
    <HyPanel>
      <div class="filters">
        <HyInput v-model="filters.keyword" placeholder="姓名" clearable style="width: 120px" />
        <HyInput v-model="filters.hospNo" placeholder="住院号" clearable style="width: 140px" />
        <HySelect
          v-model="filters.dept"
          :options="deptOptions"
          placeholder="查询科室"
          style="width: 140px"
        />
        <HySelect
          v-model="filters.ward"
          :options="wardOptions"
          placeholder="查询病区"
          style="width: 140px"
        />
        <HySelect
          v-model="filters.tag"
          :options="tagOptions"
          placeholder="查询标签"
          style="width: 130px"
        />
        <HySelect
          v-model="filters.risk"
          :options="riskOptions"
          placeholder="查询风险"
          style="width: 130px"
        />
        <HySelect
          v-model="filters.treat"
          :options="treatOptions"
          placeholder="查询治疗记录"
          style="width: 150px"
        />
        <HyDatePicker
          v-model="filters.admitFrom"
          placeholder="入院起"
          style="width: 140px"
        />
        <span class="sep">至</span>
        <HyDatePicker
          v-model="filters.admitTo"
          placeholder="入院止"
          style="width: 140px"
        />
        <HyCheckbox v-model="filters.onlyStar" label="仅关注" />
        <HyCheckbox v-model="filters.onlyRoundPlan" label="明日查房" />
        <HyButton type="primary" @click="search">查询</HyButton>
        <HyButton type="ghost" @click="reset">重置</HyButton>
      </div>
    </HyPanel>

    <div class="table-wrap">
      <HyPanel title="在院患者列表" :padded="false">
        <template #extra>
          <div class="stats">
            <button type="button" class="stat" @click="quickRisk('')">
              全部 <b>{{ riskStats.total }}</b>
            </button>
            <button type="button" class="stat high" @click="quickRisk('high')">
              高风险 <b>{{ riskStats.high }}</b>
            </button>
            <button type="button" class="stat mid" @click="quickRisk('mid')">
              中风险 <b>{{ riskStats.mid }}</b>
            </button>
            <button type="button" class="stat low" @click="quickRisk('low')">
              低风险 <b>{{ riskStats.low }}</b>
            </button>
            <span class="stat-tip">明日查房计划 {{ riskStats.round }} 人</span>
          </div>
        </template>

        <HyTable :columns="columns" :data="paged" row-key="id">
          <template #star="{ row }">
            <button type="button" class="star-btn" @click="toggleStar(row)">
              <HyIcon
                name="star"
                :size="16"
                :color="row.starred ? 'var(--hy-color-warning)' : '#d0d5d2'"
              />
            </button>
          </template>

          <template #patient="{ row }">
            <button type="button" class="name-link" @click="goDetail(row)">
              {{ formatPatientLabel(row) }}
            </button>
          </template>

          <template #tags="{ row }">
            <span class="tags-text">{{ row.tags.join('、') }}</span>
          </template>

          <template #screen="{ row }">
            <span class="cell" :class="`risk-${row.risk}`">{{ row.screen }}</span>
          </template>

          <template #labAbnormal="{ row }">
            <span :class="{ abnormal: row.labAbnormal !== '—' }">{{ row.labAbnormal }}</span>
          </template>

          <template #roundPlan="{ row }">
            <span>{{ row.roundPlan }}</span>
          </template>

          <template #action="{ row }">
            <div class="action-cell">
              <HyButton type="link" size="sm" @click="goDetail(row)">详情</HyButton>
              <HyButton type="link" size="sm" @click="goTimeline(row)">病历总览</HyButton>
              <HyButton type="link" size="sm" @click="toggleWorkbench(row)">
                {{ row.inWorkbench ? '移出工作台' : '移入工作台' }}
              </HyButton>
            </div>
          </template>
        </HyTable>

        <div class="pager">
          <HyPagination v-model="page" :total="filtered.length" :page-size="pageSize" />
        </div>
      </HyPanel>
    </div>

    <HyModal v-model="tipOpen" title="操作提示" :show-footer="true" confirm-text="知道了" cancel-text="关闭">
      <p>{{ tipText }}</p>
      <p class="modal-tip">静态原型演示，不写入真实数据库。</p>
    </HyModal>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stats {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.stat {
  border: 1px solid var(--hy-color-border-light);
  background: #fff;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  cursor: pointer;
}

.stat b {
  color: var(--hy-color-text);
  margin-left: 2px;
}

.stat.high b {
  color: var(--hy-color-danger);
}

.stat.mid b {
  color: #b88230;
}

.stat.low b {
  color: var(--hy-color-primary);
}

.stat-tip {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  margin-left: 4px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.filters > * {
  flex: none;
}

.sep {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  flex: none;
}

.star-btn {
  border: 0;
  background: transparent;
  cursor: pointer;
  line-height: 1;
  display: inline-flex;
  padding: 0;
}

.name-link {
  border: 0;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
  color: var(--hy-color-primary);
  font-weight: 600;
  white-space: nowrap;
}

.tags-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell.risk-high {
  color: var(--hy-color-danger);
  font-weight: 600;
}

.cell.risk-mid {
  color: #b88230;
}

.cell.risk-low {
  color: var(--hy-color-primary);
}

.action-cell {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  white-space: nowrap;
}

.abnormal {
  color: var(--hy-color-danger);
}

.pager {
  padding: 0 12px 10px;
}

.modal-tip {
  margin-top: 8px;
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
}

</style>
