<template>
  <div class="diag-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">会诊记录</span>
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="startNew">会诊登记</button>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!list.length" class="diag-list-empty">暂无会诊记录</div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="diag-list-item"
          :class="{ 'is-active': selectedId === row.id }"
          @click="openDetail(row)"
        >
          <div class="diag-list-item__top">
            <span class="diag-list-item__name">会诊意见</span>
            <span class="diag-list-status" :class="row.signed ? 'is-done' : 'is-pending'">
              {{ row.status === 'draft' ? '草稿' : (row.signed ? '已签名' : '已提交') }}
            </span>
          </div>
          <div class="diag-list-item__meta">
            <span>{{ row.operatorName || '-' }}</span>
            <span>{{ row.synced ? '已同步' : '未同步' }}</span>
          </div>
          <div class="diag-list-item__time">{{ row.consultTime }}</div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="mode === 'empty'" class="diag-split__empty">
        <p>请选择左侧记录，或登记会诊意见</p>
        <button type="button" class="hy-btn hy-btn--primary" @click="startNew">会诊登记</button>
      </div>

      <template v-else-if="mode === 'detail' && current">
        <div class="diag-panel-hd">
          <strong>会诊详情</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="mode = 'empty'; selectedId = null">返回</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint">打印</button>
            <button
              v-if="!current.signed && current.status !== 'void'"
              type="button"
              class="hy-btn hy-btn--primary hy-btn--sm"
              @click="onSign"
            >签名</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" @click="onVoid">作废</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <div class="diag-field"><em>时间</em><span>{{ current.consultTime }}</span></div>
          <div class="diag-field"><em>会诊人</em><span>{{ current.operatorName || '-' }}</span></div>
          <div class="diag-field"><em>科室</em><span>{{ current.deptName || '-' }}</span></div>
          <div class="diag-field"><em>同步院方</em><span>{{ current.synced ? '已同步' : '未同步' }}</span></div>
          <div class="diag-field is-block"><em>会诊意见</em><div class="basis-text">{{ current.content }}</div></div>
        </div>
      </template>

      <template v-else-if="mode === 'form'">
        <div class="diag-panel-hd">
          <strong>会诊登记</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openTplImport">引入模板</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <el-alert
            v-if="pendingTask"
            :title="'关联任务：' + (pendingTask.consultType || '会诊') + ' · ' + (pendingTask.reqDept || '') + ' · ' + (pendingTask.purpose || '')"
            type="info"
            :closable="false"
            show-icon
            style="margin-bottom:12px"
          />
          <el-form label-position="top" size="small">
            <el-form-item label="会诊时间">
              <el-date-picker
                v-model="form.consultTime"
                type="datetime"
                value-format="yyyy-MM-dd HH:mm"
                format="yyyy-MM-dd HH:mm"
                style="width:100%"
              />
            </el-form-item>
            <el-form-item required label="会诊意见">
              <el-input v-model="form.content" type="textarea" :rows="12" placeholder="填写会诊意见，或插入模板 / 诊疗数据" />
            </el-form-item>
            <el-form-item>
              <el-checkbox v-model="form.synced">同步院方</el-checkbox>
            </el-form-item>
          </el-form>
          <div class="form-footer">
            <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">取消</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submit(true)">暂存草稿</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit(false, true)">签名并提交</button>
          </div>
        </div>
      </template>
    </div>

    <el-dialog title="引入会诊模板" :visible.sync="tplVisible" width="640px" append-to-body>
      <div v-for="t in mergedTemplates" :key="t.id" class="tpl-item">
        <div class="tpl-title">{{ t.name }} <em>{{ t.scope === 'personal' ? '个人' : '公共' }} · {{ t.category || '-' }}</em></div>
        <div class="tpl-desc">{{ t.description || t.content }}</div>
        <div class="tpl-ops">
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, true)">追加引入</button>
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, false)">覆盖引入</button>
        </div>
      </div>
      <div v-if="!mergedTemplates.length" class="diag-list-empty">暂无模板</div>
    </el-dialog>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      :exclude-tabs="['consults']"
      @insert="applySnippets"
    />
  </div>
