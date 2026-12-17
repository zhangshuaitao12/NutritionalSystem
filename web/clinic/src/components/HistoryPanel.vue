<template>
  <div class="history-panel" v-loading="loading">
    <div class="diag-panel-hd">
      <strong>病史资料</strong>
      <div class="diag-panel-hd__ops">
        <template v-if="editing">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelEdit">取消</button>
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" :disabled="saving" @click="save">保存</button>
        </template>
        <button v-else type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="startEdit">编辑</button>
      </div>
    </div>

    <div v-if="!editing" class="diag-panel-body history-view">
      <div class="history-meta" v-if="data.updatedAt">
        最近更新：{{ data.updatedBy || '-' }} · {{ data.updatedAt }}
      </div>
      <div class="history-block" v-for="f in fields" :key="f.key">
        <div class="history-block__label">{{ f.label }}</div>
        <div class="history-block__value">{{ data[f.key] || '—' }}</div>
      </div>
    </div>

    <div v-else class="diag-panel-body">
      <el-form label-position="top" size="small">
        <el-form-item v-for="f in fields" :key="f.key" :label="f.label">
          <el-input
            v-model="form[f.key]"
            type="textarea"
            :rows="f.rows || 3"
            :placeholder="'填写' + f.label"
            @focus="activeField = f.key"
          />
        </el-form-item>
      </el-form>
    </div>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      :exclude-tabs="['histories']"
      @insert="applySnippets"
    />
  </div>
</template>

<script>
import { getHistoryApi, saveHistoryApi } from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'

const FIELDS = [
  { key: 'chiefComplaint', label: '主诉', rows: 2 },
  { key: 'presentIllness', label: '现病史', rows: 5 },
  { key: 'pastHistory', label: '既往史', rows: 3 },
  { key: 'allergyHistory', label: '过敏史', rows: 2 },
  { key: 'dietHabit', label: '饮食习惯', rows: 2 },
  { key: 'familyHistory', label: '家族史', rows: 2 }
]

export default {
  name: 'HistoryPanel',
  components: { ClinicalInsertDialog },
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      saving: false,
      editing: false,
      fields: FIELDS,
      data: {},
      form: {},
      snippetVisible: false,
      activeField: 'presentIllness'
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler() {
        this.editing = false
        this.load()
      }
    }
  },
  methods: {
    isFormEditing() {
      return this.editing
    },
    emptyForm() {
      const o = {}
      FIELDS.forEach((f) => { o[f.key] = '' })
      return o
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
    startEdit() {
      this.form = { ...this.emptyForm(), ...this.data }
      this.editing = true
      this.$emit('mode-change', 'form')
    },
    cancelEdit() {
      this.editing = false
      this.$emit('mode-change', 'list')
    },
    async save() {
      this.saving = true
      try {
        const res = await saveHistoryApi(this.encounterId, this.form)
        this.data = res.data || {}
        this.editing = false
        this.$emit('mode-change', 'list')
        this.$emit('changed')
        this.$message.success('病史已保存')
      } finally {
        this.saving = false
      }
    },
    applySnippets(texts) {
      const key = this.activeField || 'presentIllness'
      let content = this.form[key] || ''
      ;(texts || []).forEach((t) => {
        if (content.indexOf(t) === -1) {
          content = (content ? content.replace(/\s*$/, '') + '\n' : '') + t
        }
      })
      this.$set(this.form, key, content)
      this.$message.success('已插入到「' + ((FIELDS.find((f) => f.key === key) || {}).label || key) + '」')
    }
  }
}
</script>

<style scoped>
.history-panel {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--hy-color-surface);
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
}
.history-panel .diag-panel-body {
  flex: 1;
  overflow: auto;
}
.history-meta {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-bottom: 12px;
}
.history-block {
  margin-bottom: 14px;
}
.history-block__label {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-bottom: 4px;
}
.history-block__value {
  font-size: 13px;
  line-height: 1.6;
  color: var(--hy-color-text);
  white-space: pre-wrap;
  padding: 8px 10px;
  background: var(--hy-color-fill);
  border-radius: 4px;
}
</style>
