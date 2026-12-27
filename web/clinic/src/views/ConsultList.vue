<template>
  <div class="page" v-loading="loading">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <div class="filters">
          <el-date-picker
            v-model="reqRange"
            type="daterange"
            range-separator="-"
            start-placeholder="请求起"
            end-placeholder="请求止"
            value-format="yyyy-MM-dd"
            unlink-panels
            size="small"
            class="filter-date-range"
          />
          <el-select v-model="query.invitedDept" clearable placeholder="被邀科室" style="width:130px" size="small">
            <el-option label="营养科" value="营养科" />
          </el-select>
          <el-select v-model="query.status" clearable placeholder="会诊状态" style="width:120px" size="small">
            <el-option label="待会诊" value="pending" />
            <el-option label="已会诊" value="done" />
            <el-option label="已作废" value="void" />
          </el-select>
          <el-input v-model="query.bed" clearable placeholder="床号" style="width:100px" size="small" />
          <el-input v-model="query.tag" clearable placeholder="院方标识" style="width:120px" size="small" />
          <el-input v-model="query.name" clearable placeholder="患者姓名" style="width:120px" size="small" />
          <el-select v-model="query.reqDept" clearable placeholder="请求会诊科室" style="width:140px" size="small">
            <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
          </el-select>
          <el-checkbox v-model="query.onlyStar">仅关注</el-checkbox>
          <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
        </div>
      </div>
    </section>

    <section class="hy-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">会诊患者列表</h3>
        <div class="panel-toolbar">
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': statusTab === 'pending' }" @click="setTab('pending')">
              待会诊 <b>{{ stats.pending || 0 }}</b>
            </button>
            <button type="button" class="stat" :class="{ 'is-active': statusTab === 'done' }" @click="setTab('done')">
              已会诊 <b>{{ stats.done || 0 }}</b>
            </button>
            <button type="button" class="stat" :class="{ 'is-active': statusTab === 'void' }" @click="setTab('void')">
              已作废 <b>{{ stats.void || 0 }}</b>
            </button>
            <button type="button" class="stat" :class="{ 'is-active': statusTab === 'all' }" @click="setTab('all')">
              全部 <b>{{ stats.all || 0 }}</b>
            </button>
          </div>
          <div class="ops">
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="onSync">同步数据</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onBatchPrint">批量打印</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onBatchDisease">批量移入专病</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="$message.info('已导出 Excel（原型）')">导出 Excel</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="$message.info('已导出记录（原型）')">导出记录</button>
          </div>
        </div>
      </div>
      <div class="hy-panel__body">
        <el-table :data="pageRows" border size="small" @selection-change="onSelect">
          <el-table-column type="selection" width="44" />
          <el-table-column label="关注" width="52" align="center">
            <template slot-scope="{ row }">
              <button type="button" class="star-btn" :class="{ 'is-on': row.starred }" @click="onStar(row)">★</button>
            </template>
          </el-table-column>
          <el-table-column prop="hospNo" label="住院号" width="118" />
          <el-table-column label="患者信息" width="168">
            <template slot-scope="{ row }">
              <button type="button" class="link-btn" @click="goDetail(row)">
                {{ row.patientName }} {{ row.sex }} {{ row.ageYears != null ? row.ageYears + '岁' : '' }}
              </button>
            </template>
          </el-table-column>
          <el-table-column prop="assessSummary" label="营养评估" width="180" show-overflow-tooltip />
          <el-table-column prop="deptName" label="科室" width="90" />
          <el-table-column prop="wardName" label="病区" width="100" />
          <el-table-column prop="bedNo" label="床号" width="64" />
          <el-table-column prop="consultType" label="会诊类型" width="100" />
          <el-table-column prop="reqDept" label="请求会诊科室" width="110" />
          <el-table-column prop="reqDoctor" label="请求会诊医生" width="100" />
          <el-table-column label="会诊状态" width="90">
            <template slot-scope="{ row }">
              <span class="consult-status" :class="'is-' + row.status">{{ statusLabel(row.status) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="reqDate" label="请求时间" width="150" />
          <el-table-column label="操作" width="260" fixed="right">
            <template slot-scope="{ row }">
              <div class="action-cell">
                <button
                  v-if="row.status === 'pending'"
                  type="button"
                  class="hy-btn hy-btn--link hy-btn--sm"
                  @click="goRegister(row)"
                >会诊登记</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goIntervene(row)">营养干预</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goDetail(row)">查看</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onDisease(row)">移入专病</button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span>共 {{ list.length }} 条</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= maxPage" @click="page++">下一页</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { listConsultTasksApi, moveConsultToDiseaseApi, syncConsultApi, toggleConsultStarApi } from '@/api'

export default {
  name: 'ConsultList',
  data() {
    return {
      loading: false,
      statusTab: 'pending',
      query: {
        reqFrom: '',
        reqTo: '',
        invitedDept: '',
        status: 'pending',
        bed: '',
        tag: '',
        name: '',
        reqDept: '',
        onlyStar: false
      },
      applied: null,
      list: [],
      selected: [],
      stats: {},
      page: 1,
      pageSize: 15,
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科']
    }
  },
  computed: {
    reqRange: {
      get() {
        if (this.query.reqFrom || this.query.reqTo) {
          return [this.query.reqFrom || '', this.query.reqTo || '']
        }
        return null
      },
      set(v) {
        this.query.reqFrom = (v && v[0]) || ''
        this.query.reqTo = (v && v[1]) || ''
      }
    },
    maxPage() {
      return Math.max(1, Math.ceil(this.list.length / this.pageSize))
    },
    pageRows() {
      const start = (this.page - 1) * this.pageSize
      return this.list.slice(start, start + this.pageSize)
    }
  },
  created() {
    this.applied = { ...this.query }
    this.load()
  },
  methods: {
    statusLabel(s) {
      if (s === 'done') return '已会诊'
      if (s === 'void') return '已作废'
      return '待会诊'
    },
    setTab(tab) {
      this.statusTab = tab
      this.query.status = tab === 'all' ? '' : tab
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    search() {
      this.applied = { ...this.query }
      this.statusTab = this.query.status || 'all'
      this.page = 1
      this.load()
    },
    reset() {
      this.query = {
        reqFrom: '',
        reqTo: '',
        invitedDept: '',
        status: 'pending',
        bed: '',
        tag: '',
        name: '',
        reqDept: '',
        onlyStar: false
      }
      this.statusTab = 'pending'
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    async load() {
      this.loading = true
      try {
        const a = this.applied || this.query
        const res = await listConsultTasksApi({
          status: a.status || this.statusTab || 'pending',
          reqFrom: a.reqFrom || undefined,
          reqTo: a.reqTo || undefined,
          invitedDept: a.invitedDept || undefined,
          bed: a.bed || undefined,
          tag: a.tag || undefined,
          name: a.name || undefined,
          reqDept: a.reqDept || undefined,
          onlyStar: a.onlyStar || undefined
        })
        this.list = (res.data && res.data.list) || []
        this.stats = (res.data && res.data.stats) || {}
      } finally {
        this.loading = false
      }
    },
    async onStar(row) {
      const res = await toggleConsultStarApi(row.id)
      row.starred = res.data.starred
      // 对齐原型 consult-list.js
      this.$message.success(row.starred ? '成功关注' : '取消关注')
    },
    async onSync() {
      await syncConsultApi()
      this.$message.success('已同步院方会诊单（原型）')
      this.load()
    },
    onSelect(rows) {
      this.selected = rows || []
    },
    onBatchPrint() {
      const n = this.selected.length
      if (!n) {
        this.$message.warning('请先勾选会诊任务')
        return
      }
      this.$message.info('已调用批量打印 ' + n + ' 条（原型）')
    },
    async onBatchDisease() {
      const rows = this.selected || []
      if (!rows.length) {
        this.$message.warning('请先勾选会诊患者')
        return
      }
      const res = await moveConsultToDiseaseApi(rows.map((r) => r.id))
      this.$message.success((res.data && res.data.message) || '已移入专病')
      this.load()
    },
    async onDisease(row) {
      const res = await moveConsultToDiseaseApi([row.id])
      this.$message.success((res.data && res.data.message) || '已移入专病')
      this.load()
    },
    goRegister(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'consult', action: 'new', consultId: row.id, taskId: row.id }
      })
    },
    goIntervene(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'treat' }
      })
    },
    goDetail(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.encounterId },
        query: { tab: 'consult', taskId: row.id }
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
.filter-date-range { width: 260px; }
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
.ops {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.star-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  color: #c0c4cc;
  font-size: 16px;
  padding: 0;
}
.star-btn.is-on {
  color: #e6a23c;
}
.action-cell > * + * {
  margin-left: 10px;
}
.link-btn {
  border: 0;
  background: transparent;
  color: var(--hy-color-primary);
  cursor: pointer;
  padding: 0;
  font: inherit;
  text-align: left;
}
.consult-status.is-pending { color: #d48806; }
.consult-status.is-done { color: var(--hy-color-primary); }
.consult-status.is-void { color: var(--hy-color-text-secondary); }
</style>
