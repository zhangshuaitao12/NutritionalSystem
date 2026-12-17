<template>
  <div class="page" v-loading="loading">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <div class="filters">
          <el-date-picker
            v-model="execRange"
            type="daterange"
            range-separator="-"
            start-placeholder="执行起"
            end-placeholder="执行止"
            value-format="yyyy-MM-dd"
            unlink-panels
            size="small"
            class="filter-date-range"
          />
          <el-select v-model="query.formType" clearable placeholder="制剂类型" style="width:110px" size="small">
            <el-option label="粉" value="粉" /><el-option label="液" value="液" />
          </el-select>
          <el-select v-model="query.execMeal" clearable placeholder="执行餐次" style="width:110px" size="small">
            <el-option v-for="m in meals" :key="m" :label="m" :value="m" />
          </el-select>
          <el-select v-model="query.deptName" clearable placeholder="科室" style="width:120px" size="small">
            <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
          </el-select>
          <el-select v-model="query.wardName" clearable placeholder="病区" style="width:120px" size="small">
            <el-option v-for="w in wards" :key="w" :label="w" :value="w" />
          </el-select>
          <el-input v-model="query.name" clearable placeholder="姓名" style="width:110px" size="small" />
          <el-input v-model="query.hospNo" clearable placeholder="住院/门诊号" style="width:140px" size="small" />
          <el-input v-model="query.product" clearable placeholder="商品内容" style="width:150px" size="small" />
          <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
        </div>
      </div>
    </section>

    <section class="hy-panel">
      <div class="hy-panel__header prep-list-header">
        <div class="prep-list-header__main">
          <h3 class="hy-panel__title">配制列表</h3>
          <div class="prep-toolbar-actions">
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="onCreateWo">创建配制工单</button>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="onConfirm">配制确定</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('标签')">打印标签</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('配制清单')">打印配制清单</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('领料单')">打印领料单</button>
          </div>
        </div>
        <div class="prep-stats-wrap">
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': !focus }" @click="setFocus('')">全部 <b>{{ focusStats.all || 0 }}</b></button>
            <button type="button" class="stat high" :class="{ 'is-active': focus === 'overdue' }" @click="setFocus('overdue')">超时 <b>{{ focusStats.overdue || 0 }}</b></button>
            <button type="button" class="stat mid" :class="{ 'is-active': focus === 'today' }" @click="setFocus('today')">今日 <b>{{ focusStats.today || 0 }}</b></button>
            <button type="button" class="stat low" :class="{ 'is-active': focus === 'tomorrow' }" @click="setFocus('tomorrow')">明日 <b>{{ focusStats.tomorrow || 0 }}</b></button>
          </div>
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': !status }" @click="setStatus('')">全部 <b>{{ statusStats.total || 0 }}</b></button>
            <button type="button" class="stat high" :class="{ 'is-active': status === 'pending' }" @click="setStatus('pending')">待配制 <b>{{ statusStats.pending || 0 }}</b></button>
            <button type="button" class="stat mid" :class="{ 'is-active': status === 'preparing' }" @click="setStatus('preparing')">配制中 <b>{{ statusStats.preparing || 0 }}</b></button>
            <button type="button" class="stat low" :class="{ 'is-active': status === 'done' }" @click="setStatus('done')">已配制 <b>{{ statusStats.done || 0 }}</b></button>
            <span class="stat-tip">商品 待配制 {{ statusStats.qtyPending || 0 }} · 配制中 {{ statusStats.qtyPreparing || 0 }} · 已配制 {{ statusStats.qtyDone || 0 }} 件</span>
          </div>
        </div>
      </div>
      <div class="hy-panel__body">
        <el-table :data="pageRows" border size="small" :row-class-name="rowClass" @selection-change="onSelect">
          <el-table-column type="selection" width="44" />
          <el-table-column label="重点" width="64">
            <template slot-scope="{ row }">
              <span v-if="row.focus === 'overdue'" class="focus-tag is-overdue">超时</span>
              <span v-else-if="row.focus === 'today'" class="focus-tag is-today">今日</span>
              <span v-else-if="row.focus === 'tomorrow'" class="focus-tag is-tomorrow">明日</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="campus" label="院区" width="72" />
          <el-table-column prop="execDate" label="执行日期" width="100" />
          <el-table-column prop="execMeal" label="执行餐次" width="80" />
          <el-table-column prop="productName" label="商品内容" min-width="180" show-overflow-tooltip />
          <el-table-column prop="formType" label="制剂" width="56" />
          <el-table-column prop="volumeText" label="液量" width="72" />
          <el-table-column prop="hospNo" label="住院/门诊号" width="120" />
          <el-table-column label="患者信息" width="150">
            <template slot-scope="{ row }">
              <button type="button" class="link-btn" @click="goDetail(row)">
                {{ row.patientName }} {{ row.sex }} {{ row.ageYears }}岁
              </button>
            </template>
          </el-table-column>
          <el-table-column prop="deptName" label="科室" width="90" />
          <el-table-column prop="wardName" label="病区" width="100" />
          <el-table-column prop="bedNo" label="床号" width="72" />
          <el-table-column label="数量" width="120">
            <template slot-scope="{ row }">
              <span :class="'prep-status is-' + row.status">{{ statusLabel(row.status) }}</span>
              {{ row.qty }}{{ row.unit }}
            </template>
          </el-table-column>
        </el-table>
        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span>共 {{ list.length }} 条 · 已选 {{ selected.length }}</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= maxPage" @click="page++">下一页</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { confirmPrepareOrdersApi, createPrepareWorkOrderApi, listPrepareOrdersApi } from '@/api'
