<template>
  <div class="tl-page" v-loading="loading">
    <div class="tl-filterbar">
      <div class="tl-filters" role="tablist">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="tl-filter"
          :class="{ 'is-active': typeFilter === f.key }"
          @click="typeFilter = f.key"
        >
          {{ f.label }}<em class="tl-filter__n">{{ counts[f.key] || 0 }}</em>
        </button>
      </div>
      <div class="tl-filterbar__ops">
        <div class="tl-datebar">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            unlink-panels
            size="small"
            clearable
            class="tl-datebar__range"
          />
          <button
            v-if="dateFrom || dateTo"
            type="button"
            class="hy-btn hy-btn--link hy-btn--sm"
            @click="clearDates"
          >清除</button>
        </div>
      </div>
    </div>

    <div class="tl-layout">
      <div class="tl-rail">
        <div v-if="!days.length" class="tl-empty">暂无病历节点</div>
        <div v-for="day in days" :key="day.date" class="tl-day">
          <div class="tl-day__date">{{ day.date }}</div>
          <div class="tl-day__rail">
            <button
              v-for="ev in day.items"
              :key="ev.id"
              type="button"
              class="tl-item"
              :class="{ 'is-active': selectedId === ev.id }"
              @click="selectedId = ev.id"
            >
              <span class="tl-item__dot" aria-hidden="true" />
              <span class="tl-item__body">
                <span class="tl-item__head">
                  <span class="tl-tag" :class="'tl-tag--' + (ev.tone || ev.type)">{{ ev.typeLabel }}</span>
                  <span class="tl-item__time">{{ timePart(ev.time) }}</span>
                  <span v-if="ev.status" class="tl-item__status">{{ ev.status }}</span>
                </span>
                <span class="tl-item__title">{{ ev.title }}</span>
                <span class="tl-item__summary">{{ clip(ev.summary, 72) }}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div class="tl-detail">
        <template v-if="selected">
          <div v-if="selected.tab" class="tl-detail__ops">
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="$emit('goto-tab', selected.tab)">
              前往{{ selected.typeLabel }}
            </button>
          </div>
          <div class="tl-detail__head">
            <div class="tl-detail__title">{{ selected.title }}</div>
          </div>
          <div class="tl-detail__meta">
            <span>{{ selected.time }}</span>
            <span>{{ selected.operator || '-' }}</span>
            <span>{{ selected.dept || '-' }}</span>
          </div>
          <div class="tl-detail__fields">
            <div v-for="(f, idx) in (selected.fields || [])" :key="idx" class="tl-field">
              <div class="tl-field__label">{{ f.label }}</div>
              <div class="tl-field__value">{{ f.value }}</div>
            </div>
          </div>
        </template>
        <div v-else class="tl-detail__empty">选择左侧节点查看明细</div>
      </div>
    </div>
  </div>
</template>

<script>
import { getTimelineApi } from '@/api'

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'screen', label: '筛查' },
  { key: 'assess', label: '评估' },
  { key: 'diagnosis', label: '诊断' },
  { key: 'treat', label: '治疗' },
  { key: 'round', label: '查房' },
  { key: 'consult', label: '会诊' },
  { key: 'edu', label: '宣教' },
  { key: 'lab', label: '检验' }
]

export default {
  name: 'TimelinePanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      events: [],
      typeFilter: 'all',
      dateFrom: '',
      dateTo: '',
      selectedId: '',
      filters: FILTERS
    }
  },
  computed: {
    dateRange: {
      get() {
        if (this.dateFrom || this.dateTo) {
          return [this.dateFrom || '', this.dateTo || '']
        }
        return null
      },
      set(v) {
        this.dateFrom = (v && v[0]) || ''
        this.dateTo = (v && v[1]) || ''
      }
    },
    datedEvents() {
      return this.events.filter((ev) => {
        if (this.dateFrom && ev.date < this.dateFrom) return false
        if (this.dateTo && ev.date > this.dateTo) return false
        return true
      })
    },
    counts() {
      const c = { all: this.datedEvents.length }
      FILTERS.forEach((f) => {
        if (f.key !== 'all') c[f.key] = 0
      })
      this.datedEvents.forEach((e) => {
        if (c[e.type] != null) c[e.type] += 1
      })
      return c
    },
    filteredEvents() {
      if (this.typeFilter === 'all') return this.datedEvents
      return this.datedEvents.filter((e) => e.type === this.typeFilter)
    },
    days() {
      const map = {}
      const days = []
      this.filteredEvents.forEach((e) => {
        if (!map[e.date]) {
          map[e.date] = { date: e.date, items: [] }
          days.push(map[e.date])
        }
        map[e.date].items.push(e)
      })
      return days
    },
    selected() {
      if (!this.filteredEvents.length) return null
      const hit = this.filteredEvents.find((e) => e.id === this.selectedId)
      return hit || this.filteredEvents[0]
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) this.load()
      }
    },
    filteredEvents(list) {
      if (!list.length) {
        this.selectedId = ''
        return
      }
      if (!list.some((e) => e.id === this.selectedId)) {
        this.selectedId = list[0].id
      }
    }
  },
  methods: {
    clearDates() {
      this.dateFrom = ''
      this.dateTo = ''
    },
    timePart(timeStr) {
      const s = String(timeStr || '').replace('T', ' ')
      if (s.length >= 16) return s.slice(11, 16)
      return s
    },
    clip(text, max) {
      const t = String(text || '').replace(/\s+/g, ' ').trim()
      if (!t) return '-'
      if (t.length <= max) return t
      return t.slice(0, max) + '…'
    },
    async load() {
      this.loading = true
      try {
        const res = await getTimelineApi(this.encounterId)
        this.events = res.data || []
        if (this.events.length && !this.selectedId) {
          this.selectedId = this.events[0].id
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
