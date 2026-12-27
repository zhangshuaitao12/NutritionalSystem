<template>
  <div class="tl-page" v-loading="loading">
    <div class="tl-filterbar">
      <div class="tl-datebar">
        <el-date-picker
          v-model="dateFrom"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="开始日期"
          size="small"
          clearable
          class="tl-datebar__pick"
        />
        <span class="tl-datebar__sep">至</span>
        <el-date-picker
          v-model="dateTo"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="结束日期"
          size="small"
          clearable
          class="tl-datebar__pick"
        />
        <button
          v-if="dateFrom || dateTo"
          type="button"
          class="hy-btn hy-btn--link hy-btn--sm"
          @click="clearDates"
        >清除</button>
      </div>
      <el-select
        v-model="typeFilter"
        clearable
        filterable
        placeholder="环节类型"
        size="small"
        class="tl-type-filter"
        @change="onFilterChange"
      >
        <el-option v-for="f in typeFilters" :key="f.key" :label="f.label" :value="f.key" />
      </el-select>
      <div class="tl-filterbar__ops">
        <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onPrint">打印病历</button>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="toastDemo('360病历')">360病历</button>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="toastDemo('出院小结')">出院小结</button>
      </div>
    </div>

    <div class="tl-layout">
      <div class="tl-rail">
        <div v-if="!days.length" class="tl-empty">暂无诊疗节点</div>
        <button
          v-for="day in days"
          :key="day.date"
          type="button"
          class="tl-daycard"
          :class="{ 'is-active': selectedDate === day.date }"
          @click="selectedDate = day.date"
        >
          <div class="tl-daycard__top">
            <span class="tl-daycard__date">{{ formatCardDate(day.date) }}</span>
            <span v-if="weekdayLabel(day.date)" class="tl-daycard__week">{{ weekdayLabel(day.date) }}</span>
          </div>
          <div class="tl-daycard__tags">
            <span
              v-for="t in day.types"
              :key="t"
              class="tl-type-tag"
              :class="['tl-type-tag--' + (typeMeta(t).tone || t), { 'is-on': selectedDate === day.date }]"
            >{{ typeMeta(t).short }}</span>
          </div>
        </button>
      </div>

      <div v-if="selectedDay" class="tl-main">
        <div class="tl-main__hd">
          日期：{{ formatCardDate(selectedDay.date) }}
          <template v-if="weekdayLabel(selectedDay.date)"> · {{ weekdayLabel(selectedDay.date) }}</template>
        </div>
        <div class="tl-main__body">
          <template v-if="hasDayContent">
            <section v-if="itemsOf(selectedDay, 'admit').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">入院信息</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'admit')" :key="ev.id">
                    入院同步：{{ fieldVal(ev, '入院诊断') || ev.summary || '-' }}
                  </li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'screen').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">营养筛查记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'screen')" :key="ev.id">{{ screenAssessLine(ev) }}</li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'assess').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">营养评估记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'assess')" :key="ev.id">{{ screenAssessLine(ev) }}</li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'diagnosis').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">营养诊断记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'diagnosis')" :key="ev.id">{{ diagLine(ev) }}</li>
                </ul>
              </div>
            </section>

            <section v-if="treatItems.length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">营养医嘱记录</div></div>
              <div class="tl-sec__bd">
                <ul v-if="settingItems.length" class="tl-textlist">
                  <li v-for="ev in settingItems" :key="ev.id">{{ settingLine(ev) }}</li>
                </ul>
                <div v-if="orderItems.length" class="tl-table-wrap" :class="{ 'tl-table-wrap--mt': settingItems.length }">
                  <table class="hy-table tl-order-table">
                    <thead>
                      <tr>
                        <th>处方类型</th>
                        <th>开嘱时间</th>
                        <th>类型</th>
                        <th>内容</th>
                        <th>状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="ev in orderItems" :key="ev.id">
                        <td>{{ ev.title && ev.title.split('·')[0] ? ev.title.split('·')[0].trim() : '-' }}</td>
                        <td>{{ timePart(ev.time) || ev.time || '-' }}</td>
                        <td>{{ fieldVal(ev, '类型') || '-' }}</td>
                        <td class="ellipsis" :title="fieldVal(ev, '项目') || ev.summary">{{ fieldVal(ev, '项目') || ev.summary || '-' }}</td>
                        <td>{{ fieldVal(ev, '状态') || ev.status || '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'round').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">查房记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'round')" :key="ev.id">{{ fieldVal(ev, '内容') || ev.summary || '-' }}</li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'consult').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">会诊记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'consult')" :key="ev.id">{{ fieldVal(ev, '意见') || ev.summary || '-' }}</li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'edu').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">营养宣教记录</div></div>
              <div class="tl-sec__bd">
                <ul class="tl-textlist">
                  <li v-for="ev in itemsOf(selectedDay, 'edu')" :key="ev.id">
                    {{ ev.title || '-' }}（{{ fieldVal(ev, '类型') || '营养宣教' }}）
                  </li>
                </ul>
              </div>
            </section>

            <section v-if="itemsOf(selectedDay, 'lab').length" class="tl-sec">
              <div class="tl-sec__hd"><div class="tl-sec__title">检验检查</div></div>
              <div class="tl-sec__bd">
                <div
                  v-for="(ev, idx) in itemsOf(selectedDay, 'lab')"
                  :key="ev.id"
                  class="tl-lab-block"
                >
                  <div class="tl-lab-block__hd">
                    {{ ev.title || '检验检查' }}{{ itemsOf(selectedDay, 'lab').length > 1 ? idx + 1 : '' }}
                    <span v-if="ev.summary" class="tl-lab-src">{{ ev.summary }}</span>
                  </div>
                  <table class="hy-table tl-lab-table">
                    <thead>
                      <tr><th>项目</th><th>结果</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="f in labItemFields(ev)" :key="f.label">
                        <td>{{ f.label }}</td>
                        <td>
                          {{ f.value }}
                          <span v-if="parseLabFlag(f.value) === 'H'" class="tl-lab-flag is-high">↑</span>
                          <span v-else-if="parseLabFlag(f.value) === 'L'" class="tl-lab-flag is-low">↓</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </template>
          <div v-else class="tl-empty">当日暂无明细</div>
        </div>
      </div>

      <div v-else class="tl-main">
        <div class="tl-empty">选择左侧日期查看当日详情</div>
      </div>
    </div>
  </div>
</template>

<script>
import { getTimelineApi } from '@/api'
import { openPrintHtmlDocument } from '@/utils/printPreview'
import {
  TYPE_FILTERS,
  TYPE_META,
  filterEvents,
  groupByDate,
  itemsOf,
  fieldVal,
  screenAssessLine,
  diagLine,
  settingLine,
  formatCardDate,
  weekdayLabel,
  timePart,
  isSettingEvent,
  isOrderEvent,
  labItemFields,
  parseLabFlag,
  eventPrintText
} from '@/utils/timelineFormat'

export default {
  name: 'TimelinePanel',
  props: {
    encounterId: { type: String, required: true },
    patientProfile: { type: Object, default: null }
  },
  data() {
    return {
      loading: false,
      events: [],
      typeFilter: '',
      dateFrom: '',
      dateTo: '',
      selectedDate: '',
      typeFilters: TYPE_FILTERS
    }
  },
  computed: {
    filteredEvents() {
      const tf = this.typeFilter || 'all'
      return filterEvents(this.events, tf, this.dateFrom, this.dateTo)
    },
    days() {
      return groupByDate(this.filteredEvents)
    },
    selectedDay() {
      if (!this.days.length) return null
      const hit = this.days.find((d) => d.date === this.selectedDate)
      return hit || this.days[0]
    },
    settingItems() {
      if (!this.selectedDay) return []
      return itemsOf(this.selectedDay, 'treat').filter(isSettingEvent)
    },
    orderItems() {
      if (!this.selectedDay) return []
      return itemsOf(this.selectedDay, 'treat').filter(isOrderEvent)
    },
    treatItems() {
      return [...this.settingItems, ...this.orderItems]
    },
    hasDayContent() {
      if (!this.selectedDay) return false
      return (this.selectedDay.items || []).length > 0
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) this.load()
      }
    },
    days(list) {
      if (!list.length) {
        this.selectedDate = ''
        return
      }
      if (!list.some((d) => d.date === this.selectedDate)) {
        this.selectedDate = list[0].date
      }
    },
    dateFrom() {
      this.selectedDate = ''
    },
    dateTo() {
      this.selectedDate = ''
    }
  },
  methods: {
    itemsOf,
    fieldVal,
    screenAssessLine,
    diagLine,
    settingLine,
    formatCardDate,
    weekdayLabel,
    timePart,
    labItemFields,
    parseLabFlag,
    typeMeta(type) {
      return TYPE_META[type] || { short: type, tone: type }
    },
    clearDates() {
      this.dateFrom = ''
      this.dateTo = ''
      this.selectedDate = ''
    },
    onFilterChange() {
      this.selectedDate = ''
    },
    toastDemo(name) {
      this.$message.info(`${name}（演示）`)
    },
    printEsc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    onPrint() {
      const p = this.patientProfile || {}
      const days = groupByDate(this.filteredEvents)
      const esc = this.printEsc
      const dayHtml = days
        .map((day) => {
          const items = day.items
            .map(
              (ev) =>
                '<div class="print-item"><strong>[' +
                esc(ev.typeLabel) +
                ']</strong> ' +
                esc(ev.title || ev.typeLabel) +
                ' <span>' +
                esc(timePart(ev.time) || ev.time) +
                '</span><div>' +
                esc(eventPrintText(ev)) +
                '</div></div>'
            )
            .join('')
          return '<section class="print-day"><h3>' + esc(day.date) + '</h3>' + items + '</section>'
        })
        .join('')
      const filterHint = []
      if (this.typeFilter) {
        const hit = (this.typeFilters || []).find((f) => f.key === this.typeFilter)
        filterHint.push('环节：' + (hit ? hit.label : this.typeFilter))
      }
      if (this.dateFrom || this.dateTo) {
        filterHint.push('日期：' + (this.dateFrom || '…') + ' 至 ' + (this.dateTo || '…'))
      }
      const html =
        '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">' +
        '<title>营养病历 · ' +
        esc(p.patientName) +
        '</title>' +
        '<style>' +
        'body{font-family:"Microsoft YaHei","PingFang SC",sans-serif;margin:24px;font-size:13px;line-height:1.55;color:#1f1f1f}' +
        'h1{font-size:18px;text-align:center;color:#00a478;margin:0 0 8px}' +
        '.sub{color:#666;font-size:12px;text-align:center;margin-bottom:16px}' +
        'h3{font-size:14px;border-bottom:1px solid #d9e3de;margin:16px 0 8px}' +
        '.print-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 16px;font-size:12px;margin-bottom:16px}' +
        '.print-meta span em{font-style:normal;color:#5b6b63}' +
        '.print-item{margin:0 0 10px;border-bottom:1px dashed #e8efeb;padding-bottom:8px}' +
        '.print-item span{color:#5b6b63;font-size:12px;margin-left:8px}' +
        '.print-foot{margin-top:24px;font-size:12px;color:#5b6b63;text-align:right}' +
        '.toolbar{margin-bottom:16px}.toolbar button{background:#00a478;color:#fff;border:0;border-radius:4px;padding:6px 14px;cursor:pointer}' +
        '@media print{.toolbar{display:none}body{margin:12mm}}' +
        '</style></head><body>' +
        '<div class="toolbar"><button type="button" onclick="window.print()">打印</button></div>' +
        '<h1>华医汇宇 · 营养诊疗病历</h1>' +
        (filterHint.length ? '<div class="sub">' + esc(filterHint.join(' · ')) + '</div>' : '') +
        '<div class="print-meta">' +
        '<span><em>姓名：</em>' +
        esc(p.patientName || '-') +
        '</span>' +
        '<span><em>性别/年龄：</em>' +
        esc(p.sex || '-') +
        ' / ' +
        esc(p.ageYears != null ? p.ageYears + '岁' : '-') +
        '</span>' +
        '<span><em>住院号：</em>' +
        esc(p.hospNo || '-') +
        '</span>' +
        '<span><em>科室：</em>' +
        esc(p.deptName || '-') +
        '</span>' +
        '<span><em>病区/床号：</em>' +
        esc(p.wardName || '-') +
        ' / ' +
        esc(p.bedNo || '-') +
        '</span>' +
        '<span><em>入院诊断：</em>' +
        esc(p.admitDiagnosis || '-') +
        '</span></div>' +
        (dayHtml || '<p>暂无诊疗记录</p>') +
        '<div class="print-foot">打印时间：' +
        esc(new Date().toLocaleString('zh-CN')) +
        '</div>' +
        '</body></html>'
      const ok = openPrintHtmlDocument(html)
      if (!ok) this.$message.warning('请允许弹窗后重试打印')
    },
    async load() {
      this.loading = true
      try {
        const res = await getTimelineApi(this.encounterId)
        this.events = res.data || []
      } finally {
        this.loading = false
      }
    },
    resetView() {
      this.typeFilter = ''
      this.dateFrom = ''
      this.dateTo = ''
      this.selectedDate = ''
    }
  }
}
</script>