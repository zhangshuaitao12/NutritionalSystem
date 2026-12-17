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
            <el-select v-model="query.treat" clearable placeholder="查询治疗记录" style="width:130px" size="small">
              <el-option label="有肠内医嘱" value="肠内" />
              <el-option label="有肠外医嘱" value="肠外" />
              <el-option label="有膳食医嘱" value="膳食" />
              <el-option label="未开营养医嘱" value="未开" />
            </el-select>
            <el-date-picker
              v-model="admitRange"
              type="daterange"
              range-separator="-"
              start-placeholder="入院起"
              end-placeholder="入院止"
              value-format="yyyy-MM-dd"
              unlink-panels
              size="small"
              class="filter-admit-range"
            />
          </div>
          <div class="filters filters-row filters-row--actions">
            <el-checkbox v-model="query.onlyStar">仅关注</el-checkbox>
            <el-checkbox v-model="query.onlyRound">明日查房</el-checkbox>
            <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
            <button type="button" class="hy-btn hy-btn--ghost" @click="reset">重置</button>
          </div>
        </div>
      </div>
    </section>

    <section class="hy-panel list-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">在院患者列表</h3>
        <div class="panel-toolbar">
          <div class="stats">
            <button type="button" class="stat" :class="{ 'is-active': !query.risk }" @click="filterRisk('')">全部 <b>{{ stats.total }}</b></button>
            <button type="button" class="stat high" :class="{ 'is-active': query.risk === 'high' }" @click="filterRisk('high')">高风险 <b>{{ stats.high }}</b></button>
            <button type="button" class="stat mid" :class="{ 'is-active': query.risk === 'mid' }" @click="filterRisk('mid')">中风险 <b>{{ stats.mid }}</b></button>
            <button type="button" class="stat low" :class="{ 'is-active': query.risk === 'low' }" @click="filterRisk('low')">低风险 <b>{{ stats.low }}</b></button>
            <span class="stat-tip">明日查房计划 <span>{{ stats.round || 0 }}</span> 人</span>
          </div>
          <div class="view-switch" role="group" aria-label="视图切换">
            <button type="button" class="view-switch__btn" :class="{ 'is-active': viewMode === 'list' }" title="列表视图" @click="viewMode = 'list'">☰</button>
            <button type="button" class="view-switch__btn" :class="{ 'is-active': viewMode === 'card' }" title="卡片视图" @click="viewMode = 'card'">▦</button>
          </div>
        </div>
      </div>

      <div class="hy-panel__body list-body" v-loading="loading">
        <div v-show="viewMode === 'list'" class="hy-table-wrap">
          <el-table :data="pageList" size="small" height="100%" style="width:100%" @row-dblclick="openDetail">
            <el-table-column label="关注" width="60" fixed>
              <template slot-scope="{ row }">
                <button
                  type="button"
                  class="star-btn"
                  :class="{ 'is-on': row.starred }"
                  :title="row.starred ? '取消关注' : '关注'"
                  @click.stop="toggleStar(row)"
                >★</button>
              </template>
            </el-table-column>
            <el-table-column prop="hospNo" label="住院号" width="118" fixed show-overflow-tooltip />
            <el-table-column label="患者信息" width="112" fixed>
              <template slot-scope="{ row }">
                <button type="button" class="link-btn cell-stack" @click="openDetail(row)">
                  <strong>{{ row.patientName }}</strong>
                  <span class="hy-muted">{{ row.sex }} · {{ row.ageYears }}岁</span>
                </button>
              </template>
            </el-table-column>
            <el-table-column label="标签" width="120" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ (row.tags || []).join('、') || '-' }}</template>
            </el-table-column>
            <el-table-column label="余额(元)" width="88">
              <template slot-scope="{ row }">
                <span :class="['balance-cell', balanceClass(row.balance)]">{{ formatBalance(row.balance) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="deptName" label="科室" width="90" />
            <el-table-column prop="bedNo" label="床号" width="64" />
            <el-table-column label="营养筛查" width="150" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span :class="'risk-' + row.risk">{{ row.screenSummary || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="consultSummary" label="营养会诊" width="100" show-overflow-tooltip />
            <el-table-column prop="assessSummary" label="营养评估" width="100" show-overflow-tooltip />
            <el-table-column prop="treatSummary" label="营养治疗" width="130" show-overflow-tooltip />
            <el-table-column label="检验异常" width="130" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span :class="{ abnormal: row.labAbnormal && row.labAbnormal !== '-' }">{{ row.labAbnormal || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="roundPlan" label="查房计划" width="90" />
            <el-table-column prop="admitDate" label="入院时间" width="100" />
            <el-table-column label="操作" width="200" fixed="right">
              <template slot-scope="{ row }">
                <div class="action-cell">
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openTimeline(row)">病历总览</button>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="toggleWorkbench(row)">
                    {{ row.inWorkbench ? '移出工作台' : '移入工作台' }}
                  </button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-show="viewMode === 'card'" class="patient-card-grid">
          <div v-if="!pageList.length" class="patient-card-empty">暂无患者数据</div>
          <article v-for="row in pageList" :key="row.id" class="patient-card">
            <header class="patient-card__head">
              <div class="patient-avatar patient-avatar--sm" :class="row.sex === '女' ? 'is-female' : 'is-male'">
                {{ (row.patientName || '?').slice(0, 1) }}
              </div>
              <div class="patient-card__identity">
                <strong>{{ row.patientName }}</strong>
                <div class="patient-card__hosp">{{ row.hospNo }} · {{ row.deptName }} / {{ row.bedNo }}</div>
              </div>
              <span :class="['patient-card__balance', balanceClass(row.balance)]">
                {{ formatBalance(row.balance) }}
                <small>余额</small>
              </span>
            </header>
            <div class="patient-card__tags">
              <span v-for="t in (row.tags || [])" :key="t" class="hy-tag hy-tag--primary">{{ t }}</span>
              <span class="hy-tag" :class="'hy-tag--risk-' + (row.risk || 'low')">{{ riskLabel(row.risk) }}风险</span>
            </div>
            <div class="patient-card__summary">
              <span class="patient-card__chip">{{ row.screenSummary || '-' }}</span>
              <span v-if="row.roundPlan && row.roundPlan !== '-'" class="patient-card__chip">{{ row.roundPlan }}</span>
              <span v-if="row.labAbnormal && row.labAbnormal !== '-'" class="patient-card__chip abnormal">{{ row.labAbnormal }}</span>
            </div>
            <footer class="patient-card__foot">
              <button type="button" class="star-btn" :class="{ 'is-on': row.starred }" @click="toggleStar(row)">★</button>
              <div class="action-cell">
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openTimeline(row)">病历总览</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="toggleWorkbench(row)">
                  {{ row.inWorkbench ? '移出工作台' : '移入工作台' }}
                </button>
              </div>
            </footer>
          </article>
        </div>

        <div class="pager">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page <= 1" @click="page--">上一页</button>
          <span id="pager-text">共 {{ list.length }} 条 · 第 {{ page }} / {{ totalPages }} 页</span>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="page >= totalPages" @click="page++">下一页</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { listInpatientsApi, toggleStarApi, toggleWorkbenchApi } from '@/api'

const emptyQuery = () => ({
  keyword: '',
  hospNo: '',
  deptName: '',
  wardName: '',
  tag: '',
  risk: '',
  treat: '',
  admitFrom: '',
  admitTo: '',
  onlyStar: false,
  onlyRound: false
})

export default {
  name: 'PatientsIn',
  data() {
    return {
      loading: false,
      viewMode: 'list',
      page: 1,
      pageSize: 10,
      list: [],
      stats: { total: 0, high: 0, mid: 0, low: 0, round: 0 },
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科'],
      wards: ['内分泌一区', '外科一区', '外科二区', '重症监护', '产科一区', '肿瘤三区', '内科一区', '老年病区'],
      tags: ['糖尿病', '术后', 'ICU', '孕产妇', '肿瘤', '肾病', '老年'],
      query: Object.assign(emptyQuery(), { keyword: this.$route.query.keyword || '' })
    }
  },
  computed: {
    admitRange: {
      get() {
        if (this.query.admitFrom || this.query.admitTo) {
          return [this.query.admitFrom || '', this.query.admitTo || '']
        }
        return null
      },
      set(v) {
        this.query.admitFrom = (v && v[0]) || ''
        this.query.admitTo = (v && v[1]) || ''
      }
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.list.length / this.pageSize))
    },
    pageList() {
      const start = (this.page - 1) * this.pageSize
      return this.list.slice(start, start + this.pageSize)
    }
  },
  watch: {
    list() {
      if (this.page > this.totalPages) this.page = this.totalPages
    }
  },
  created() {
    if (this.$route.query.keyword) this.query.keyword = this.$route.query.keyword
    if (this.$route.query.risk) this.query.risk = this.$route.query.risk
    this.load()
    if (this.$route.query.hint === 'edu') {
      this.$message.info('请选择患者进入详情后，打开「营养宣教」页签')
      const q = { ...this.$route.query }
      delete q.hint
      this.$router.replace({ path: '/patients-in', query: q }).catch(() => {})
    }
  },
  methods: {
    riskLabel(r) {
      if (r === 'high') return '高'
      if (r === 'mid') return '中'
      return '低'
    },
    formatBalance(v) {
      if (v == null || v === '') return '-'
      const n = Number(v)
      if (Number.isNaN(n)) return '-'
      return n.toFixed(2)
    },
    balanceClass(v) {
      const n = Number(v)
      if (Number.isNaN(n)) return ''
      if (n < 0) return 'is-debt'
      if (n < 100) return 'is-low'
      return ''
    },
    filterRisk(risk) {
      this.query.risk = risk
      this.search()
    },
    search() {
      this.page = 1
      this.load()
    },
    reset() {
      this.query = emptyQuery()
      this.search()
    },
    async load() {
      this.loading = true
      try {
        const res = await listInpatientsApi({
          keyword: this.query.keyword || undefined,
          hospNo: this.query.hospNo || undefined,
          deptName: this.query.deptName || undefined,
          wardName: this.query.wardName || undefined,
          tag: this.query.tag || undefined,
          risk: this.query.risk || undefined,
          treat: this.query.treat || undefined,
          admitFrom: this.query.admitFrom || undefined,
          admitTo: this.query.admitTo || undefined,
          onlyStar: this.query.onlyStar || undefined,
          onlyRound: this.query.onlyRound || undefined
        })
        this.list = (res.data && res.data.list) || []
        this.stats = (res.data && res.data.stats) || { total: 0, high: 0, mid: 0, low: 0, round: 0 }
      } finally {
        this.loading = false
      }
    },
    async toggleStar(row) {
      const res = await toggleStarApi(row.id)
      Object.assign(row, res.data || {})
      this.$message.success(row.starred ? '成功关注' : '取消关注')
      if (this.query.onlyStar) this.load()
    },
    async toggleWorkbench(row) {
      if (row.inWorkbench) {
        try {
          await this.$confirm('确定将该患者移出工作台吗？', '确认移出', {
            type: 'warning',
            confirmButtonText: '确认移出'
          })
        } catch (e) {
          return
        }
      }
      const res = await toggleWorkbenchApi(row.id)
      Object.assign(row, res.data || {})
      this.$message.success(row.inWorkbench ? '已移入工作台' : '已移出工作台')
    },
    openDetail(row) {
      this.$router.push({ name: 'patient-detail', params: { id: row.id } })
    },
    openTimeline(row) {
      this.$router.push({ name: 'patient-detail', params: { id: row.id }, query: { tab: 'timeline' } })
    }
  }
}
</script>

<style scoped>
.filters-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.filters-row {
  flex-wrap: nowrap !important;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.filters-row::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
.filters-row--actions {
  overflow: visible;
}
.filter-admit-range {
  width: 250px !important;
}
.filter-admit-range >>> .el-range-separator {
  width: 20px;
  padding: 0;
}
.list-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.list-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 !important;
}
.hy-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.patient-card-grid {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px;
}
.cell-stack {
  display: flex;
  flex-direction: column;
  line-height: 1.35;
}
.cell-stack strong {
  font-size: 13px;
}
.link-btn {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0;
  text-align: left;
  font: inherit;
}
.link-btn:hover strong {
  color: var(--hy-color-primary);
}
.star-btn {
  border: 0;
  background: transparent;
  color: #c5cec9;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
}
.star-btn.is-on {
  color: #e6a23c;
}
.balance-cell.is-debt {
  color: var(--hy-color-danger);
  font-weight: 600;
}
.balance-cell.is-low {
  color: var(--hy-color-warning-text);
  font-weight: 600;
}
.abnormal {
  color: var(--hy-color-danger);
}
.risk-high {
  color: var(--hy-color-risk-high);
}
.risk-mid {
  color: var(--hy-color-risk-mid);
}
.risk-low {
  color: var(--hy-color-risk-low);
}
.patient-avatar {
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--hy-color-primary);
}
</style>
