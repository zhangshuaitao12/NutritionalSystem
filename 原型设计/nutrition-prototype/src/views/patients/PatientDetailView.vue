<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HyButton, HyPanel, HyTag, HyTabs } from '../../components/ui'
import { getInpatientById } from '../../mock/inpatients'

const route = useRoute()
const router = useRouter()

const patient = computed(() => getInpatientById(route.params.id))

const tabItems = [
  { key: 'overview', label: '概览' },
  { key: 'screen', label: '筛查' },
  { key: 'assess', label: '评估' },
  { key: 'diagnosis', label: '诊断' },
  { key: 'treat', label: '治疗' },
  { key: 'timeline', label: '病历总览' },
]

const tab = ref('overview')

watch(
  () => route.query.tab,
  (v) => {
    if (v && tabItems.some((t) => t.key === v)) tab.value = String(v)
  },
  { immediate: true },
)

const timeline = [
  { date: '2026-11-10', items: ['查房登记：肠内耐受可', '检验：白蛋白复查'] },
  { date: '2026-11-09', items: ['营养治疗：调整肠内用量', '配送签收完成 → 生成明日查房计划'] },
  { date: '2026-11-08', items: ['营养诊断：营养不良风险', '开具肠内长嘱'] },
  { date: '2026-11-07', items: ['营养筛查：NRS2002 评分完成'] },
  { date: '2026-11-02', items: ['入院同步：患者信息接入营养系统'] },
]
</script>

<template>
  <div v-if="!patient">
    <HyPanel title="患者不存在">
      <p>未找到该患者演示数据。</p>
      <div style="margin-top: 12px">
        <HyButton type="primary" @click="router.push('/patients/in')">返回在院患者</HyButton>
      </div>
    </HyPanel>
  </div>

  <div v-else class="detail">
    <HyPanel>
      <div class="header">
        <div class="who">
          <h2>{{ patient.name }}</h2>
          <span>{{ patient.sex }} | {{ patient.age }}岁{{ patient.ageMonth || 0 }}月</span>
          <HyTag v-if="patient.risk === 'high'" type="risk-high">高风险</HyTag>
          <HyTag v-else-if="patient.risk === 'mid'" type="risk-mid">中风险</HyTag>
          <HyTag v-else type="risk-low">低风险</HyTag>
          <HyTag v-for="t in patient.tags" :key="t" type="primary">{{ t }}</HyTag>
        </div>
        <div class="ops">
          <HyButton type="ghost" @click="router.push('/patients/in')">返回列表</HyButton>
          <HyButton type="secondary">打印病历</HyButton>
          <HyButton type="primary">营养干预</HyButton>
        </div>
      </div>
      <div class="meta">
        <span>住院号 {{ patient.hospNo }}</span>
        <span>入院 {{ patient.admitDate }}</span>
        <span>{{ patient.dept }} / {{ patient.ward }} / {{ patient.bed }}</span>
        <span>管理人 {{ patient.manager }}</span>
      </div>
    </HyPanel>

    <HyPanel title="患者详情（原型壳）">
      <HyTabs v-model="tab" :items="tabItems">
        <div v-if="tab === 'overview'" class="grid">
          <div class="card">
            <h4>筛查</h4>
            <p>{{ patient.screen }}</p>
          </div>
          <div class="card">
            <h4>评估</h4>
            <p>{{ patient.assess }}</p>
          </div>
          <div class="card">
            <h4>诊断</h4>
            <p>{{ patient.diagnosis }}</p>
          </div>
          <div class="card">
            <h4>治疗</h4>
            <p>{{ patient.treat }}</p>
          </div>
          <div class="card">
            <h4>检验异常</h4>
            <p>{{ patient.labAbnormal }}</p>
          </div>
          <div class="card">
            <h4>查房计划</h4>
            <p>{{ patient.roundPlan }}</p>
          </div>
        </div>

        <div v-else-if="tab === 'timeline'" class="timeline">
          <div v-for="day in timeline" :key="day.date" class="day">
            <div class="date">{{ day.date }}</div>
            <ul>
              <li v-for="(item, i) in day.items" :key="i">{{ item }}</li>
            </ul>
          </div>
        </div>

        <div v-else class="placeholder">
          <p>「{{ tabItems.find((t) => t.key === tab)?.label }}」内容页后续补充静态原型。</p>
          <HyButton type="secondary" @click="tab = 'timeline'">查看病历总览时间线</HyButton>
        </div>
      </HyTabs>
    </HyPanel>
  </div>
</template>

<style scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.who {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.who h2 {
  font-size: 18px;
  margin-right: 4px;
}

.who > span {
  color: var(--hy-color-text-secondary);
  font-size: 13px;
}

.ops {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.card {
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  padding: 10px 12px;
  background: var(--hy-color-fill);
}

.card h4 {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-bottom: 6px;
}

.card p {
  font-size: 13px;
  font-weight: 600;
}

.timeline .day {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.timeline .date {
  font-size: 13px;
  font-weight: 600;
  color: var(--hy-color-primary);
}

.timeline ul {
  list-style: disc;
  padding-left: 18px;
  margin: 0;
  color: var(--hy-color-text-secondary);
  line-height: 1.8;
  font-size: 13px;
}

.placeholder {
  color: var(--hy-color-text-secondary);
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .timeline .day {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
