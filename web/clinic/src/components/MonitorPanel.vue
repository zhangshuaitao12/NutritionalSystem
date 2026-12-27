<template>
  <div v-loading="loading" class="mon-page">
    <div class="mon-toolbar">
      <div class="mon-toolbar__left">
        <div class="mon-scope-seg" role="group" aria-label="对比范围">
          <button type="button" class="mon-scope-seg__btn" :class="{ 'is-active': scope === 'current' }" @click="scope = 'current'">本次诊疗</button>
          <button type="button" class="mon-scope-seg__btn" :class="{ 'is-active': scope === 'full' }" @click="onScopeFull">全周期</button>
        </div>
        <div v-if="scope === 'full'" class="mon-toolbar__range">
          <span class="mon-toolbar__label">时间范围</span>
          <el-date-picker v-model="rangeStart" type="date" value-format="yyyy-MM-dd" size="small" class="mon-date" />
          <span class="mon-toolbar__sep">至</span>
          <el-date-picker v-model="rangeEnd" type="date" value-format="yyyy-MM-dd" size="small" class="mon-date" />
          <div class="mon-visit-seg" role="group" aria-label="就诊类型">
            <button type="button" class="mon-visit-seg__btn" :class="{ 'is-active': visitFilter === 'in' }" @click="visitFilter = 'in'">仅住院</button>
            <button type="button" class="mon-visit-seg__btn" :class="{ 'is-active': visitFilter === 'all' }" @click="visitFilter = 'all'">含门诊</button>
          </div>
        </div>
      </div>
      <div class="mon-toolbar__ops">
        <button type="button" class="hy-btn hy-btn--primary" @click="onExport">导出excel</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="openSettings">⚙ 设置</button>
      </div>
    </div>

    <div class="mon-main">
      <aside class="mon-side">
        <div class="mon-side__search">
          <span class="mon-side__search-icon">⌕</span>
          <input v-model="treeKw" type="text" class="hy-input mon-side__input" placeholder="请输入名称">
        </div>
        <div class="mon-side__tree">
          <div v-for="group in filteredTree" :key="group.id" class="mon-tree-group" :class="{ 'is-collapsed': collapsed[group.id] }">
            <button type="button" class="mon-tree-group__hd" @click="toggleGroup(group.id)">
              <span class="mon-tree-group__caret">▾</span>
              <span class="mon-tree-group__name">{{ group.name }}</span>
            </button>
            <div class="mon-tree-group__bd">
              <div
                v-for="f in group.children"
                :key="f.id"
                class="mon-tree-item"
                :class="{ 'is-active': chartField === f.id, 'is-starred': isPanel(f.id) }"
                @click="chartField = f.id"
              >
                <button
                  type="button"
                  class="mon-tree-item__star"
                  :class="{ 'is-on': isPanel(f.id) }"
                  :title="isPanel(f.id) ? '取消关注' : '关注'"
                  @click.stop="togglePanel(f.id)"
                >★</button>
                <span class="mon-tree-item__label">{{ f.name }}</span>
              </div>
            </div>
          </div>
          <div v-if="!filteredTree.length" class="mon-tree-empty">无匹配字段</div>
        </div>
      </aside>

      <div class="mon-content">
        <div class="mon-chart-panel">
          <div class="mon-chart-panel__hd">
            <h3 class="mon-chart-panel__title">{{ chartTitle }}</h3>
            <div class="mon-chart-panel__ops">
              <button type="button" class="mon-icon-btn" title="打印" @click="onPrint">⎙</button>
              <button type="button" class="mon-icon-btn" title="放大图形" @click="expandOpen = true">⤢</button>
            </div>
          </div>
          <div ref="chartHost" class="mon-chart-panel__bd" @mouseover="onChartOver" @mouseout="onChartOut">
            <div v-html="chartSvg" />
            <div v-show="chartTip.show" class="mon-chart-tip" :style="{ left: chartTip.left + 'px', top: chartTip.top + 'px' }">
              <div class="mon-chart-tip__x">{{ chartTip.x }}</div>
              <div class="mon-chart-tip__y">{{ chartTip.y }}</div>
            </div>
          </div>
        </div>
        <div class="mon-table-panel">
          <div v-if="!tableTimes.length" class="mon-table-empty">当前范围内暂无表格数据</div>
          <div v-else class="mon-table-wrap">
            <table class="mon-table">
              <thead>
                <tr>
                  <th class="mon-th-metric">监测指标</th>
                  <th v-for="t in tableTimes" :key="t" class="mon-th-time-col" v-html="fmtTableHeadHtml(t)" />
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="fid in tableFieldIds"
                  :key="fid"
                  :class="{ 'is-chart-row': fid === chartField }"
                  @click="chartField = fid"
                >
                  <td class="mon-td-metric">{{ fieldName(fid) }}</td>
                  <td v-for="t in tableTimes" :key="fid + t">{{ cellValue(fid, t) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <el-dialog title="监测面板字段" :visible.sync="settingsOpen" width="520px" append-to-body custom-class="hy-scroll-dialog" @open="settingsDraft = panelIds.slice()">
      <div class="mon-set-body">
        <div v-for="(list, key) in settingsGroups" :key="key" class="mon-set-group">
          <div class="mon-set-group__title">{{ settingsGroupLabel(key) }}</div>
          <div class="mon-set-group__list">
            <label v-for="f in list" :key="f.id" class="mon-set-item hy-checkbox">
              <input type="checkbox" :checked="settingsDraft.indexOf(f.id) >= 0" @change="toggleSettingsField(f.id, $event.target.checked)">
              <span class="hy-checkbox__box" />
              <span>{{ f.name }}</span>
            </label>
          </div>
        </div>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="settingsOpen = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="applySettings">确定</button>
      </div>
    </el-dialog>

    <el-dialog :title="chartTitle" :visible.sync="expandOpen" width="960px" append-to-body custom-class="mon-expand-modal" top="5vh">
      <div class="mon-expand-body" v-html="expandChartSvg" />
    </el-dialog>
  </div>
</template>

<script>
import { getMonitorApi } from '@/api'
import { openPrintPreview } from '@/utils/printPreview'
import {
  exportMonitorExcel,
  filterMonitorPoints,
  flattenMonitorFields,
  fmtMonitorScore,
  fmtMonitorValue,
  fmtAxisTime,
  fmtTableHeadHtml,
  getMonitorFieldMeta,
  parseMonitorTime,
  renderMonitorChartSvg
} from '@/utils/monitor'

function printScopeLabel(scope) {
  return scope === 'full' ? '全周期' : '本次诊疗'
}

export default {
  name: 'MonitorPanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      tree: [],
      series: {},
      admitDate: '',
      firstIntervention: '',
      defaultPanelIds: [],
      scope: 'current',
      visitFilter: 'all',
      rangeStart: '',
      rangeEnd: '',
      treeKw: '',
      collapsed: { vitals: true, nutrient: true },
      chartField: 'weight',
      panelIds: [],
      settingsOpen: false,
      settingsDraft: [],
      expandOpen: false,
      chartSize: { w: 800, h: 280 },
      chartTip: { show: false, x: '', y: '', left: 0, top: 0 }
    }
  },
  computed: {
    filterOpts() {
      return {
        scope: this.scope,
        admitDate: this.admitDate,
        rangeStart: this.rangeStart,
        rangeEnd: this.rangeEnd,
        visitFilter: this.scope === 'full' ? this.visitFilter : 'all'
      }
    },
    filteredTree() {
      const kw = String(this.treeKw || '').trim().toLowerCase()
      return (this.tree || []).map((g) => {
        const children = (g.children || []).filter((f) => {
          if (!kw) return true
          return String(f.name).toLowerCase().indexOf(kw) >= 0 || String(g.name).toLowerCase().indexOf(kw) >= 0
        })
        if (kw && !children.length) return null
        return { ...g, children: kw ? children : (g.children || []) }
      }).filter(Boolean)
    },
    chartMeta() {
      return getMonitorFieldMeta(this.tree, this.chartField) || { name: this.chartField, unit: '', category: '' }
    },
    chartTitle() {
      return (this.chartMeta.name || '') + '对比图'
    },
    chartPoints() {
      return filterMonitorPoints(this.series[this.chartField] || [], this.filterOpts)
    },
    chartModel() {
      return {
        title: this.chartTitle,
        points: this.chartPoints,
        intervention: this.firstIntervention,
        isScore: this.chartMeta.category === 'screen'
      }
    },
    chartSvg() {
      return renderMonitorChartSvg(this.chartModel, { width: this.chartSize.w, height: this.chartSize.h })
    },
    expandChartSvg() {
      return renderMonitorChartSvg(this.chartModel, { width: 960, height: 420 })
    },
    tableFieldIds() {
      const ids = this.panelIds.slice()
      if (this.chartField && ids.indexOf(this.chartField) < 0) ids.push(this.chartField)
      return ids
    },
    tableTimes() {
      const map = {}
      this.tableFieldIds.forEach((fid) => {
        this.getSeries(fid).forEach((p) => { map[p.time] = true })
      })
      return Object.keys(map).sort((a, b) => parseMonitorTime(b) - parseMonitorTime(a))
    },
    settingsGroups() {
      const groups = {}
      flattenMonitorFields(this.tree).forEach((f) => {
        const g = f.category || 'other'
        if (!groups[g]) groups[g] = []
        groups[g].push(f)
      })
      return groups
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler() { this.load() }
    },
    chartField() {
      this.$nextTick(() => this.syncChartSize())
    },
    scope() {
      this.$nextTick(() => this.syncChartSize())
    },
    visitFilter() {
      this.$nextTick(() => this.syncChartSize())
    },
    rangeStart() {
      this.$nextTick(() => this.syncChartSize())
    },
    rangeEnd() {
      this.$nextTick(() => this.syncChartSize())
    }
  },
  mounted() {
    this._ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => this.syncChartSize())
      : null
    this.$nextTick(() => {
      if (this._ro && this.$refs.chartHost) this._ro.observe(this.$refs.chartHost)
    })
  },
  beforeDestroy() {
    if (this._ro && this.$refs.chartHost) this._ro.unobserve(this.$refs.chartHost)
  },
  methods: {
    fmtTableHeadHtml,
    onScopeFull() {
      this.scope = 'full'
      if (!this.rangeStart && this.admitDate) this.rangeStart = this.admitDate
      if (!this.rangeEnd) {
        const d = new Date()
        const m = ('0' + (d.getMonth() + 1)).slice(-2)
        const day = ('0' + d.getDate()).slice(-2)
        this.rangeEnd = d.getFullYear() + '-' + m + '-' + day
      }
    },
    async load() {
      this.loading = true
      try {
        const res = await getMonitorApi(this.encounterId)
        const d = res.data || {}
        this.tree = d.tree || []
        this.series = d.series || {}
        this.admitDate = d.admitDate || ''
        this.firstIntervention = d.firstIntervention || ''
        this.defaultPanelIds = d.defaultPanelIds || []
        const saved = this.readPanelIds()
        this.panelIds = saved.length ? saved : (this.defaultPanelIds.length ? this.defaultPanelIds.slice() : ['weight', 'bmi'])
        if (!this.chartField) this.chartField = 'weight'
        if (!this.rangeStart && this.admitDate) this.rangeStart = this.admitDate
        this.$nextTick(() => this.syncChartSize())
      } finally {
        this.loading = false
      }
    },
    readPanelIds() {
      try {
        const raw = localStorage.getItem('hy-monitor-panel-' + this.encounterId)
        const list = raw ? JSON.parse(raw) : []
        return Array.isArray(list) ? list : []
      } catch (e) {
        return []
      }
    },
    persistPanelIds() {
      localStorage.setItem('hy-monitor-panel-' + this.encounterId, JSON.stringify(this.panelIds.slice(0, 30)))
    },
    getSeries(fieldId) {
      return filterMonitorPoints(this.series[fieldId] || [], this.filterOpts)
    },
    isPanel(id) {
      return this.panelIds.indexOf(id) >= 0
    },
    togglePanel(id) {
      const i = this.panelIds.indexOf(id)
      if (i >= 0) this.panelIds.splice(i, 1)
      else this.panelIds.push(id)
      this.persistPanelIds()
    },
    toggleGroup(id) {
      this.$set(this.collapsed, id, !this.collapsed[id])
    },
    fieldName(fid) {
      const m = getMonitorFieldMeta(this.tree, fid)
      return m ? m.name : fid
    },
    cellValue(fid, time) {
      const pts = this.getSeries(fid)
      const hit = pts.find((p) => p.time === time)
      if (!hit || hit.value == null || hit.value === '') return ''
      const meta = getMonitorFieldMeta(this.tree, fid)
      return meta && meta.category === 'screen' ? fmtMonitorScore(hit.value) : fmtMonitorValue(hit.value)
    },
    syncChartSize() {
      const host = this.$refs.chartHost
      if (!host) return
      const rect = host.getBoundingClientRect()
      const w = Math.max(280, Math.round(rect.width))
      const h = Math.max(160, Math.round(rect.height))
      if (w === this.chartSize.w && h === this.chartSize.h) return
      this.chartSize = { w, h }
    },
    openSettings() {
      this.settingsOpen = true
    },
    settingsGroupLabel(key) {
      const map = {
        basic: '基础信息',
        vitals: '体征指标',
        screen: '营养筛评',
        lab: '检验指标',
        nutrient: '营养素'
      }
      return map[key] || key
    },
    toggleSettingsField(id, on) {
      const i = this.settingsDraft.indexOf(id)
      if (on && i < 0) this.settingsDraft.push(id)
      if (!on && i >= 0) this.settingsDraft.splice(i, 1)
    },
    applySettings() {
      this.panelIds = this.settingsDraft.slice()
      this.persistPanelIds()
      this.settingsOpen = false
    },
    onPrint() {
      const printSvg = renderMonitorChartSvg(this.chartModel, { width: 820, height: 360 })
      const chartHtml =
        '<style>.mon-print-chart svg{width:100%;max-width:820px;height:auto;display:block;margin:0 auto 12px}</style>' +
        '<div class="mon-print-chart">' + printSvg + '</div>'

      const sections = [{ title: this.chartTitle, html: chartHtml }]
      const times = this.tableTimes
      if (times.length && this.tableFieldIds.length) {
        const columns = [{ key: 'metric', label: '监测指标' }].concat(
          times.map((t) => ({ key: t, label: t }))
        )
        const rows = this.tableFieldIds.map((fid) => {
          const row = { metric: this.fieldName(fid) }
          times.forEach((t) => { row[t] = this.cellValue(fid, t) || '' })
          return row
        })
        sections.push({ title: '关注指标数据', table: { columns, rows } })
      }

      const ok = openPrintPreview({
        title: '营养监测',
        subtitle: this.chartTitle + ' · ' + printScopeLabel(this.scope),
        sections
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    onChartOver(e) {
      const g = e.target.closest && e.target.closest('.mon-chart-point')
      const host = this.$refs.chartHost
      if (!g || !host) return
      const rect = host.getBoundingClientRect()
      const xText = fmtAxisTime(g.getAttribute('data-mon-tip-x') || '')
      const yText = g.getAttribute('data-mon-tip-y') || ''
      let left = e.clientX - rect.left + 14
      let top = e.clientY - rect.top - 48
      if (left + 130 > rect.width) left = e.clientX - rect.left - 130
      if (top < 8) top = e.clientY - rect.top + 16
      this.chartTip = { show: true, x: xText, y: yText, left, top }
      const prev = host.querySelector('.mon-chart-point.is-hover')
      if (prev && prev !== g) prev.classList.remove('is-hover')
      g.classList.add('is-hover')
    },
    onChartOut(e) {
      const host = this.$refs.chartHost
      const to = e.relatedTarget
      if (host && to && host.contains(to)) return
      this.chartTip = { ...this.chartTip, show: false }
      if (host) {
        const h = host.querySelector('.mon-chart-point.is-hover')
        if (h) h.classList.remove('is-hover')
      }
    },
    onExport() {
      const ids = this.panelIds.slice()
      if (!ids.length) {
        this.$message.warning('请先关注需要导出的指标')
        return
      }
      const times = []
      const map = {}
      ids.forEach((fid) => {
        filterMonitorPoints(this.series[fid] || [], this.filterOpts).forEach((p) => {
          if (!map[p.time]) {
            map[p.time] = true
            times.push(p.time)
          }
        })
      })
      times.sort((a, b) => parseMonitorTime(b) - parseMonitorTime(a))
      if (!times.length) {
        this.$message.warning('当前范围内暂无关注数据可导出')
        return
      }
      exportMonitorExcel(ids, times, this.series, this.tree, this.encounterId)
      this.$message.success('已导出关注数据 Excel')
    }
  }
}
</script>