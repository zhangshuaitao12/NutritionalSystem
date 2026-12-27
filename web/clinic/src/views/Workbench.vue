<template>
  <div class="page" v-loading="loading">
    <section class="hy-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">待办任务</h3>
      </div>
      <div class="hy-panel__body is-padded todo-panel">
        <div class="todo-grid">
          <button
            v-for="t in todos"
            :key="t.label"
            type="button"
            class="todo-item"
            :class="t.count > 0 ? 'has-data' : 'is-empty'"
            @click="goTodo(t)"
          >
            <b class="todo-item__count">{{ t.count }}</b>
            <span class="todo-item__label">{{ t.label }}</span>
          </button>
        </div>
      </div>
    </section>

    <section class="hy-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">我的工作台患者</h3>
        <div class="filters">
          <el-select v-model="owner" placeholder="查询管理范围" size="small" style="width:150px" @change="load">
            <el-option label="本人管理" value="self" />
            <el-option label="科室管理" value="dept" />
            <el-option label="全院管理" value="all" />
          </el-select>
          <el-input
            v-model="keyword"
            clearable
            placeholder="患者姓名 / 住院号"
            size="small"
            style="width:200px"
            @keyup.enter.native="search"
          />
          <button type="button" class="hy-btn hy-btn--primary" @click="search">查询</button>
          <router-link class="hy-btn hy-btn--ghost" to="/patients-in">在院患者列表</router-link>
        </div>
      </div>
      <div class="hy-panel__body">
        <el-table :data="filteredPatients" border size="small">
          <el-table-column label="关注" width="52" align="center">
            <template slot-scope="{ row }">
              <button
                type="button"
                class="star-btn"
                :class="{ 'is-on': row.starred }"
                :title="row.starred ? '取消关注' : '关注'"
                @click="toggleStar(row)"
              >★</button>
            </template>
          </el-table-column>
          <el-table-column prop="hospNo" label="住院号" width="118" show-overflow-tooltip />
          <el-table-column label="患者信息" width="168">
            <template slot-scope="{ row }">
              <button type="button" class="link-btn" @click="goDetail(row)">
                {{ row.patientName }} {{ row.sex }} {{ row.ageYears != null ? row.ageYears + '岁' : '' }}
              </button>
            </template>
          </el-table-column>
          <el-table-column label="标签" width="120" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ (row.tags || []).join('、') || '-' }}</template>
          </el-table-column>
          <el-table-column prop="deptName" label="科室" width="90" />
          <el-table-column prop="bedNo" label="床号" width="64" />
          <el-table-column label="营养筛查" width="150" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span :class="'risk-' + (row.risk || 'low')">{{ row.screenSummary || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="assessSummary" label="营养评估" width="100" show-overflow-tooltip />
          <el-table-column prop="treatSummary" label="营养治疗" width="130" show-overflow-tooltip />
          <el-table-column label="操作" width="220" fixed="right">
            <template slot-scope="{ row }">
              <div class="action-cell">
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goDetail(row)">详情</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="goTimeline(row)">病历总览</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="removeWorkbench(row)">移出工作台</button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!filteredPatients.length" class="wb-empty">
          暂无加入工作台的患者，可在在院列表点击「移入工作台」加入。
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { getWorkbenchStatsApi, toggleStarApi, toggleWorkbenchApi } from '@/api'

export default {
  name: 'Workbench',
  data() {
    return {
      loading: false,
      owner: 'self',
      keyword: '',
      appliedKw: '',
      patients: [],
      stats: {
        roundToday: 0,
        roundOverdue: 0,
        consultPending: 0,
        preparePending: 0,
        deliveryPending: 0
      }
    }
  },
  computed: {
    todos() {
      // 对齐原型 workbench.js 九宫格入口（含占位页）
      return [
        { label: '待会诊', count: this.stats.consultPending || 0, to: '/consult-list' },
        {
          label: '待查房',
          count: (this.stats.roundToday || 0) + (this.stats.roundOverdue || 0),
          to: '/rounds-tasks'
        },
        { label: '待复筛', count: this.stats.rescreenPending || 0, to: '/rescreen-tasks', query: { taskType: 'screen' } },
        { label: '待复评', count: this.stats.reassessPending || 0, to: '/rescreen-tasks', query: { taskType: 'assess' } },
        { label: '收退费', count: 0, placeholder: '收退费记录', query: { title: '收退费记录' } },
        { label: '待配制', count: this.stats.preparePending || 0, to: '/prepare-list' },
        { label: '待配送', count: this.stats.deliveryPending || 0, to: '/delivery-list' },
        { label: '待回访', count: 0, placeholder: '回访计划', query: { title: '回访计划' } },
        { label: '待复诊', count: 0, placeholder: '复诊计划', query: { title: '复诊计划' } }
      ]
    },
    filteredPatients() {
      const kw = (this.appliedKw || '').trim()
      if (!kw) return this.patients
      return this.patients.filter((p) => {
        const name = p.patientName || ''
        const hosp = p.hospNo || ''
        return name.indexOf(kw) >= 0 || hosp.indexOf(kw) >= 0
      })
    }
  },
  created() {
    this.load()
  },
  methods: {
    goTodo(t) {
      if (t.to) {
        const query = Object.assign({}, t.query || {})
        if (t.to === '/rounds-tasks' && !(this.stats.roundToday > 0) && this.stats.roundOverdue > 0) {
          query.range = 'overdue'
        }
        this.$router.push({ path: t.to, query })
        return
      }
      if (t.placeholder) {
        this.$router.push({
          name: 'placeholder',
          params: { page: t.placeholder },
          query: t.query || { title: t.placeholder }
        })
      }
    },
    search() {
      this.appliedKw = this.keyword
    },
    goDetail(row) {
      this.$router.push({ name: 'patient-detail', params: { id: row.id } })
    },
    goTimeline(row) {
      this.$router.push({
        name: 'patient-detail',
        params: { id: row.id },
        query: { tab: 'timeline' }
      })
    },
    async toggleStar(row) {
      const res = await toggleStarApi(row.id)
      row.starred = res.data.starred
      this.$message.success(row.starred ? '成功关注' : '取消关注')
    },
    removeWorkbench(row) {
      this.$confirm('确定将该患者移出工作台吗？', '确认移出', {
        type: 'warning',
        confirmButtonText: '确认移出'
      })
        .then(async () => {
          await toggleWorkbenchApi(row.id)
          this.$message.success('已移出工作台')
          this.load()
        })
        .catch(() => {})
    },
    async load() {
      this.loading = true
      try {
        const res = await getWorkbenchStatsApi({ owner: this.owner || 'self' })
        const data = res.data || {}
        this.stats = Object.assign({}, this.stats, data)
        this.patients = data.workbenchPatients || []
      } finally {
        this.loading = false
      }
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
  padding: 0;
}
.todo-panel {
  background: linear-gradient(180deg, #f3faf7 0%, #fff 56%);
}
.todo-grid {
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  gap: 8px;
}
@media (max-width: 1280px) {
  .todo-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.todo-item {
  position: relative;
  width: 100%;
  margin: 0;
  min-height: 76px;
  padding: 14px 10px 10px;
  text-align: center;
  font: inherit;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 8px;
  background: var(--hy-color-surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  color: var(--hy-color-text);
  box-shadow: 0 1px 2px rgba(31, 42, 36, 0.04);
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}
.todo-item.has-data {
  border-color: var(--hy-color-primary-border);
}
.todo-item.has-data::before {
  content: '';
  position: absolute;
  top: 0;
  left: 12px;
  right: 12px;
  height: 3px;
  border-radius: 0 0 3px 3px;
  background: var(--hy-color-primary);
}
.todo-item__count {
  font-style: normal;
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--hy-color-primary);
  font-variant-numeric: tabular-nums;
}
.todo-item__label {
  font-size: 12px;
  line-height: 1.2;
  color: var(--hy-color-text-secondary);
  white-space: nowrap;
}
.todo-item.is-empty {
  border-color: var(--hy-color-border-light);
  box-shadow: none;
}
.todo-item.is-empty .todo-item__count {
  color: var(--hy-color-text-placeholder);
  font-weight: 600;
}
.todo-item.is-empty .todo-item__label {
  color: var(--hy-color-text-placeholder);
}
.todo-item.has-data:hover {
  border-color: var(--hy-color-primary);
  background: #dff5ec;
  box-shadow: 0 4px 12px rgba(0, 164, 120, 0.12);
  transform: translateY(-1px);
}
.todo-item.has-data:hover .todo-item__count {
  color: var(--hy-color-primary-hover);
}
.todo-item.is-empty:hover {
  border-color: var(--hy-color-border);
  background: var(--hy-color-fill);
}
/* 全局 components.css 已覆盖 action-cell；此处仅作兜底 */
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
}
.star-btn {
  border: 0;
  background: transparent;
  cursor: pointer;
  color: #c0c4cc;
  font-size: 16px;
  line-height: 1;
  padding: 0;
}
.star-btn.is-on {
  color: #faad14;
}
.wb-empty {
  font-size: 13px;
  color: var(--hy-color-text-placeholder);
  padding: 12px 16px;
}
.risk-high {
  color: var(--hy-color-risk-high, #f56c6c);
  font-weight: 600;
}
.risk-mid {
  color: var(--hy-color-risk-mid, #e6a23c);
  font-weight: 600;
}
.risk-low {
  color: var(--hy-color-primary);
  font-weight: 600;
}
</style>
