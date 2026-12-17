<template>
  <el-dialog
    title="插入诊疗数据"
    :visible.sync="innerVisible"
    width="720px"
    append-to-body
    @open="load"
  >
    <div v-loading="loading">
      <el-tabs v-model="tab">
        <el-tab-pane
          v-for="t in visibleTabs"
          :key="t.key"
          :label="t.label"
          :name="t.key"
        >
          <el-checkbox-group v-model="picked">
            <div v-for="s in (data[t.key] || [])" :key="s.id" class="snip-item">
              <el-checkbox :label="s.text">
                <div class="snip-title">{{ s.title }}<span v-if="s.at"> · {{ s.at }}</span></div>
                <div class="snip-text">{{ s.text }}</div>
              </el-checkbox>
            </div>
            <div v-if="!(data[t.key] && data[t.key].length)" class="diag-list-empty">暂无数据</div>
          </el-checkbox-group>
        </el-tab-pane>
      </el-tabs>
    </div>
    <span slot="footer">
      <button type="button" class="hy-btn hy-btn--ghost" @click="innerVisible = false">取消</button>
      <button type="button" class="hy-btn hy-btn--primary" @click="confirm">确定插入</button>
    </span>
  </el-dialog>
</template>

<script>
import { clinicalSnippetsApi } from '@/api'

const ALL_TABS = [
  { key: 'basics', label: '基本信息' },
  { key: 'histories', label: '病史' },
  { key: 'screenings', label: '筛查' },
  { key: 'assessments', label: '评估' },
  { key: 'consults', label: '会诊' },
  { key: 'diagnoses', label: '营养诊断' },
  { key: 'labs', label: '检验' },
  { key: 'settings', label: '营养设定' }
]

export default {
  name: 'ClinicalInsertDialog',
  props: {
    visible: { type: Boolean, default: false },
    encounterId: { type: String, required: true },
    excludeTabs: { type: Array, default: () => [] }
  },
  data() {
    return {
      loading: false,
      tab: 'screenings',
      picked: [],
      data: {}
    }
  },
  computed: {
    innerVisible: {
      get() { return this.visible },
      set(v) { this.$emit('update:visible', v) }
    },
    visibleTabs() {
      const exclude = this.excludeTabs || []
      return ALL_TABS.filter((t) => exclude.indexOf(t.key) < 0)
    }
  },
  methods: {
    async load() {
      this.loading = true
      this.picked = []
      try {
        const res = await clinicalSnippetsApi(this.encounterId)
        this.data = res.data || {}
        const first = this.visibleTabs.find((t) => (this.data[t.key] || []).length) || this.visibleTabs[0]
        this.tab = first ? first.key : 'screenings'
      } finally {
        this.loading = false
      }
    },
    confirm() {
      const texts = (this.picked || []).filter(Boolean)
      if (!texts.length) {
        this.$message.warning('请先勾选要插入的内容')
        return
      }
      this.$emit('insert', texts)
      this.innerVisible = false
    }
  }
}
</script>

<style scoped>
.snip-item {
  padding: 8px 0;
  border-bottom: 1px dashed var(--hy-color-border-light);
}
.snip-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 4px;
}
.snip-title span {
  font-weight: 400;
  color: var(--hy-color-text-secondary);
}
.snip-text {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  white-space: pre-wrap;
  line-height: 1.5;
}
.diag-list-empty {
  padding: 16px 0;
  color: var(--hy-color-text-placeholder);
  font-size: 13px;
}
</style>
