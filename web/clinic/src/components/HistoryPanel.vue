<template>
  <div class="hist-page" v-loading="loading">
    <div class="screen-toolbar hist-toolbar">
      <div class="ops">
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="syncing" @click="sync">
          同步数据
        </button>
      </div>
      <div class="hist-sync-meta">{{ syncMeta }}</div>
    </div>
    <div class="hist-grid">
      <div v-for="f in fields" :key="f.key" class="hist-card">
        <h4 class="hist-card__label">{{ f.label }}</h4>
        <div class="hist-card__text">{{ display(data[f.key]) }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { getHistoryApi, syncHistoryApi } from '@/api'

const FIELDS = [
  { key: 'chiefComplaint', label: '主诉' },
  { key: 'presentIllness', label: '现病史' },
  { key: 'pastHistory', label: '既往史' },
  { key: 'allergyHistory', label: '过敏史' },
  { key: 'familyHistory', label: '家族史' },
  { key: 'physicalExam', label: '体检' },
  { key: 'courseRecord', label: '病程' },
  { key: 'advice', label: '建议' },
  { key: 'marriageHistory', label: '婚姻史' }
]

export default {
  name: 'HistoryPanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      syncing: false,
      fields: FIELDS,
      data: {}
    }
  },
  computed: {
    syncMeta() {
      if (!this.data.syncTime) {
        return '尚未同步'
      }
      const src = this.data.source || '医院系统'
      return src + ' · ' + this.data.syncTime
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
    isFormEditing() {
      return false
    },
    display(val) {
      if (val == null || String(val).trim() === '') return '-'
      return val
    },
    async load() {
      this.loading = true
      try {
        const res = await getHistoryApi(this.encounterId)
        this.data = res.data || {}
      } finally {
        this.loading = false
      }
    },
    async sync() {
      this.syncing = true
      try {
        const res = await syncHistoryApi(this.encounterId)
        this.data = res.data || {}
        this.$message.success('已同步医院系统病史数据')
        this.$emit('changed')
      } catch (e) {
        this.$message.error((e && e.message) || '同步失败')
      } finally {
        this.syncing = false
      }
    }
  }
}
</script>

<style scoped>
.hist-page {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.hist-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}
.hist-sync-meta {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}
.hist-grid {
  flex: 1;
  overflow: auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
  align-content: start;
}
.hist-card__label {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--hy-color-text-secondary);
}
.hist-card__text {
  font-size: 13px;
  line-height: 1.6;
  color: var(--hy-color-text);
  white-space: pre-wrap;
  padding: 8px 10px;
  background: var(--hy-color-fill);
  border-radius: 4px;
  min-height: 40px;
}
</style>