</template>

<script>
import {
  consultTemplatesApi,
  listConsultRecordsApi,
  pendingConsultTaskApi,
  signConsultApi,
  submitConsultApi,
  voidConsultApi
} from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import { listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'
import { openPrintPreview } from '@/utils/printPreview'

export default {
  name: 'ConsultPanel',
  components: { ClinicalInsertDialog },
  props: {
    encounterId: { type: String, required: true },
    taskId: { type: String, default: '' }
  },
  data() {
    return {
      loading: false,
      list: [],
      mode: 'empty',
      selectedId: null,
      current: null,
      form: { consultTime: '', content: '', taskId: '', synced: true },
      submitting: false,
      templates: [],
      personalTemplates: [],
      tplVisible: false,
      pendingTask: null,
      snippetVisible: false
    }
  },
  computed: {
    mergedTemplates() {
      return [].concat(this.personalTemplates || [], this.templates || [])
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) {
          this.reload()
          this.loadTemplates()
          this.loadPending()
        }
      }
    },
    taskId: {
      immediate: true,
      handler(id) {
        if (id) this.$nextTick(() => this.startNew(id))
      }
    }
  },
  methods: {
    isFormEditing() {
      return this.mode === 'form'
    },
    guardLeave(onDone) {
      if (this.mode !== 'form') {
        if (onDone) onDone()
        return
      }
      this.$confirm('当前页面有未提交内容，离开后填写将丢失，是否确认离开？', '提示', {
        type: 'warning',
        confirmButtonText: '确认离开',
        cancelButtonText: '取消'
      })
        .then(() => { if (onDone) onDone() })
        .catch(() => {})
    },
    nowStr() {
      const d = new Date()
      const p = (n) => (n < 10 ? '0' + n : '' + n)
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
    },
    async loadTemplates() {
      const res = await consultTemplatesApi()
      this.templates = res.data || []
      this.personalTemplates = listPersonalTemplates('consult')
    },
    openTplImport() {
      this.personalTemplates = listPersonalTemplates('consult')
      this.tplVisible = true
    },
    saveTpl() {
      if (!this.form.content || !this.form.content.trim()) {
        this.$message.warning('请先填写会诊意见')
        return
      }
      this.$prompt('模板名称', '存为模板', {
        inputValue: '会诊意见模板',
        confirmButtonText: '保存',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        savePersonalTemplate('consult', {
          name: value || '会诊意见模板',
          category: '会诊',
          content: this.form.content
        })
        this.personalTemplates = listPersonalTemplates('consult')
        this.$message.success('已存为个人模板')
      }).catch(() => {})
    },
    async loadPending() {
      const res = await pendingConsultTaskApi(this.encounterId)
      this.pendingTask = res.data || null
    },
    async reload() {
      this.loading = true
      try {
        const res = await listConsultRecordsApi(this.encounterId)
        this.list = res.data || []
        if (this.selectedId) {
          this.current = this.list.find((x) => x.id === this.selectedId) || null
          if (!this.current) {
            this.mode = 'empty'
            this.selectedId = null
          }
        }
      } finally {
        this.loading = false
      }
    },
    startNew(taskId) {
      const tid = typeof taskId === 'string' ? taskId : (this.taskId || (this.pendingTask && this.pendingTask.id) || '')
      this.mode = 'form'
      this.selectedId = null
      this.current = null
      this.form = {
        consultTime: this.nowStr(),
        content: '',
        taskId: tid,
        synced: true
      }
    },
    openDetail(row) {
      this.mode = 'detail'
      this.selectedId = row.id
      this.current = row
    },
    cancelForm() {
      if (this.form.content && this.form.content.trim()) {
        this.$confirm('当前有未提交内容，确认离开？', '提示', { type: 'warning' })
          .then(() => { this.mode = 'empty' })
          .catch(() => {})
        return
      }
      this.mode = 'empty'
    },
    applyTpl(t, append) {
      if (append && this.form.content && this.form.content.trim()) {
        this.form.content = this.form.content.replace(/\s*$/, '') + '\n' + (t.content || '')
      } else {
        this.form.content = t.content || ''
      }
      this.tplVisible = false
      this.$message.success(append ? '已追加引入' : '已覆盖引入')
    },
    applySnippets(texts) {
      let content = this.form.content || ''
      ;(texts || []).forEach((t) => {
        if (content.indexOf(t) === -1) {
          content = (content ? content.replace(/\s*$/, '') + '\n' : '') + t
        }
      })
      this.form.content = content
      this.$message.success('已插入')
    },
    onPrint() {
      if (!this.current) return
      const ok = openPrintPreview({
        title: '会诊意见记录',
        subtitle: (this.current.consultTime || '') + ' · ' + (this.current.operatorName || '-'),
        fields: [
          { label: '会诊人', value: this.current.operatorName || '-' },
          { label: '科室', value: this.current.deptName || '-' },
          { label: '同步院方', value: this.current.synced ? '已同步' : '未同步' },
          { label: '状态', value: this.current.status === 'draft' ? '草稿' : (this.current.signed ? '已签名' : '已提交') },
          { label: '会诊意见', value: this.current.content || '-', pre: true }
        ]
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async submit(draft, signed) {
      if (!draft && !(this.form.content && this.form.content.trim())) {
        this.$message.warning('请填写会诊意见')
        return
      }
      this.submitting = true
      try {
        const res = await submitConsultApi(this.encounterId, {
          taskId: this.form.taskId || undefined,
          consultTime: this.form.consultTime,
          content: this.form.content || ' ',
          signed: !!signed,
          draft: !!draft,
          synced: !!this.form.synced
        })
        this.$message.success(draft ? '已暂存草稿' : '会诊已提交')
        await this.reload()
        await this.loadPending()
        this.openDetail(res.data)
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    async onSign() {
      await signConsultApi(this.current.id)
      this.$message.success('已签名')
      await this.reload()
      this.openDetail(this.list.find((x) => x.id === this.selectedId))
      this.$emit('changed')
    },
    onVoid() {
      this.$confirm('确认作废该会诊记录？', '提示', { type: 'warning' })
        .then(async () => {
          await voidConsultApi(this.current.id)
          this.$message.success('已作废')
          this.mode = 'empty'
          this.selectedId = null
          await this.reload()
          this.$emit('changed')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.diag-panel-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-fill);
}
.diag-panel-body {
  padding: 12px;
  overflow: auto;
  flex: 1;
  min-height: 0;
}
.diag-field {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--hy-color-border-light);
  font-size: 13px;
}
.diag-field.is-block {
  flex-direction: column;
  gap: 6px;
}
.diag-field em {
  font-style: normal;
  color: var(--hy-color-text-secondary);
  min-width: 72px;
}
.basis-text {
  white-space: pre-wrap;
  line-height: 1.6;
}
.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--hy-color-border-light);
}
.tpl-item {
  padding: 10px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  margin-bottom: 8px;
}
.tpl-item:hover {
  border-color: var(--hy-color-primary);
}
.tpl-title {
  font-weight: 600;
  font-size: 13px;
}
.tpl-title em {
  font-style: normal;
  font-weight: 400;
  color: var(--hy-color-text-secondary);
  margin-left: 8px;
  font-size: 12px;
}
.tpl-desc {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-top: 4px;
  white-space: pre-wrap;
  max-height: 72px;
  overflow: hidden;
}
.tpl-ops {
  display: flex;
  gap: 12px;
  margin-top: 6px;
}
</style>
