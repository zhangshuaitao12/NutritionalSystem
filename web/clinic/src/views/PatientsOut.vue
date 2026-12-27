<template>
  <div class="page">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <div class="filters-block">
          <div class="filters filters-row">
            <el-input v-model="query.keyword" clearable placeholder="姓名" style="width:110px" size="small" />
            <el-input v-model="query.hospNo" clearable placeholder="住院号" style="width:130px" size="small" />
            <el-select v-model="query.deptName" clearable placeholder="查询科室" style="width:120px" size="small">
              <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
            </el-select>
            <el-select v-model="query.wardName" clearable placeholder="查询病区" style="width:120px" size="small">
              <el-option v-for="w in wards" :key="w" :label="w" :value="w" />
            </el-select>
            <el-select v-model="query.tag" clearable placeholder="查询标签" style="width:110px" size="small">
              <el-option v-for="t in tags" :key="t" :label="t" :value="t" />
            </el-select>
            <el-select v-model="query.risk" clearable placeholder="查询风险" style="width:120px" size="small">
              <el-option label="高风险" value="high" />
              <el-option label="中风险" value="mid" />
              <el-option label="低风险/无风险" value="low" />
            </el-select>
            <el-date-picker
              v-model="dischargeRange"
              type="daterange"
              range-separator="-"
              start-placeholder="出院起"
              end-placeholder="出院止"
              value-format="yyyy-MM-dd"
              unlink-panels
              size="small"
              class="filter-admit-range"
            />
            <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
            <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
          </div>
        </div>
      </div>
    </section>

    <section class="hy-panel list-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">出院患者列表</h3>
        <div class="stats">
          <button type="button" class="stat" :class="{ 'is-active': !query.risk }" @click="filterRisk('')">全部 <b>{{ stats.total }}</b></button>
          <button type="button" class="stat high" :class="{ 'is-active': query.risk === 'high' }" @click="filterRisk('high')">高风险 <b>{{ stats.high }}</b></button>
          <button type="button" class="stat mid" :class="{ 'is-active': query.risk === 'mid' }" @click="filterRisk('mid')">中风险 <b>{{ stats.mid }}</b></button>
          <button type="button" class="stat low" :class="{ 'is-active': query.risk === 'low' }" @click="filterRisk('low')">低风险 <b>{{ stats.low }}</b></button>
        </div>
      </div>
      <div class="hy-panel__body list-body" v-loading="loading">
        <div class="hy-table-wrap">
          <el-table :data="pageList" size="small" height="100%" style="width:100%" @row-dblclick="openDetail">
            <el-table-column prop="hospNo" label="住院号" width="118" fixed show-overflow-tooltip />
            <el-table-column label="患者信息" width="112" fixed>
              <template slot-scope="{ row }">
                <div class="cell-stack">
                  <strong>{{ row.patientName }}</strong>
                  <span class="hy-muted">{{ row.sex }} · {{ row.ageYears }}岁</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="标签" width="120" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ (row.tags || []).join('、') || '-' }}</template>
            </el-table-column>
            <el-table-column prop="deptName" label="科室" width="90" />
            <el-table-column prop="wardName" label="病区" width="100" />
            <el-table-column prop="bedNo" label="床号" width="64" />
            <el-table-column label="营养筛查" width="150" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span :class="'risk-' + row.risk">{{ row.screenSummary || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="assessSummary" label="营养评估" width="100" show-overflow-tooltip />
            <el-table-column prop="treatSummary" label="营养治疗" width="140" show-overflow-tooltip />
            <el-table-column prop="admitDate" label="入院时间" width="100" />
            <el-table-column prop="dischargeDate" label="出院时间" width="100" />
            <el-table-column label="操作" width="220" fixed="right">
              <template slot-scope="{ row }">
                <div class="action-cell">
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openTimeline(row)">病历总览</button>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onReadmit(row)">重新入院</button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span>共 {{ list.length }} 条 · 第 {{ page }} / {{ totalPages }} 页</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= totalPages" @click="page++">下一页</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { listDischargedApi, readmitEncounterApi } from '@/api'

const emptyQuery = () => ({
  keyword: '',
  hospNo: '',
  deptName: '',
  wardName: '',
  tag: '',
  risk: '',
  dischargeFrom: '',
  dischargeTo: ''
})

export default {
  name: 'PatientsOut',
  data() {
    return {
      loading: false,
      page: 1,
      pageSize: 15,
      query: emptyQuery(),
      applied: emptyQuery(),
      list: [],
      stats: { total: 0, high: 0, mid: 0, low: 0 },
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科'],
      wards: ['内分泌一区', '外科二区', '重症监护', '产科一区', '老年病区'],
      tags: ['糖尿病', '术后', 'ICU', '孕产妇', '肿瘤', '肾病', '老年']
    }
  },
  computed: {
    dischargeRange: {
      get() {
        if (!this.query.dischargeFrom && !this.query.dischargeTo) return null
        return [this.query.dischargeFrom || '', this.query.dischargeTo || '']
      },
      set(v) {
        this.query.dischargeFrom = (v && v[0]) || ''
        this.query.dischargeTo = (v && v[1]) || ''
      }
    },
    totalPages() { return Math.max(1, Math.ceil(this.list.length / this.pageSize)) },
    pageList() {
      const start = (this.page - 1) * this.pageSize
      return this.list.slice(start, start + this.pageSize)
    }
  },
  created() {
    this.load()
  },
  methods: {
    filterRisk(v) { this.query.risk = v; this.search() },
    search() { this.applied = { ...this.query }; this.page = 1; this.load() },
    reset() {
      this.query = emptyQuery()
      this.applied = emptyQuery()
      this.page = 1
      this.load()
    },
    async load() {
      this.loading = true
      try {
        const res = await listDischargedApi(this.applied)
        this.list = (res.data && res.data.list) || []
        this.stats = (res.data && res.data.stats) || { total: 0, high: 0, mid: 0, low: 0 }
      } finally {
        this.loading = false
      }
    },
    openDetail(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.id },
        query: { from: 'out' }
      })
    },
    openTimeline(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.id },
        query: { tab: 'timeline', from: 'out' }
      })
    },
    onReadmit(row) {
      this.$confirm(
        '将为「' + (row.patientName || '') + '」新建在院就诊并记录重新入院信息，是否继续？',
        '重新入院',
        { type: 'warning', confirmButtonText: '确认', cancelButtonText: '取消' }
      ).then(async () => {
        const res = await readmitEncounterApi(row.id, {})
        this.$message.success('已办理重新入院')
        this.$router.push({
          name: 'patient-detail',
          params: { id: res.data.id },
          query: { tab: 'screen' }
        })
        this.load()
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.filters-block { display:flex; flex-direction:column; gap:8px; }
.filters-row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.filter-admit-range { width:260px; }
.list-panel { margin-top:10px; }
.stats { display:flex; flex-wrap:wrap; gap:6px; }
.stat {
  border:1px solid var(--hy-color-border); background:var(--hy-color-surface);
  border-radius:4px; height:28px; padding:0 10px; cursor:pointer; font-size:12px;
  color:var(--hy-color-text-secondary);
}
.stat.is-active { border-color:var(--hy-color-primary); color:var(--hy-color-primary); background:var(--hy-color-primary-soft); font-weight:600; }
.stat.high.is-active { border-color:#cf1322; color:#cf1322; background:#fff1f0; }
.stat.mid.is-active { border-color:#d48806; color:#d48806; background:#fffbe6; }
.cell-stack { display:flex; flex-direction:column; gap:2px; line-height:1.3; }
.risk-high { color:#cf1322; }
.risk-mid { color:#d48806; }
.action-cell > * + * { margin-left: 10px; }
.hy-table-wrap { height: calc(100vh - 280px); min-height: 320px; }
</style>
