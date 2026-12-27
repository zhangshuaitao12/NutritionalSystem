<template>
  <div class="page" v-loading="loading">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <div class="filters">
          <el-input v-model="query.hospNo" clearable placeholder="住院号" style="width:140px" size="small" />
          <el-input v-model="query.name" clearable placeholder="姓名" style="width:120px" size="small" />
          <el-select v-model="query.deptName" clearable placeholder="科室" style="width:140px" size="small">
            <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
          </el-select>
          <el-input v-model="query.tag" clearable placeholder="院方标识" style="width:140px" size="small" />
          <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
        </div>
      </div>
    </section>

    <section class="hy-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">查房任务列表</h3>
        <div class="panel-toolbar">
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': range === 'today' }" @click="setRange('today')">
              今日 <b>{{ stats.today || 0 }}</b>
            </button>
            <button type="button" class="stat" :class="{ 'is-active': range === 'history' }" @click="setRange('history')">
              历史 <b>{{ stats.history || 0 }}</b>
            </button>
            <button type="button" class="stat high" :class="{ 'is-active': range === 'overdue' }" @click="setRange('overdue')">
              逾期 <b>{{ stats.overdue || 0 }}</b>
            </button>
          </div>
          <div class="ops">
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreate">新增查房任务</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint">打印查房任务清单</button>
          </div>
        </div>
      </div>
      <div class="hy-panel__body">
        <el-table :data="pageRows" border size="small" class="round-table" :row-class-name="rowClass" @selection-change="onSelect">
          <el-table-column type="selection" width="44" />
          <el-table-column prop="taskDate" label="任务日期" width="110" />
          <el-table-column prop="hospNo" label="住院号" width="120" />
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
          <el-table-column prop="recentRx" label="最近处方" min-width="140" show-overflow-tooltip />
          <el-table-column prop="lastRoundSummary" label="上次查房记录" min-width="160" show-overflow-tooltip />
          <el-table-column prop="source" label="任务来源" width="100" />
          <el-table-column label="查房状态" width="120">
            <template slot-scope="{ row }">
              <span class="round-status" :class="statusClass(row)">{{ statusText(row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240" fixed="right">
            <template slot-scope="{ row }">
              <div class="action-cell">
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goIntervene(row)">营养干预</button>
                <button
                  v-if="canAct(row)"
                  type="button"
                  class="hy-btn hy-btn--link hy-btn--sm"
                  @click="goRegister(row)"
                >查房登记</button>
                <button
                  v-if="!canAct(row)"
                  type="button"
                  class="hy-btn hy-btn--link hy-btn--sm"
                  @click="goDetail(row)"
                >详情</button>
                <button
                  v-if="canAct(row)"
                  type="button"
                  class="hy-btn hy-btn--link hy-btn--sm"
                  @click="onCancel(row)"
                >取消</button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="range === 'today' && !filtered.length && (stats.overdue || 0) > 0" class="round-empty-hint">
          今日暂无计划任务；仍有 <b>{{ stats.overdue }}</b> 条逾期未处理，
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="setRange('overdue')">查看逾期</button>
        </div>
        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span>共 {{ filtered.length }} 条</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= maxPage" @click="page++">下一页</button>
        </div>
      </div>
    </section>

    <el-dialog title="新增查房任务" :visible.sync="createVisible" width="480px" append-to-body>
      <el-form label-position="top" size="small">
        <el-form-item label="选择在院患者" required>
          <el-select v-model="createForm.encounterId" filterable placeholder="姓名 / 住院号" style="width:100%">
            <el-option
              v-for="p in inpatients"
              :key="p.id"
              :label="p.patientName + ' · ' + p.hospNo + ' · ' + (p.bedNo || '')"
              :value="p.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务日期">
          <el-date-picker v-model="createForm.taskDate" type="date" value-format="yyyy-MM-dd" style="width:100%" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="createVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" :disabled="creating" @click="submitCreate">确定</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { cancelRoundTaskApi, createRoundTaskApi, listInpatientsApi, listRoundTasksApi } from '@/api'
import { openPrintTable } from '@/utils/printPreview'

export default {
  name: 'RoundsTasks',
  data() {
    return {
      loading: false,
      range: 'today',
      query: { hospNo: '', name: '', deptName: '', tag: '' },
      applied: { hospNo: '', name: '', deptName: '', tag: '' },
      list: [],
      selected: [],
      stats: {},
      page: 1,
      pageSize: 15,
      createVisible: false,
      creating: false,
      createForm: { encounterId: '', taskDate: '' },
      inpatients: [],
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科']
    }
  },
  computed: {
    filtered() {
      return this.list
    },
    maxPage() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    pageRows() {
      const start = (this.page - 1) * this.pageSize
      return this.filtered.slice(start, start + this.pageSize)
    }
  },
  created() {
    const q = this.$route.query.range
    if (q === 'overdue' || q === 'history' || q === 'today') {
      this.range = q
    }
    this.load()
  },
  methods: {
    statusText(row) {
      if (row.status === 'done') return '已查房'
      if (row.status === 'cancelled') return '已取消'
      if (row.status === 'overdue' || row.overdue) return '逾期未处理'
      return '待查房'
    },
    statusClass(row) {
      if (row.status === 'done') return 'is-done'
      if (row.status === 'cancelled') return 'is-cancelled'
      if (row.status === 'overdue' || row.overdue) return 'is-overdue is-abnormal'
      return 'is-pending'
    },
    canAct(row) {
      return row.status === 'pending' || row.status === 'overdue'
    },
    rowClass({ row }) {
      return row.status === 'overdue' || row.overdue ? 'is-abnormal' : ''
    },
    setRange(r) {
      this.range = r
      this.page = 1
      this.load()
    },
    search() {
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    reset() {
      this.query = { hospNo: '', name: '', deptName: '', tag: '' }
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    async load() {
      this.loading = true
      try {
        const res = await listRoundTasksApi({
          range: this.range,
          hospNo: this.applied.hospNo || undefined,
          name: this.applied.name || undefined,
          deptName: this.applied.deptName || undefined,
          tag: this.applied.tag || undefined
        })
        this.list = (res.data && res.data.list) || []
        this.stats = (res.data && res.data.stats) || {}
      } finally {
        this.loading = false
      }
    },
    onSelect(rows) {
      this.selected = rows || []
    },
    onPrint() {
      const list = this.selected.length ? this.selected : this.filtered
      if (!list.length) {
        this.$message.warning('暂无可打印的查房任务')
        return
      }
      const ok = openPrintTable('查房任务清单', [
        { key: 'taskDate', label: '任务日期' },
        { key: 'hospNo', label: '住院号' },
        { key: 'patient', label: '患者' },
        { key: 'deptName', label: '科室' },
        { key: 'bedNo', label: '床号' },
        { key: 'recentRx', label: '最近处方' },
        { key: 'lastRoundSummary', label: '上次查房' },
        { key: 'source', label: '来源' },
        { key: 'statusText', label: '状态' }
      ], list.map((r) => ({
        taskDate: r.taskDate,
        hospNo: r.hospNo,
        patient: (r.patientName || '') + ' ' + (r.sex || '') + (r.ageYears != null ? ' ' + r.ageYears + '岁' : ''),
        deptName: r.deptName,
        bedNo: r.bedNo,
        recentRx: r.recentRx,
        lastRoundSummary: r.lastRoundSummary,
        source: r.source,
        statusText: this.statusText(r)
      })))
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    goIntervene(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'treat' }
      })
    },
    goRegister(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'round', action: 'new', taskId: row.id }
      })
    },
    goDetail(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'round', taskId: row.id }
      })
    },
    onCancel(row) {
      this.$confirm('确认取消该查房任务？', '提示', { type: 'warning' })
        .then(async () => {
          await cancelRoundTaskApi(row.id)
          this.$message.success('已取消')
          this.load()
        })
        .catch(() => {})
    },
    async openCreate() {
      const res = await listInpatientsApi({})
      const all = (res.data && res.data.list) || []
      const today = new Date()
      const m = String(today.getMonth() + 1).padStart(2, '0')
      const d = String(today.getDate()).padStart(2, '0')
      const todayStr = `${today.getFullYear()}-${m}-${d}`
      const busy = {}
      this.list.forEach((t) => {
        if (t.taskDate === todayStr && t.status !== 'cancelled' && t.encounterId) {
          busy[t.encounterId] = true
        }
      })
      // 若当前不在「今日」范围，再拉一次今日任务做排除
      if (this.range !== 'today') {
        try {
          const todayRes = await listRoundTasksApi({ range: 'today' })
          ;((todayRes.data && todayRes.data.list) || []).forEach((t) => {
            if (t.status !== 'cancelled' && t.encounterId) busy[t.encounterId] = true
          })
        } catch (e) { /* ignore */ }
      }
      this.inpatients = all.filter((p) => !busy[p.id])
      this.createForm = { encounterId: '', taskDate: todayStr }
      this.createVisible = true
    },
    async submitCreate() {
      if (!this.createForm.encounterId) {
        this.$message.warning('请选择患者')
        return
      }
      this.creating = true
      try {
        await createRoundTaskApi({
          encounterId: this.createForm.encounterId,
          taskDate: this.createForm.taskDate,
          source: '手动新增'
        })
        this.$message.success('已新增查房任务')
        this.createVisible = false
        this.range = 'today'
        await this.load()
      } finally {
        this.creating = false
      }
    }
  }
}
</script>

<style scoped>
.action-cell > * + * {
  margin-left: 10px;
}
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
  flex-wrap: wrap;
}
.stats {
  display: flex;
  gap: 6px;
}
.stat {
  border: 1px solid var(--hy-color-border);
  background: var(--hy-color-surface);
  border-radius: 4px;
  height: 28px;
  padding: 0 10px;
  cursor: pointer;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}
.stat.is-active {
  border-color: var(--hy-color-primary);
  color: var(--hy-color-primary);
  background: var(--hy-color-primary-soft);
  font-weight: 600;
}
.stat.high.is-active {
  border-color: var(--hy-color-danger, #d4380d);
  color: var(--hy-color-danger, #d4380d);
}
.ops {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.link-btn {
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--hy-color-primary);
  cursor: pointer;
  font: inherit;
  text-align: left;
}
.link-btn:hover {
  text-decoration: underline;
}
.round-empty-hint {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--hy-color-text-secondary);
}
</style>
