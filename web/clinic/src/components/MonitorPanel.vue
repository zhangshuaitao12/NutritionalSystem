<template>
  <div class="monitor-panel" v-loading="loading">
    <div class="mon-section">
      <div class="mon-section__hd">体格与筛评趋势</div>
      <div class="mon-charts">
        <div v-for="s in bodySeries" :key="s.key" class="mon-card">
          <div class="mon-card__hd">
            <strong>{{ s.name }}</strong>
            <span v-if="s.unit">{{ s.unit }}</span>
          </div>
          <sparkline :points="s.points" :unit="s.unit" />
          <div v-if="!s.points.length" class="mon-empty">暂无数据</div>
        </div>
      </div>
    </div>

    <div class="mon-section">
      <div class="mon-section__hd">关键检验指标</div>
      <div class="mon-charts">
        <div v-for="s in (data.labSeries || [])" :key="s.key" class="mon-card">
          <div class="mon-card__hd">
            <strong>{{ s.name }}</strong>
            <span v-if="s.unit">{{ s.unit }}</span>
          </div>
          <sparkline :points="s.points" :unit="s.unit" />
          <div v-if="!s.points.length" class="mon-empty">暂无数据</div>
        </div>
        <div v-if="!(data.labSeries || []).length" class="mon-empty-block">暂无检验趋势</div>
      </div>
    </div>

    <div class="mon-section mon-two">
      <div>
        <div class="mon-section__hd">体格测量记录</div>
        <table class="mon-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>身高</th>
              <th>体重</th>
              <th>BMI</th>
              <th>备注</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in (data.bodyMeasures || [])" :key="m.id">
              <td>{{ m.measureTime }}</td>
              <td>{{ m.heightCm || '-' }}</td>
              <td>{{ m.weightKg || '-' }}</td>
              <td>{{ m.bmi || '-' }}</td>
              <td>{{ m.remark || '-' }}</td>
            </tr>
            <tr v-if="!(data.bodyMeasures || []).length">
              <td colspan="5" class="mon-empty">暂无体格记录</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div>
        <div class="mon-section__hd">近期检验</div>
        <div class="mon-lab-list">
          <button
            v-for="lab in (data.recentLabs || [])"
            :key="lab.id"
            type="button"
            class="mon-lab-item"
            @click="$emit('goto-tab', 'lab')"
          >
            <div class="mon-lab-item__top">
              <strong>{{ lab.reportName }}</strong>
              <span :class="lab.abnormal ? 'is-abn' : 'is-ok'">{{ lab.abnormal ? '异常' : '正常' }}</span>
            </div>
            <div class="mon-lab-item__meta">{{ lab.reportTime }} · {{ lab.summary || '-' }}</div>
          </button>
          <div v-if="!(data.recentLabs || []).length" class="mon-empty">暂无检验报告</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getMonitorApi } from '@/api'

const Sparkline = {
  name: 'Sparkline',
  props: {
    points: { type: Array, default: () => [] },
    unit: { type: String, default: '' }
  },
  computed: {
    path() {
      const pts = (this.points || []).map((p) => Number(p.value)).filter((n) => !Number.isNaN(n))
      if (pts.length < 2) return ''
      const w = 220
      const h = 56
      const pad = 6
      const min = Math.min.apply(null, pts)
      const max = Math.max.apply(null, pts)
      const span = max - min || 1
      return pts.map((v, i) => {
        const x = pad + (i * (w - pad * 2)) / (pts.length - 1)
        const y = h - pad - ((v - min) / span) * (h - pad * 2)
        return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
      }).join(' ')
    },
    latest() {
      const pts = this.points || []
      return pts.length ? pts[pts.length - 1] : null
    }
  },
  template: `
    <div class="spark">
      <svg v-if="path" viewBox="0 0 220 56" class="spark__svg" preserveAspectRatio="none">
        <path :d="path" fill="none" stroke="currentColor" stroke-width="2" />
      </svg>
      <div v-if="latest" class="spark__latest">
        <em>{{ latest.value }}</em><span>{{ latest.unit || unit || '' }}</span>
        <small>{{ latest.time }}</small>
      </div>
    </div>
  `
}

export default {
  name: 'MonitorPanel',
  components: { Sparkline },
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      data: {
        screenSeries: [],
        assessSeries: [],
        labSeries: [],
        bodyMeasures: [],
        recentLabs: []
      }
    }
  },
  computed: {
    bodySeries() {
      const list = []
      ;(this.data.screenSeries || []).forEach((s) => list.push(s))
      ;(this.data.assessSeries || []).forEach((s) => list.push(s))
      return list
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler() {
        this.load()
      }
    }
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const res = await getMonitorApi(this.encounterId)
        this.data = res.data || this.data
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.monitor-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 8px;
}
.mon-section__hd {
  font-size: 13px;
  font-weight: 600;
  color: var(--hy-color-text);
  margin-bottom: 8px;
}
.mon-charts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}
.mon-card {
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  padding: 10px 12px;
  background: var(--hy-color-surface);
  color: var(--hy-color-primary);
}
.mon-card__hd {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
  color: var(--hy-color-text);
  font-size: 12px;
}
.mon-card__hd strong {
  font-size: 13px;
}
.spark {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.spark__svg {
  width: 100%;
  height: 56px;
  display: block;
}
.spark__latest {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: var(--hy-color-text);
  font-size: 12px;
}
.spark__latest em {
  font-style: normal;
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.spark__latest small {
  margin-left: auto;
  color: var(--hy-color-text-secondary);
}
.mon-empty,
.mon-empty-block {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  padding: 8px 0;
}
.mon-two {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 14px;
}
@media (max-width: 960px) {
  .mon-two { grid-template-columns: 1fr; }
}
.mon-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 4px;
  overflow: hidden;
}
.mon-table th,
.mon-table td {
  padding: 7px 8px;
  border-bottom: 1px solid var(--hy-color-border-light);
  text-align: left;
}
.mon-table th {
  background: var(--hy-color-fill);
  color: var(--hy-color-text-secondary);
  font-weight: 500;
}
.mon-lab-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mon-lab-item {
  text-align: left;
  border: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-surface);
  border-radius: 4px;
  padding: 8px 10px;
  cursor: pointer;
}
.mon-lab-item:hover {
  border-color: var(--hy-color-primary-border);
}
.mon-lab-item__top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}
.mon-lab-item__top .is-abn { color: #cf1322; font-size: 12px; }
.mon-lab-item__top .is-ok { color: var(--hy-color-primary); font-size: 12px; }
.mon-lab-item__meta {
  margin-top: 4px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}
</style>
