<template>
  <el-dialog
    title="选中诊疗数据"
    :visible.sync="innerVisible"
    width="1040px"
    append-to-body
    custom-class="diag-clinical-dialog"
    top="5vh"
    @open="load"
  >
    <div v-loading="loading" class="diag-clinical-body">
      <div class="diag-clinical-tabs">
        <button
          v-for="t in visibleTabs"
          :key="t.key"
          type="button"
          class="diag-clinical-tab"
          :class="{ 'is-active': tab === t.key }"
          @click="switchTab(t.key)"
        >{{ t.label }}</button>
      </div>
      <div class="diag-clinical-layout">
        <div class="diag-clinical-main">
          <template v-if="activeBlock.type === 'kv'">
            <div v-if="activeBlock.hint" class="screen-hint diag-clinical-kv-hint">{{ activeBlock.hint }}</div>
            <div v-if="!activeBlock.rows.length" class="diag-clinical-empty">暂无数据</div>
            <div v-else class="diag-clinical-kv">
              <button
                v-for="row in activeBlock.rows"
                :key="row.id"
                type="button"
                class="diag-clinical-kv__item"
                :class="{ 'is-on': isPicked(row.id) }"
                @click="togglePick(row)"
              >
                <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                  <input type="checkbox" tabindex="-1" :checked="isPicked(row.id)" readonly>
                  <span class="hy-checkbox__box" />
                </span>
                <span class="diag-clinical-kv__label">{{ row.label }}</span>
                <span class="diag-clinical-kv__val">{{ row.value }}</span>
              </button>
            </div>
          </template>

          <template v-else-if="activeBlock.type === 'scale-table'">
            <div v-if="!activeBlock.rows.length" class="diag-clinical-empty">暂无记录</div>
            <div v-else class="diag-clinical-scale-wrap">
              <table class="hy-table diag-clinical-scale-table">
                <thead>
                  <tr>
                    <th class="diag-clinical-check-col">
                      <button type="button" class="diag-clinical-check-btn" title="全选" @click="toggleSelectAllScale">
                        <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                          <input type="checkbox" tabindex="-1" :checked="scaleAllOn" readonly>
                          <span class="hy-checkbox__box" />
                        </span>
                      </button>
                    </th>
                    <th>量表</th>
                    <th>分数</th>
                    <th>结果</th>
                    <th>时间</th>
                    <th>科室</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in activeBlock.rows"
                    :key="row.id"
                    class="diag-clinical-scale-row"
                    :class="{ 'is-on': isPicked(row.id) }"
                    @click="togglePick(row)"
                  >
                    <td class="diag-clinical-check-col" @click.stop>
                      <button type="button" class="diag-clinical-check-btn" @click="togglePick(row)">
                        <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                          <input type="checkbox" tabindex="-1" :checked="isPicked(row.id)" readonly>
                          <span class="hy-checkbox__box" />
                        </span>
                      </button>
                    </td>
                    <td class="diag-clinical-scale-tool">{{ row.tool }}</td>
                    <td>{{ row.score || '-' }}</td>
                    <td>
                      <span class="diag-clinical-scale-result" :class="{ 'is-risk': row.risk }">{{ row.result || '-' }}</span>
                    </td>
                    <td>{{ row.atLabel }}</td>
                    <td>{{ row.dept || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <template v-else-if="activeBlock.type === 'lab'">
            <div v-if="!activeBlock.reports.length" class="diag-clinical-empty">暂无数据</div>
            <div v-else class="diag-clinical-split">
              <div class="diag-clinical-reports">
                <button
                  v-for="r in activeBlock.reports"
                  :key="r.id"
                  type="button"
                  class="diag-clinical-report"
                  :class="{ 'is-active': reportId === r.id }"
                  @click="reportId = r.id"
                >
                  <div class="diag-clinical-report__title">{{ r.title }}</div>
                  <div class="diag-clinical-report__time">{{ r.timeLabel }}</div>
                </button>
              </div>
              <div class="diag-clinical-detail">
                <div v-if="!activeReport" class="diag-clinical-empty">请选择报告</div>
                <div v-else-if="activeReport.items && activeReport.items.length" class="diag-clinical-lab-wrap">
                  <table class="hy-table diag-clinical-scale-table">
                    <thead>
                      <tr>
                        <th class="diag-clinical-check-col">
                          <button type="button" class="diag-clinical-check-btn" title="全选" @click="toggleSelectAllLab">
                            <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                              <input type="checkbox" tabindex="-1" :checked="labAllOn" readonly>
                              <span class="hy-checkbox__box" />
                            </span>
                          </button>
                        </th>
                        <th>项目</th>
                        <th>结果</th>
                        <th>参考</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="it in activeReport.items"
                        :key="it.id"
                        class="diag-clinical-lab-row"
                        :class="{ 'is-on': isPicked(it.id) }"
                        @click="toggleLabItem(it)"
                      >
                        <td class="diag-clinical-check-col" @click.stop>
                          <button type="button" class="diag-clinical-check-btn" @click="toggleLabItem(it)">
                            <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                              <input type="checkbox" tabindex="-1" :checked="isPicked(it.id)" readonly>
                              <span class="hy-checkbox__box" />
                            </span>
                          </button>
                        </td>
                        <td>{{ it.name || '项目' }}</td>
                        <td :class="{ 'is-abn': it.tip }">
                          {{ it.value }}{{ it.unit ? ' ' + it.unit : '' }}{{ it.tip ? '（' + it.tip + '）' : '' }}
                        </td>
                        <td>{{ it.ref || '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-else class="diag-clinical-lines">
                  <button
                    v-for="line in (activeReport.lines || [])"
                    :key="line.id"
                    type="button"
                    class="diag-clinical-line"
                    :class="{ 'is-on': isPicked(line.id) }"
                    @click="togglePick(line)"
                  >
                    <span class="hy-checkbox diag-clinical-check" aria-hidden="true">
                      <input type="checkbox" tabindex="-1" :checked="isPicked(line.id)" readonly>
                      <span class="hy-checkbox__box" />
                    </span>
                    <span class="diag-clinical-line__text">{{ line.text }}</span>
                  </button>
                </div>
              </div>
            </div>
          </template>

          <div v-else class="diag-clinical-empty">暂无数据</div>
        </div>
        <div class="diag-clinical-side">
          <div class="diag-clinical-side__title">已选内容</div>
          <div class="diag-clinical-side__body">
            <div v-if="!pickedGroups.length" class="diag-clinical-empty">暂无已选内容</div>
            <div v-for="g in pickedGroups" :key="g.key" class="diag-clinical-group">
              <div class="diag-clinical-group__hd">
                <span class="diag-clinical-group__title">{{ g.title }}</span>
                <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="unpickGroup(g.key)">移除</button>
              </div>
              <div class="diag-clinical-group__body">
                <div v-for="(item, idx) in g.items" :key="g.key + '-' + idx" class="diag-clinical-group__text">{{ item.text }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="hy-modal__footer">
      <button type="button" class="hy-btn hy-btn--ghost" @click="innerVisible = false">取消</button>
      <button type="button" class="hy-btn hy-btn--primary" @click="confirm">确定</button>
    </span>
  </el-dialog>
</template>

<script>
import { clinicalSnippetsApi } from '@/api'
import {
  CLINICAL_TAB_LABELS,
  collectClinicalInsertTexts,
  formatSnippetTime,
  isScaleRisk
} from '@/utils/clinicalInsertTexts'

const ALL_TABS = [
  { key: 'basics', label: CLINICAL_TAB_LABELS.basics },
  { key: 'histories', label: CLINICAL_TAB_LABELS.histories },
  { key: 'screenings', label: CLINICAL_TAB_LABELS.screenings },
  { key: 'assessments', label: CLINICAL_TAB_LABELS.assessments },
  { key: 'consults', label: CLINICAL_TAB_LABELS.consults },
  { key: 'diagnoses', label: CLINICAL_TAB_LABELS.diagnoses },
  { key: 'labReports', label: CLINICAL_TAB_LABELS.labReports },
  { key: 'settings', label: CLINICAL_TAB_LABELS.settings }
]

export default {
  name: 'ClinicalInsertDialog',
  props: {
    visible: { type: Boolean, default: false },
    encounterId: { type: String, required: true },
    excludeTabs: { type: Array, default: () => [] },
    existingHtml: { type: String, default: '' }
  },
  data() {
    return {
      loading: false,
      tab: 'screenings',
      reportId: '',
      picked: [],
      raw: {}
    }
  },
  computed: {
    innerVisible: {
      get() { return this.visible },
      set(v) { this.$emit('update:visible', v) }
    },
    visibleTabs() {
      const exclude = this.excludeTabs || []
      return ALL_TABS.filter((t) => exclude.indexOf(t.key) < 0 && exclude.indexOf(this.legacyExcludeKey(t.key)) < 0)
    },
    blocks() {
      return this.buildBlocks(this.raw)
    },
    activeBlock() {
      return this.blocks[this.tab] || { type: 'kv', rows: [] }
    },
    activeReport() {
      if (this.activeBlock.type !== 'lab') return null
      const reports = this.activeBlock.reports || []
      return reports.find((r) => r.id === this.reportId) || reports[0] || null
    },
    scaleAllOn() {
      if (this.activeBlock.type !== 'scale-table') return false
      const rows = this.activeBlock.rows || []
      return rows.length > 0 && rows.every((r) => this.isPicked(r.id))
    },
    labAllOn() {
      const rep = this.activeReport
      if (!rep || !rep.items || !rep.items.length) return false
      return rep.items.every((it) => this.isPicked(it.id))
    },
    pickedGroups() {
      const groups = []
      const map = {}
      this.picked.forEach((p) => {
        const key = p.groupKey || p.tab || 'other'
        if (!map[key]) {
          map[key] = {
            key,
            title: p.groupTitle || CLINICAL_TAB_LABELS[p.tab] || '已选',
            items: []
          }
          groups.push(map[key])
        }
        map[key].items.push(p)
      })
      return groups
    }
  },
  methods: {
    legacyExcludeKey(key) {
      if (key === 'labReports') return 'labs'
      return key
    },
    buildBlocks(data) {
      const d = data || {}
      const blocks = {}
      blocks.basics = this.kvBlock('basics', d.basics || [], '点击灰色区域选择数据')
      blocks.histories = this.kvBlock('histories', d.histories || [], '点击灰色区域选择数据')
      blocks.screenings = this.scaleBlock('screenings', d.screenings || [])
      blocks.assessments = this.scaleBlock('assessments', d.assessments || [])
      blocks.consults = this.kvBlock('consults', (d.consults || []).map((s) => ({
        ...s,
        label: s.title,
        value: String(s.text || '').replace(/^会诊意见：/, '')
      })))
      blocks.diagnoses = this.kvBlock('diagnoses', (d.diagnoses || []).map((s) => ({
        ...s,
        label: s.title,
        value: s.text
      })))
      blocks.settings = this.kvBlock('settings', (d.settings || []).map((s) => ({
        ...s,
        label: s.title,
        value: s.text
      })))
      blocks.labReports = this.labBlock(d.labReports || d.labs || [])
      return blocks
    },
    kvBlock(tab, list, hint) {
      const rows = (list || []).map((s) => {
        const label = s.label || s.title || ''
        let value = s.value
        if (value == null) {
          value = String(s.text || '')
          if (label) {
            const prefix = label + '：'
            if (value.indexOf(prefix) === 0) value = value.slice(prefix.length)
          }
          value = value.replace(/；\s*$/, '')
        }
        return {
          id: s.id,
          tab,
          text: s.text,
          label,
          value
        }
      })
      return { type: 'kv', rows, hint: hint || '' }
    },
    scaleBlock(tab, list) {
      const rows = (list || []).map((s) => ({
        id: s.id,
        tab,
        text: s.text,
        tool: s.tool || s.title,
        score: s.score,
        result: s.result,
        dept: s.dept || '-',
        atLabel: formatSnippetTime(s.at),
        risk: isScaleRisk(s)
      }))
      return { type: 'scale-table', rows }
    },
    labBlock(reports) {
      const reps = (reports || []).map((r) => ({
        id: r.id,
        title: r.title,
        timeLabel: formatSnippetTime(r.time),
        items: (r.items || []).map((it) => ({ ...it })),
        lines: (r.lines || []).map((ln) => ({ ...ln }))
      }))
      return { type: 'lab', reports: reps }
    },
    async load() {
      this.loading = true
      this.picked = []
      this.reportId = ''
      try {
        const res = await clinicalSnippetsApi(this.encounterId)
        this.raw = res.data || {}
        const first = this.visibleTabs.find((t) => {
          const b = this.buildBlocks(this.raw)[t.key]
          if (!b) return false
          if (b.type === 'kv') return b.rows && b.rows.length
          if (b.type === 'scale-table') return b.rows && b.rows.length
          if (b.type === 'lab') return b.reports && b.reports.length
          return false
        })
        this.tab = first ? first.key : (this.visibleTabs[0] && this.visibleTabs[0].key) || 'screenings'
        this.ensureReportId()
      } finally {
        this.loading = false
      }
    },
    switchTab(key) {
      this.tab = key
      this.reportId = ''
      this.ensureReportId()
    },
    ensureReportId() {
      const block = this.blocks.labReports
      if (this.tab !== 'labReports' || !block || block.type !== 'lab') return
      const reports = block.reports || []
      if (!reports.length) {
        this.reportId = ''
        return
      }
      if (!reports.some((r) => r.id === this.reportId)) {
        this.reportId = reports[0].id
      }
    },
    findPickedIndex(id) {
      return this.picked.findIndex((p) => p.id === id)
    },
    isPicked(id) {
      return this.findPickedIndex(id) >= 0
    },
    enrichPick(base) {
      const tab = base.tab || this.tab
      const label = CLINICAL_TAB_LABELS[tab] || ''
      const item = {
        id: base.id,
        text: base.text,
        tab,
        groupKey: tab,
        groupTitle: label
      }
      if (tab === 'labReports' && this.activeReport) {
        item.groupKey = 'lab:' + this.activeReport.id
        item.groupTitle = this.activeReport.title || label
        item.reportTitle = this.activeReport.title || ''
        item.reportTime = this.activeReport.timeLabel || ''
      }
      return item
    },
    togglePick(row) {
      const enriched = this.enrichPick(row)
      const idx = this.findPickedIndex(enriched.id)
      if (idx >= 0) this.picked.splice(idx, 1)
      else this.picked.push(enriched)
    },
    toggleLabItem(it) {
      const enriched = this.enrichPick({
        id: it.id,
        tab: 'labReports',
        text: it.text || this.formatLabText(it)
      })
      const idx = this.findPickedIndex(enriched.id)
      if (idx >= 0) this.picked.splice(idx, 1)
      else this.picked.push(enriched)
    },
    formatLabText(it) {
      const tip = it.tip ? '（' + it.tip + '）' : ''
      let t = (it.name || '项目') + '：' + (it.value != null ? it.value : '-') + (it.unit ? ' ' + it.unit : '') + tip
      if (it.ref) t += '\n参考：' + it.ref
      return t
    },
    setPickedOn(row, on) {
      const enriched = this.enrichPick(row)
      const idx = this.findPickedIndex(enriched.id)
      if (on && idx < 0) this.picked.push(enriched)
      if (!on && idx >= 0) this.picked.splice(idx, 1)
    },
    toggleSelectAllScale() {
      const rows = this.activeBlock.rows || []
      const turnOn = !this.scaleAllOn
      rows.forEach((r) => this.setPickedOn(r, turnOn))
    },
    toggleSelectAllLab() {
      const rep = this.activeReport
      if (!rep || !rep.items) return
      const turnOn = !this.labAllOn
      rep.items.forEach((it) => {
        this.setPickedOn({
          id: it.id,
          tab: 'labReports',
          text: it.text || this.formatLabText(it)
        }, turnOn)
      })
    },
    unpickGroup(groupKey) {
      this.$confirm('确认移除该组已选内容？', '移除', { type: 'warning' })
        .then(() => {
          this.picked = this.picked.filter((p) => (p.groupKey || p.tab) !== groupKey)
        })
        .catch(() => {})
    },
    confirm() {
      if (!this.picked.length) {
        this.$message.warning('请先选择要插入的诊疗数据')
        return
      }
      const fresh = collectClinicalInsertTexts(this.picked, this.existingHtml)
      if (!fresh.length) {
        this.$message.warning('所选内容已存在，未重复插入')
        this.innerVisible = false
        return
      }
      this.$emit('insert', fresh)
      this.innerVisible = false
      this.$message.success(fresh.length < this.picked.length ? '已插入新内容（已跳过重复项）' : '已插入诊疗数据')
    }
  }
}
</script>