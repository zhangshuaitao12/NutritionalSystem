<template>
  <div class="diag-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">检验报告</span>
        <el-checkbox v-model="onlyAbnormal" @change="load">仅异常</el-checkbox>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!list.length" class="diag-list-empty">暂无检验报告</div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="diag-list-item"
          :class="{ 'is-active': selectedId === row.id }"
          @click="openDetail(row)"
        >
          <div class="diag-list-item__top">
            <span class="diag-list-item__name">{{ row.reportName }}</span>
            <span class="diag-list-status" :class="row.abnormal ? 'is-pending' : 'is-done'">
              {{ row.abnormal ? '异常' : '正常' }}
            </span>
          </div>
          <div class="diag-list-item__meta">
            <span>{{ row.specimen || '-' }}</span>
            <span>{{ row.source || 'LIS' }}</span>
          </div>
          <div class="diag-list-item__time">{{ row.reportTime }}</div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="!current" class="diag-split__empty">
        <p>请选择左侧检验报告查看明细</p>
        <p class="hint">演示数据来自 LIS 种子，异常项会回写在院列表「检验异常」</p>
      </div>
      <template v-else>
        <div class="diag-panel-hd">
          <strong>{{ current.reportName }}</strong>
          <div class="diag-panel-hd__ops">
            <span class="lab-badge" :class="{ 'is-abn': current.abnormal }">
              {{ current.abnormal ? '异常' : '正常' }}
            </span>
          </div>
        </div>
        <div class="diag-panel-body">
          <div class="diag-field"><em>报告时间</em><span>{{ current.reportTime }}</span></div>
          <div class="diag-field"><em>标本</em><span>{{ current.specimen || '-' }}</span></div>
          <div class="diag-field"><em>来源</em><span>{{ current.source || '-' }}</span></div>
          <div class="diag-field is-block"><em>摘要</em><div class="basis-text">{{ current.summary || '-' }}</div></div>
          <div class="lab-table-wrap">
            <table class="lab-table">
              <thead>
                <tr>
                  <th>项目</th>
                  <th>结果</th>
                  <th>单位</th>
                  <th>参考范围</th>
                  <th>标志</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="it in current.items" :key="it.id" :class="{ 'is-abn': isAbn(it.flag) }">
                  <td>{{ it.itemName }}</td>
                  <td class="lab-val">{{ it.resultValue }}</td>
                  <td>{{ it.unit || '-' }}</td>
                  <td>{{ it.refRange || '-' }}</td>
                  <td>
                    <span v-if="isAbn(it.flag)" class="lab-flag" :class="flagClass(it.flag)">{{ flagText(it.flag) }}</span>
                    <span v-else class="hy-muted">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { listLabsApi } from '@/api'

export default {
  name: 'LabPanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      onlyAbnormal: false,
      list: [],
      selectedId: null,
      current: null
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
    isAbn(flag) {
      return flag && String(flag).toUpperCase() !== 'N'
    },
    flagText(flag) {
      const f = String(flag || '').toUpperCase()
      if (f === 'H') return '↑'
      if (f === 'L') return '↓'
      return f
    },
    flagClass(flag) {
      const f = String(flag || '').toUpperCase()
      if (f === 'H') return 'is-high'
      if (f === 'L') return 'is-low'
      return ''
    },
    async load() {
      this.loading = true
      try {
        const res = await listLabsApi(this.encounterId, { onlyAbnormal: this.onlyAbnormal || undefined })
        this.list = res.data || []
        if (this.selectedId) {
          const hit = this.list.find((x) => x.id === this.selectedId)
          this.current = hit || null
          if (!hit) this.selectedId = null
        } else if (this.list.length) {
          this.openDetail(this.list[0])
        } else {
          this.current = null
        }
      } finally {
        this.loading = false
      }
    },
    openDetail(row) {
      this.selectedId = row.id
      this.current = row
    }
  }
}
</script>

<style scoped>
.hint {
  margin-top: 8px;
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
}
.lab-badge {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 3px;
  font-size: 12px;
  background: var(--hy-color-success-soft, #e8f7ef);
  color: var(--hy-color-success, #00a478);
}
.lab-badge.is-abn {
  background: #fff1f0;
  color: #cf1322;
}
.lab-table-wrap {
  margin-top: 12px;
  overflow: auto;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 4px;
}
.lab-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.lab-table th,
.lab-table td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--hy-color-border-light);
  text-align: left;
}
.lab-table th {
  background: var(--hy-color-fill);
  color: var(--hy-color-text-secondary);
  font-weight: 500;
}
.lab-table tr.is-abn td {
  background: #fff8f7;
}
.lab-val {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.lab-flag {
  font-weight: 700;
}
.lab-flag.is-high { color: #cf1322; }
.lab-flag.is-low { color: #d48806; }
</style>
