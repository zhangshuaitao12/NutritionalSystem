<template>
  <div class="page page-detail" v-loading="loading">
    <template v-if="detail">
      <section class="hy-panel">
        <div class="hy-panel__body is-padded">
          <div class="detail-header">
            <div class="detail-profile">
              <div class="patient-avatar" :class="detail.sex === '女' ? 'is-female' : 'is-male'">
                {{ (detail.patientName || '?').slice(0, 1) }}
              </div>
              <div class="detail-profile__main">
                <div class="detail-who">
                  <h2>{{ detail.patientName }}</h2>
                  <span>{{ detail.sex }}</span>
                  <span>{{ detail.ageYears }}岁</span>
                  <span>{{ detail.heightCm || '-' }}cm</span>
                  <span>{{ detail.weightKg || '-' }}kg</span>
                  <span>BMI {{ detail.bmi || '-' }}</span>
                  <span class="hy-tag" :class="'hy-tag--risk-' + (detail.risk || 'low')">{{ riskLabel(detail.risk) }}风险</span>
                  <span v-for="t in (detail.tags || [])" :key="t" class="hy-tag hy-tag--primary">{{ t }}</span>
                </div>
                <div class="detail-meta">
                  <span><em>住院号：</em>{{ detail.hospNo }}</span>
                  <span><em>科室：</em>{{ detail.deptName }}</span>
                  <span><em>病区/床号：</em>{{ detail.wardName }} / {{ detail.bedNo }}</span>
                  <span><em>入院诊断：</em>{{ detail.admitDiagnosis || '-' }}</span>
                  <span><em>管理人：</em>{{ detail.managerName || '-' }}</span>
                </div>
              </div>
            </div>
            <div class="ops detail-ops">
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('华医 AI')">华医 AI</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('营养工具')">营养工具</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('账单打印')">账单打印</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="toastDemo('充值')">充值</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('编辑')">编辑</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="leavePatientPage">返回列表</button>
            </div>
          </div>
        </div>
      </section>

      <section class="hy-panel detail-body-panel">
        <div class="hy-panel__body is-padded detail-body">
          <div class="hy-tabs hy-tabs--scroll">
            <button
              v-for="t in tabs"
              :key="t.key"
              type="button"
              :class="{ 'is-active': tab === t.key }"
              @click="switchTab(t.key)"
            >{{ t.label }}</button>
          </div>
          <div class="tab-body" :class="{
            'is-screen-form': isScreenFormLayout,
            'is-timeline': tab === 'timeline'
          }">
            <timeline-panel
              v-if="tab === 'timeline'"
              :encounter-id="detail.id"
              @goto-tab="switchTab"
            />
            <screening-panel
              v-else-if="tab === 'screen'"
              ref="screenPanel"
              :encounter-id="detail.id"
              @changed="load"
              @mode-change="onPanelMode"
            />
            <assessment-panel
              v-else-if="tab === 'assess'"
              ref="assessPanel"
              :encounter-id="detail.id"
              @changed="load"
              @mode-change="onPanelMode"
            />
            <diagnosis-panel
              v-else-if="tab === 'diagnosis'"
              ref="diagnosisPanel"
              :encounter-id="detail.id"
              @changed="load"
            />
            <therapy-panel
              v-else-if="tab === 'treat'"
              ref="treatPanel"
              :encounter-id="detail.id"
              :patient-profile="detail"
              @changed="load"
              @mode-change="onPanelMode"
            />
            <round-panel
              v-else-if="tab === 'round'"
              ref="roundPanel"
              :encounter-id="detail.id"
              :task-id="$route.query.taskId || ''"
              @changed="load"
            />
            <consult-panel
              v-else-if="tab === 'consult'"
              ref="consultPanel"
              :encounter-id="detail.id"
              :task-id="$route.query.consultId || $route.query.taskId || ''"
              @changed="load"
            />
            <edu-panel
              v-else-if="tab === 'edu'"
              ref="eduPanel"
              :encounter-id="detail.id"
              @changed="load"
            />
            <history-panel
              v-else-if="tab === 'history'"
              ref="historyPanel"
              :encounter-id="detail.id"
              @changed="load"
              @mode-change="onPanelMode"
            />
            <lab-panel
              v-else-if="tab === 'lab'"
              :encounter-id="detail.id"
            />
            <monitor-panel
              v-else-if="tab === 'monitor'"
              :encounter-id="detail.id"
              @goto-tab="switchTab"
            />
            <div v-else class="detail-placeholder">{{ currentTabLabel }}（后续里程碑）</div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { getEncounterApi } from '@/api'
import TimelinePanel from '@/components/TimelinePanel.vue'
import ScreeningPanel from '@/components/ScreeningPanel.vue'
import AssessmentPanel from '@/components/AssessmentPanel.vue'
import DiagnosisPanel from '@/components/DiagnosisPanel.vue'
import TherapyPanel from '@/components/TherapyPanel.vue'
import RoundPanel from '@/components/RoundPanel.vue'
import ConsultPanel from '@/components/ConsultPanel.vue'
import EduPanel from '@/components/EduPanel.vue'
import HistoryPanel from '@/components/HistoryPanel.vue'
import LabPanel from '@/components/LabPanel.vue'
import MonitorPanel from '@/components/MonitorPanel.vue'

