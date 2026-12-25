<template>
  <div class="page" v-loading="loading">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <div class="filters">
          <el-select v-model="query.taskType" clearable placeholder="任务类型" style="width:120px" size="small">
            <el-option label="复筛" value="screen" />
            <el-option label="复评" value="assess" />
          </el-select>
          <el-input v-model="query.hospNo" clearable placeholder="住院号" style="width:130px" size="small" />
          <el-input v-model="query.name" clearable placeholder="姓名" style="width:110px" size="small" />
          <el-select v-model="query.deptName" clearable placeholder="科室" style="width:120px" size="small">
            <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
          </el-select>
          <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
        </div>
      </div>
    </section>

    <section class="hy-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">筛评复查</h3>
        <div class="panel-toolbar">
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': range === 'pending' }" @click="setRange('pending')">
              待办 <b>{{ stats.screenPending + stats.assessPending }}</b>
            </button>
            <button type="button" class="stat" :class="{ 'is-active': range === 'today' }" @click="setRange('today')">
              今日到期 <b>{{ todayCount }}</b>
            </button>
            <button type="button" class="stat high" :class="{ 'is-active': range === 'overdue' }" @click="setRange('overdue')">
              已逾期 <b>{{ stats.overdue || 0 }}</b>
            </button>
          </div>
        </div>
      </div>
      <div class="hy-panel__body">
        <el-table :data="pageRows" border size="small" :row-class-name="rowClass">
          <el-table-column prop="hospNo" label="住院号" width="118" />
          <el-table-column label="患者信息" min-width="150">
            <template slot-scope="{ row }">
              <button type="button" class="link-btn" @click="goDetail(row)">
                {{ row.patientName }} {{ row.sex }} {{ row.ageYears != null ? row.ageYears + '岁' : '' }}
              </button>
            </template>
          </el-table-column>
          <el-table-column prop="deptName" label="科室" width="90" />
          <el-table-column prop="wardName" label="病区" width="100" />
          <el-table-column prop="bedNo" label="床号" width="72" />
          <el-table-column prop="taskTypeLabel" label="任务" width="72" />
          <el-table-column label="上次筛查" min-width="180" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span v-if="row.lastScaleName">
                {{ row.lastScaleName }}
                <template v-if="row.lastScore != null"> · {{ formatScore(row.lastScore) }}分</template>
                <template v-if="row.lastResult"> · {{ row.lastResult }}</template>
              </span>
              <span v-else class="hy-muted">—</span>
            </template>
          </el-table-column>
          <el-table-column label="上次筛查日期" width="168">
            <template slot-scope="{ row }">{{ row.lastScreenedAt || '—' }}</template>
          </el-table-column>
          <el-table-column prop="dueDate" label="复查日期" width="110" />
          <el-table-column label="任务状态" width="96">
            <template slot-scope="{ row }">
              <span class="sr-status" :class="{ 'is-overdue': row.overdue }">{{ row.taskStatus }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template slot-scope="{ row }">
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goWork(row)">
                {{ row.taskType === 'assess' ? '营养评估' : '营养筛查' }}
              </button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span>共 {{ filtered.length }} 条</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= maxPage" @click="page++">下一页</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { listScreenReviewTasksApi } from '@/api'

const DEPTS = ['内分泌科', '普外科', '重症医学科', '神经内科', '肾内科']

export default {
  name: 'RescreenTasks',
  data() {
    return {
      loading: false,
      range: 'pending',
      query: { taskType: '', hospNo: '', name: '', deptName: '' },
      applied: { taskType: '', hospNo: '', name: '', deptName: '' },
      rows: [],
      stats: { screenPending: 0, assessPending: 0, overdue: 0 },
      depts: DEPTS,
      page: 1,
      pageSize: 15
    }
  },
  computed: {
    filtered() {
      return this.rows
    },
    pageRows() {
      const start = (this.page - 1) * this.pageSize
      return this.filtered.slice(start, start + this.pageSize)
    },
    maxPage() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    todayCount() {
      const today = new Date().toISOString().slice(0, 10)
      return this.rows.filter((r) => r.dueDate === today).length
    }
  },
  created() {
    const q = this.$route.query || {}
    if (q.taskType === 'screen' || q.taskType === 'assess') {
      this.query.taskType = q.taskType
      this.applied.taskType = q.taskType
    }
    if (q.range === 'overdue' || q.range === 'today') {
      this.range = q.range
    }
    this.load()
  },
  methods: {
    formatScore(s) {
      const n = Number(s)
      return Number.isNaN(n) ? s : String(n)
    },
    async load() {
      this.loading = true
      try {
        const res = await listScreenReviewTasksApi({
          range: this.range,
          taskType: this.applied.taskType || undefined,
          hospNo: this.applied.hospNo || undefined,
          name: this.applied.name || undefined,
          deptName: this.applied.deptName || undefined
        })
        const data = res.data || {}
        this.rows = data.rows || []
        this.stats = data.stats || { screenPending: 0, assessPending: 0, overdue: 0 }
        this.page = 1
      } finally {
        this.loading = false
      }
    },
    setRange(r) {
      this.range = r
      this.load()
    },
    search() {
      this.applied = { ...this.query }
      this.load()
    },
    reset() {
      this.query = { taskType: '', hospNo: '', name: '', deptName: '' }
      this.applied = { ...this.query }
      this.load()
    },
    rowClass({ row }) {
      return row.overdue ? 'row-overdue' : ''
    },
    goDetail(row) {
      this.$router.push({ name: 'patient-detail', params: { id: row.encounterId } })
    },
    goWork(row) {
      const tab = row.taskType === 'assess' ? 'assess' : 'screen'
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab }
      })
    }
  }
}
</script>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.panel-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}
.stats {
  display: flex;
  gap: 8px;
}
.stat {
  border: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-surface);
  border-radius: 4px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
}
.stat.is-active {
  border-color: var(--hy-color-primary);
  color: var(--hy-color-primary);
}
.stat.high.is-active {
  border-color: #cf1322;
  color: #cf1322;
}
.stat b {
  margin-left: 4px;
}
.link-btn {
  border: none;
  background: none;
  color: var(--hy-color-primary);
  cursor: pointer;
  padding: 0;
}
.sr-status.is-overdue {
  color: #cf1322;
  font-weight: 600;
}
.pager {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
}
>>> .row-overdue td {
  background: #fff8f7 !important;
}
</style>