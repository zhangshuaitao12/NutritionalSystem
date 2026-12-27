<template>
  <div id="detail-root" class="page page-detail" v-loading="loading">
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
                  <span v-if="detail.admitDate"><em>入院：</em>{{ detail.admitDate }}</span>
                  <span v-if="isDischarged"><em>出院：</em>{{ detail.dischargeDate || '-' }}</span>
                  <span><em>入院诊断：</em>{{ detail.admitDiagnosis || '-' }}</span>
                  <span><em>管理人：</em>{{ detail.managerName || '-' }}</span>
                  <span v-if="isDischarged" class="hy-tag hy-tag--muted">已出院</span>
                  <span v-else class="hy-tag hy-tag--success">在院</span>
                </div>
                <div v-if="visits.length > 1" class="detail-visit-row">
                  <span class="detail-visit-label">历次住院</span>
                  <el-select
                    :value="detail.id"
                    size="small"
                    class="detail-visit-select"
                    @change="onSwitchVisit"
                  >
                    <el-option
                      v-for="v in visits"
                      :key="v.id"
                      :label="visitOptionLabel(v)"
                      :value="v.id"
                    />
                  </el-select>
                </div>
              </div>
            </div>
            <div class="ops detail-ops">
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('华医 AI')">华医 AI</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('营养工具')">营养工具</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('账单打印')">账单打印</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="toastDemo('充值')">充值</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="toastDemo('编辑')">编辑</button>
              <button
                v-if="isDischarged"
                type="button"
                class="hy-btn hy-btn--secondary"
                @click="onReadmit"
              >重新入院</button>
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
          <div
            id="tab-body"
            class="tab-body"
            :class="{
              'is-screen-form': isScreenFormLayout,
              'is-timeline': tab === 'timeline'
            }"
          >
            <timeline-panel
              v-if="tab === 'timeline'"
              ref="timelinePanel"
              :encounter-id="detail.id"
              :patient-profile="detail"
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
              :patient-profile="detail"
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
import { getEncounterApi, listEncounterVisitsApi, readmitEncounterApi } from '@/api'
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
      visits: [],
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
      if (this.tab === 'diagnosis' || this.tab === 'round' || this.tab === 'consult' || this.tab === 'edu' || this.tab === 'monitor' || this.tab === 'lab') {
        return true
      }
      return this.panelMode === 'form' || this.panelMode === 'create' || this.panelMode === 'detail'
    },
    isDischarged() {
      return this.detail && this.detail.status === 'discharged'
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
          this.$refs.roundPanel.applyTaskRoute(q.taskId || '', true)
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
    visitOptionLabel(v) {
      const st = v.status === 'discharged' ? '出院' : '在院'
      const ad = v.admitDate || ''
      const dc = v.dischargeDate ? (' ~ ' + v.dischargeDate) : ''
      return ad + dc + ' · ' + st + ' · ' + (v.deptName || '')
    },
    onSwitchVisit(encounterId) {
      if (!encounterId || encounterId === this.detail.id) return
      this.$router.push({
        name: 'patient-detail',
        params: { id: encounterId },
        query: { ...this.$route.query, tab: this.tab }
      })
    },
    onReadmit() {
      if (!this.detail || !this.isDischarged) return
      this.$confirm(
        '将为该患者新建本次住院就诊，并记录重新入院时间与操作人。确认继续？',
        '重新入院',
        { type: 'warning', confirmButtonText: '确认入院', cancelButtonText: '取消' }
      ).then(async () => {
        const res = await readmitEncounterApi(this.detail.id, {})
        this.$message.success('已办理重新入院')
        const q = { ...this.$route.query }
        delete q.from
        this.$router.replace({
          name: 'patient-detail',
          params: { id: res.data.id },
          query: { ...q, tab: this.tab }
        })
      }).catch(() => {})
    },
    leavePatientPage() {
      const panel = this.getActivePanelRef()
      const back = (this.$route.query || {}).from === 'out' ? '/patients-out' : '/patients-in'
      const go = () => this.$router.push(back)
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
      if (next === 'timeline') {
        this.$nextTick(() => {
          const tl = this.$refs.timelinePanel
          if (tl && typeof tl.load === 'function') tl.load()
        })
      }
    },
    async load() {
      this.loading = true
      try {
        const id = this.$route.params.id
        const [detailRes, visitsRes] = await Promise.all([
          getEncounterApi(id),
          listEncounterVisitsApi(id).catch(() => ({ data: [] }))
        ])
        this.detail = detailRes.data
        this.visits = visitsRes.data || []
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
.tab-body >>> .edu-panel-root,
.tab-body >>> .edu-split,
.tab-body >>> .thr,
.tab-body >>> .screening-panel,
.tab-body >>> .assessment-panel,
.tab-body >>> .round-panel,
.tab-body >>> .history-panel,
.tab-body >>> .mon-page,
.tab-body >>> .lab-page {
  flex: 1 1 0;
  min-height: 0;
  height: 100%;
}
.tab-body >>> .screen-form-page {
  height: 100%;
}
.detail-visit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  flex-wrap: wrap;
}
.detail-visit-label {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}
.detail-visit-select {
  width: min(420px, 100%);
}
.hy-tag--success {
  border-color: #389e0d;
  color: #389e0d;
  background: #f6ffed;
}
.hy-tag--muted {
  border-color: #8c8c8c;
  color: #595959;
  background: #fafafa;
}
</style>