export default {
  name: 'PatientDetail',
  components: {
    TimelinePanel,
    ScreeningPanel,
    AssessmentPanel,
    DiagnosisPanel,
    TherapyPanel,
    RoundPanel,
    ConsultPanel,
    EduPanel,
    HistoryPanel,
    LabPanel,
    MonitorPanel
  },
  data() {
    return {
      loading: false,
      detail: null,
      tab: this.$route.query.tab || 'screen',
      panelMode: 'list',
      tabs: [
        { key: 'timeline', label: '病历总览' },
        { key: 'history', label: '病史' },
        { key: 'screen', label: '营养筛查' },
        { key: 'assess', label: '营养评估' },
        { key: 'diagnosis', label: '营养诊断' },
        { key: 'treat', label: '营养治疗' },
        { key: 'round', label: '查房' },
        { key: 'consult', label: '会诊' },
        { key: 'monitor', label: '营养监测' },
        { key: 'edu', label: '营养宣教' },
        { key: 'lab', label: '检验检查' }
      ]
    }
  },
  computed: {
    currentTabLabel() {
      const hit = this.tabs.find((t) => t.key === this.tab)
      return hit ? hit.label : ''
    },
    isScreenFormLayout() {
      if (this.tab === 'diagnosis' || this.tab === 'round' || this.tab === 'consult' || this.tab === 'edu') {
        return true
      }
      return this.panelMode === 'form' || this.panelMode === 'create' || this.panelMode === 'detail'
    }
  },
  watch: {
    '$route.params.id'() {
      this.panelMode = 'list'
      this.load()
    },
    tab(v) {
      this.panelMode = 'list'
      if (this.$route.query.tab !== v) {
        this.$router.replace({ query: { ...this.$route.query, tab: v } }).catch(() => {})
      }
    }
  },
  created() {
    this.load()
  },
  beforeRouteLeave(to, from, next) {
    const panel = this.getActivePanelRef()
    if (panel && typeof panel.guardLeave === 'function') {
      panel.guardLeave(() => next())
      return
    }
    next()
  },
  methods: {
    consumeActionParam() {
      const q = this.$route.query || {}
      if (q.action !== 'new') return
      const nextQuery = { ...q }
      delete nextQuery.action
      this.$router.replace({ query: nextQuery }).catch(() => {})
      this.$nextTick(() => {
        if (this.tab === 'consult' && this.$refs.consultPanel) {
          this.$refs.consultPanel.startNew(q.consultId || q.taskId || '')
        }
        if (this.tab === 'round' && this.$refs.roundPanel) {
          this.$refs.roundPanel.startNew(q.taskId || '')
        }
      })
    },
    riskLabel(r) {
      if (r === 'high') return '高'
      if (r === 'mid') return '中'
      return '低'
    },
    toastDemo(name) {
      // 对齐原型 patient-detail.js：顶栏按钮统一 toast「xxx（原型演示）」
      this.$message.info(name + '（原型演示）')
    },
    leavePatientPage() {
      const panel = this.getActivePanelRef()
      const go = () => this.$router.push('/patients-in')
      if (panel && typeof panel.guardLeave === 'function') {
        panel.guardLeave(go)
        return
      }
      go()
    },
    onPanelMode(mode) {
      this.panelMode = mode || 'list'
    },
    getActivePanelRef() {
      const map = {
        screen: 'screenPanel',
        assess: 'assessPanel',
        treat: 'treatPanel',
        diagnosis: 'diagnosisPanel',
        round: 'roundPanel',
        consult: 'consultPanel',
        edu: 'eduPanel',
        history: 'historyPanel'
      }
      const name = map[this.tab]
      return name ? this.$refs[name] : null
    },
    switchTab(next) {
      if (next === this.tab) return
      const panel = this.getActivePanelRef()
      if (panel && typeof panel.guardLeave === 'function') {
        panel.guardLeave(() => { this.tab = next })
        return
      }
      if (panel && typeof panel.isFormEditing === 'function' && panel.isFormEditing()) {
        const empty =
          typeof panel.hasDraftContent === 'function' && !panel.hasDraftContent()
        if (empty) {
          this.tab = next
          return
        }
        this.$confirm('当前有未提交内容，确认切换页签？', '提示', { type: 'warning' })
          .then(() => { this.tab = next })
          .catch(() => {})
        return
      }
      this.tab = next
    },
    async load() {
      this.loading = true
      try {
        const res = await getEncounterApi(this.$route.params.id)
        this.detail = res.data
        this.$nextTick(() => this.consumeActionParam())
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.page-detail {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.patient-avatar {
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 700;
  color: var(--hy-color-primary);
}
.detail-body-panel {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.detail-body {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden !important;
}
.tab-body {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
}
.tab-body.is-screen-form,
.tab-body.is-timeline {
  overflow: hidden;
}
.tab-body >>> .tl-page,
.tab-body >>> .diag-split,
.tab-body >>> .thr,
.tab-body >>> .screening-panel,
.tab-body >>> .assessment-panel,
.tab-body >>> .round-panel,
.tab-body >>> .history-panel,
.tab-body >>> .monitor-panel {
  flex: 1 1 0;
  min-height: 0;
}
.tab-body >>> .screen-form-page {
  height: 100%;
}
</style>