import { openPrintTable } from '@/utils/printPreview'

function todayStr(offset) {
  const d = new Date()
  if (offset) d.setDate(d.getDate() + offset)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export default {
  name: 'PrepareList',
  data() {
    return {
      loading: false,
      query: { execFrom: todayStr(-3), execTo: todayStr(1), formType: '', execMeal: '', deptName: '', wardName: '', name: '', hospNo: '', product: '' },
      applied: null,
      focus: '',
      status: '',
      list: [],
      focusStats: {},
      statusStats: {},
      selected: [],
      page: 1,
      pageSize: 15,
      meals: ['早餐', '午餐', '晚餐', '加餐'],
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科'],
      wards: ['内分泌一区', '外科二区', '重症监护', '产科一区', '老年病区']
    }
  },
  computed: {
    execRange: {
      get() {
        if (this.query.execFrom || this.query.execTo) {
          return [this.query.execFrom || '', this.query.execTo || '']
        }
        return null
      },
      set(v) {
        this.query.execFrom = (v && v[0]) || ''
        this.query.execTo = (v && v[1]) || ''
      }
    },
    maxPage() { return Math.max(1, Math.ceil(this.list.length / this.pageSize)) },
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
      if (s === 'preparing') return '配制中'
      if (s === 'done') return '已配制'
      return '待配制'
    },
    onSelect(rows) { this.selected = rows || [] },
    rowClass({ row }) {
      return row.focus === 'overdue' ? 'is-overdue' : ''
    },
    goDetail(row) {
      if (!row.encounterId) return
      this.$router.push({ name: 'patient-detail', params: { id: row.encounterId } })
    },
    setFocus(v) { this.focus = v; this.page = 1; this.load() },
    setStatus(v) { this.status = v; this.page = 1; this.load() },
    search() { this.applied = { ...this.query }; this.page = 1; this.load() },
    reset() {
      this.query = { execFrom: todayStr(-3), execTo: todayStr(1), formType: '', execMeal: '', deptName: '', wardName: '', name: '', hospNo: '', product: '' }
      this.focus = ''
      this.status = ''
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    async load() {
      this.loading = true
      try {
        const a = this.applied || this.query
        const res = await listPrepareOrdersApi({
          ...a,
          focus: this.focus || undefined,
          status: this.status || undefined
        })
        this.list = (res.data && res.data.list) || []
        this.focusStats = (res.data && res.data.focusStats) || {}
        this.statusStats = (res.data && res.data.statusStats) || {}
        this.selected = []
      } finally {
        this.loading = false
      }
    },
    requireSelection(msg) {
      if (!this.selected.length) {
        this.$message.warning(msg || '请先勾选订单')
        return null
      }
      return this.selected
    },
    async onCreateWo() {
      const list = this.requireSelection('请先勾选待创建工单的订单')
      if (!list) return
      if (list.some((r) => r.status === 'done')) {
        this.$message.warning('已配制订单不可创建工单')
        return
      }
      const res = await createPrepareWorkOrderApi(list.map((r) => r.id))
      this.$message.success('已创建配制工单，请到「配制工单」执行')
      await this.load()
      if (res.data && res.data.id) {
        this.$router.push({ name: 'prepare-orders', query: { open: res.data.id } })
      }
    },
    onConfirm() {
      const list = this.requireSelection('请先勾选待确认的订单')
      if (!list) return
      if (list.some((r) => r.workOrderId)) {
        this.$message.warning('已挂配制工单的订单请到「配制工单」执行确定')
        return
      }
      const actionable = list.filter((r) => r.status === 'pending' || r.status === 'preparing')
      if (!actionable.length) {
        this.$message.warning('所选订单均已配制')
        return
      }
      this.$confirm(`确认将已选 ${actionable.length} 条订单推进配制状态？`, '配制确定', { type: 'warning' })
        .then(async () => {
          await confirmPrepareOrdersApi(actionable.map((r) => r.id))
          this.$message.success('已更新配制状态')
          this.load()
        })
        .catch(() => {})
    },
    onPrint(name) {
      const list = this.requireSelection('请先勾选订单')
      if (!list) return
      const ok = openPrintTable('配制' + name, [
        { key: 'hospNo', label: '住院号' },
        { key: 'patientName', label: '患者' },
        { key: 'bedNo', label: '床号' },
        { key: 'deptName', label: '科室' },
        { key: 'productName', label: '商品' },
        { key: 'qty', label: '数量' },
        { key: 'execMeal', label: '餐次' },
        { key: 'execDate', label: '执行日' },
        { key: 'statusLabel', label: '状态' }
      ], list.map((r) => ({
        hospNo: r.hospNo,
        patientName: r.patientName,
        bedNo: r.bedNo,
        deptName: r.deptName,
        productName: r.productName || r.product || '-',
        qty: (r.qty != null ? r.qty : '') + (r.unit || ''),
        execMeal: r.execMeal,
        execDate: r.execDate,
        statusLabel: r.statusLabel || r.status
      })), name + ' · 共 ' + list.length + ' 条')
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    }
  }
}
</script>

<style scoped>
.filters { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.filter-date-range { width: 260px; }
.prep-list-header { flex-direction:column; align-items:stretch; gap:10px; }
.prep-list-header__main { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.prep-toolbar-actions { display:flex; gap:8px; flex-wrap:wrap; margin-left:auto; }
.prep-stats-wrap { display:flex; flex-direction:column; gap:8px; }
.stats { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.stat {
  border:1px solid var(--hy-color-border); background:var(--hy-color-surface);
  border-radius:4px; height:28px; padding:0 10px; cursor:pointer; font-size:12px;
  color:var(--hy-color-text-secondary);
}
.stat.is-active { border-color:var(--hy-color-primary); color:var(--hy-color-primary); background:var(--hy-color-primary-soft); font-weight:600; }
.stat-tip { font-size:12px; color:var(--hy-color-text-secondary); margin-left:4px; }
.focus-tag { font-size:12px; font-weight:600; }
.focus-tag.is-overdue { color:#d4380d; }
.focus-tag.is-today { color:var(--hy-color-primary); }
.focus-tag.is-tomorrow { color:#2f7db8; }
.prep-status { margin-right:4px; font-size:12px; }
.prep-status.is-pending { color:#d48806; }
.prep-status.is-preparing { color:#2f7db8; }
.prep-status.is-done { color:var(--hy-color-primary); }
.link-btn {
  border: 0;
  background: transparent;
  color: var(--hy-color-primary);
  cursor: pointer;
  padding: 0;
  font: inherit;
}
>>> .el-table .el-table__row.is-overdue > td {
  background: #fff2e8;
}
</style>
