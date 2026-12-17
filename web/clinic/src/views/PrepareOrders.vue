<template>
  <div class="page" v-loading="loading">
    <template v-if="!execId">
      <section class="hy-panel">
        <div class="hy-panel__body is-padded">
          <div class="filters">
            <el-date-picker
              v-model="createdRange"
              type="daterange"
              range-separator="-"
              start-placeholder="创建起"
              end-placeholder="创建止"
              value-format="yyyy-MM-dd"
              unlink-panels
              size="small"
              class="filter-date-range"
            />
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
            <el-input v-model="query.woNo" clearable placeholder="工单号" style="width:160px" size="small" />
            <el-input v-model="query.creator" clearable placeholder="创建人" style="width:120px" size="small" />
            <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
            <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
          </div>
        </div>
      </section>

      <section class="hy-panel">
        <div class="hy-panel__header">
          <h3 class="hy-panel__title">配制工单</h3>
          <div class="panel-toolbar">
            <div class="stats">
              <button type="button" class="stat" :class="{ 'is-active': !status }" @click="setStatus('')">全部 <b>{{ stats.total || 0 }}</b></button>
              <button type="button" class="stat mid" :class="{ 'is-active': status === 'preparing' }" @click="setStatus('preparing')">配制中 <b>{{ stats.preparing || 0 }}</b></button>
              <button type="button" class="stat low" :class="{ 'is-active': status === 'done' }" @click="setStatus('done')">已配制 <b>{{ stats.done || 0 }}</b></button>
            </div>
            <div class="ops">
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('标签')">打印标签</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('配制清单')">打印配制清单</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint('领料单')">打印领料单</button>
            </div>
          </div>
        </div>
        <div class="hy-panel__body">
          <el-table :data="pageRows" border size="small" style="width:100%" @selection-change="onSelect">
            <el-table-column type="selection" width="44" />
            <el-table-column label="工单号" min-width="150">
              <template slot-scope="{ row }">
                <button type="button" class="link-btn" @click="openExec(row.id)">{{ row.woNo }}</button>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" min-width="160" />
            <el-table-column prop="creatorName" label="创建人" width="88" />
            <el-table-column label="执行日期" min-width="180">
              <template slot-scope="{ row }">
                {{ row.execDateFrom }}{{ row.execDateTo && row.execDateTo !== row.execDateFrom ? ' ~ ' + row.execDateTo : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="orderCount" label="订单数" width="80" />
            <el-table-column prop="qtyTotal" label="商品合计" width="100" />
            <el-table-column label="异常" width="72">
              <template slot-scope="{ row }">
                <span v-if="row.hasException" :title="row.exceptionNote || '有异常'">有</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="88">
              <template slot-scope="{ row }">
                <span :class="'wo-status is-' + row.status">{{ row.status === 'done' ? '已配制' : '配制中' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center">
              <template slot-scope="{ row }">
                <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openExec(row.id)">
                  {{ row.status === 'preparing' ? '执行' : '查看' }}
                </button>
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
    </template>

    <template v-else>
      <section class="hy-panel" v-loading="execLoading">
        <div class="hy-panel__header">
          <div class="exec-hd">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="backList">返回</button>
            <h3 class="hy-panel__title">配制工单执行 · {{ detail.woNo }}</h3>
            <span class="exec-meta">{{ detail.status === 'done' ? '已配制' : '配制中' }} · {{ detail.creatorName }} · 订单 {{ detail.orderCount }} · 商品 {{ detail.qtyTotal }}</span>
          </div>
          <div class="ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrintExec('标签')">打印标签</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrintExec('配制清单')">打印配制清单</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrintExec('领料单')">打印领料单</button>
            <button
              v-if="detail.status === 'preparing'"
              type="button"
              class="hy-btn hy-btn--primary hy-btn--sm"
              @click="onConfirmExec"
            >执行确定</button>
          </div>
        </div>
        <div class="hy-panel__body is-padded">
          <div v-for="g in groupedItems" :key="g.key" class="merge-group">
            <div class="merge-group__hd">{{ g.label }} · 合计 {{ g.qty }}</div>
            <el-table :data="g.items" border size="small" :row-class-name="lineRowClass">
              <el-table-column prop="patientName" label="患者" width="100" />
              <el-table-column label="信息" min-width="160">
                <template slot-scope="{ row }">{{ row.sex }} {{ row.ageYears }}岁 · {{ row.hospNo }} · {{ row.bedNo }}</template>
              </el-table-column>
              <el-table-column prop="execMeal" label="餐次" width="72" />
              <el-table-column prop="deptName" label="科室" width="90" />
              <el-table-column prop="wardName" label="病区" width="100" />
              <el-table-column label="数量" width="80">
                <template slot-scope="{ row }">{{ row.qty }}{{ row.unit }}</template>
              </el-table-column>
              <el-table-column label="行状态" width="100">
                <template slot-scope="{ row }">
                  <span v-if="row.lineStatus === 'exception'" class="is-ex">异常 · {{ row.exceptionNote }}</span>
                  <span v-else>正常</span>
                </template>
              </el-table-column>
              <el-table-column v-if="detail.status === 'preparing'" label="操作" width="100">
                <template slot-scope="{ row }">
                  <button
                    v-if="row.lineStatus !== 'exception'"
                    type="button"
                    class="hy-btn hy-btn--ghost hy-btn--sm"
                    @click="onException(row)"
                  >异常</button>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-if="!groupedItems.length" class="empty">暂无明细</div>
        </div>
      </section>
    </template>

    <el-dialog title="异常登记" :visible.sync="excVisible" width="480px" append-to-body @close="excRow = null">
      <div class="exc-field">
        <label>异常备注</label>
        <el-input v-model="excNote" type="textarea" :rows="4" placeholder="请填写异常原因" />
      </div>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="excVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="submitException">确定</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  confirmPrepareWorkOrderApi,
  getPrepareWorkOrderApi,
  listPrepareWorkOrdersApi,
  markPrepareExceptionApi
} from '@/api'
import { openPrintPreview, openPrintTable } from '@/utils/printPreview'

function todayStr(offset) {
  const d = new Date()
  if (offset) d.setDate(d.getDate() + offset)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export default {
  name: 'PrepareOrders',
  data() {
    return {
      loading: false,
      execLoading: false,
      query: { createdFrom: todayStr(-2), createdTo: todayStr(0), execFrom: '', execTo: '', woNo: '', creator: '' },
      applied: null,
      status: '',
      list: [],
      selected: [],
      stats: {},
      page: 1,
      pageSize: 15,
      execId: '',
      detail: { items: [] },
      excVisible: false,
      excNote: '',
      excRow: null
    }
  },
  computed: {
    createdRange: {
      get() {
        if (this.query.createdFrom || this.query.createdTo) {
          return [this.query.createdFrom || '', this.query.createdTo || '']
        }
        return null
      },
      set(v) {
        this.query.createdFrom = (v && v[0]) || ''
        this.query.createdTo = (v && v[1]) || ''
      }
    },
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
    },
    groupedItems() {
      const map = {}
      const groups = []
      ;(this.detail.items || []).forEach((it) => {
        const key = it.productKey || it.productName
        if (!map[key]) {
          map[key] = { key, label: it.productLabel || it.productName, qty: 0, items: [] }
          groups.push(map[key])
        }
        map[key].items.push(it)
        map[key].qty += it.qty || 0
      })
      return groups
    }
  },
  created() {
    this.applied = { ...this.query }
    this.load()
    if (this.$route.query.open) {
      this.openExec(this.$route.query.open)
    }
  },
  methods: {
    setStatus(v) { this.status = v; this.page = 1; this.load() },
    search() { this.applied = { ...this.query }; this.page = 1; this.load() },
    reset() {
      this.query = { createdFrom: todayStr(-2), createdTo: todayStr(0), execFrom: '', execTo: '', woNo: '', creator: '' }
      this.status = ''
      this.applied = { ...this.query }
      this.page = 1
      this.load()
    },
    onSelect(rows) { this.selected = rows || [] },
    lineRowClass({ row }) {
      return row.lineStatus === 'exception' ? 'is-exception' : ''
    },
    onPrint(name) {
      if (!this.selected.length) {
        this.$message.warning('请先勾选工单')
        return
      }
      const ok = openPrintTable('配制工单 · ' + name, [
        { key: 'woNo', label: '工单号' },
        { key: 'createdAt', label: '创建时间' },
        { key: 'creatorName', label: '创建人' },
        { key: 'execRange', label: '执行日期' },
        { key: 'orderCount', label: '订单数' },
        { key: 'qtyTotal', label: '商品数' },
        { key: 'statusLabel', label: '状态' }
      ], this.selected.map((r) => ({
        woNo: r.woNo,
        createdAt: r.createdAt,
        creatorName: r.creatorName,
        execRange: (r.execDateFrom || '') + (r.execDateTo && r.execDateTo !== r.execDateFrom ? ' ~ ' + r.execDateTo : ''),
        orderCount: r.orderCount,
        qtyTotal: r.qtyTotal,
        statusLabel: r.status === 'done' ? '已配制' : '配制中'
      })))
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    onPrintExec(name) {
      const items = this.detail.items || []
      if (!items.length) {
        this.$message.warning('当前工单无明细')
        return
      }
      const ok = openPrintPreview({
        title: '配制工单' + name + ' · ' + (this.detail.woNo || ''),
        subtitle: (this.detail.creatorName || '') + ' · 订单 ' + (this.detail.orderCount || 0) + ' · 商品 ' + (this.detail.qtyTotal || 0),
        sections: this.groupedItems.map((g) => ({
          title: g.label + ' · 合计 ' + g.qty,
          table: {
            columns: [
              { key: 'patientName', label: '患者' },
              { key: 'info', label: '信息' },
              { key: 'execMeal', label: '餐次' },
              { key: 'deptName', label: '科室' },
              { key: 'qty', label: '数量' },
              { key: 'lineStatus', label: '行状态' }
            ],
            rows: g.items.map((it) => ({
              patientName: it.patientName,
              info: (it.sex || '') + ' ' + (it.ageYears != null ? it.ageYears + '岁' : '') + ' · ' + (it.hospNo || '') + ' · ' + (it.bedNo || ''),
              execMeal: it.execMeal,
              deptName: it.deptName,
              qty: (it.qty || '') + (it.unit || ''),
              lineStatus: it.lineStatus === 'exception' ? ('异常 · ' + (it.exceptionNote || '')) : '正常'
            }))
          }
        }))
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async load() {
      this.loading = true
      try {
        const a = this.applied || this.query
        const res = await listPrepareWorkOrdersApi({
          ...a,
          status: this.status || undefined
        })
        this.list = (res.data && res.data.list) || []
        this.stats = (res.data && res.data.stats) || {}
        this.selected = []
      } finally {
        this.loading = false
      }
    },
    async openExec(id) {
      this.execId = id
      this.execLoading = true
      try {
        const res = await getPrepareWorkOrderApi(id)
        this.detail = res.data || { items: [] }
      } finally {
        this.execLoading = false
      }
    },
    backList() {
      if (this.excVisible && this.excNote && this.excNote.trim()) {
        this.$confirm('异常备注尚未提交，确认离开？', '提示', { type: 'warning' })
          .then(() => this.doBackList())
          .catch(() => {})
        return
      }
      this.doBackList()
    },
    doBackList() {
      this.excVisible = false
      this.excRow = null
      this.excNote = ''
      this.execId = ''
      this.detail = { items: [] }
      if (this.$route.query.open) {
        this.$router.replace({ name: 'prepare-orders' }).catch(() => {})
      }
      this.load()
    },
    onConfirmExec() {
      this.$confirm('确认执行确定？正常明细将标记为已配制。', '执行确定', { type: 'warning' })
        .then(async () => {
          const res = await confirmPrepareWorkOrderApi(this.execId)
          this.detail = res.data
          this.$message.success('工单已完成配制')
        })
        .catch(() => {})
    },
    onException(row) {
      this.excRow = row
      this.excNote = '配制异常'
      this.excVisible = true
    },
    async submitException() {
      if (!this.excRow) return
      if (!this.excNote || !this.excNote.trim()) {
        this.$message.warning('请填写异常备注')
        return
      }
      const res = await markPrepareExceptionApi(this.excRow.id, this.excNote.trim())
      this.detail = res.data
      this.excVisible = false
      this.excRow = null
      this.excNote = ''
      this.$message.success('已登记异常')
    }
  }
}
</script>

<style scoped>
.filters { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.filter-date-range { width: 260px; }
.panel-toolbar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.stats { display:flex; gap:6px; }
.stat {
  border:1px solid var(--hy-color-border); background:var(--hy-color-surface);
  border-radius:4px; height:28px; padding:0 10px; cursor:pointer; font-size:12px;
  color:var(--hy-color-text-secondary);
}
.stat.is-active { border-color:var(--hy-color-primary); color:var(--hy-color-primary); background:var(--hy-color-primary-soft); font-weight:600; }
.ops { display:flex; gap:8px; margin-left:auto; flex-wrap:wrap; }
.wo-status.is-preparing { color:#2f7db8; }
.wo-status.is-done { color:var(--hy-color-primary); }
.link-btn {
  border: 0;
  background: transparent;
  color: var(--hy-color-primary);
  cursor: pointer;
  padding: 0;
  font: inherit;
}
.exc-field label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  color: var(--hy-color-text-secondary);
}
>>> .el-table .el-table__row.is-exception > td {
  background: #fff2e8;
}
.is-ex { color: #d4380d; }
.exec-hd { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.exec-meta { font-size:12px; color:var(--hy-color-text-secondary); }
.merge-group { margin-bottom:16px; }
.merge-group__hd {
  font-size:13px; font-weight:600; margin-bottom:8px;
  padding:8px 10px; background:var(--hy-color-fill); border-radius:4px;
}
.is-ex { color:#d4380d; font-size:12px; }
.empty { padding:24px; text-align:center; color:var(--hy-color-text-secondary); }
</style>
