<template>
  <div class="diag-split consult-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">会诊申请单</span>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="syncing" @click="onSync">
          同步数据
        </button>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!tasks.length" class="diag-list-empty">
          暂无会诊申请单<br />可点击「同步数据」拉取院方会诊
        </div>
        <button
          v-for="t in tasks"
          :key="t.id"
          type="button"
          class="diag-list-item"
          :class="{ 'is-active': selectedTaskId === t.id }"
          @click="openTask(t.id)"
        >
          <div class="diag-list-item__top">
            <div class="diag-list-item__name">{{ formatConsultDt(t.reqDate) }}</div>
            <span
              class="diag-list-status is-plain"
              :class="statusClass(taskApplyStatus(t))"
            >{{ applyStatusLabel(taskApplyStatus(t)) }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span class="consult-list-purpose" :title="t.purpose || ''">{{ t.purpose || '-' }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span>{{ t.reqDept || '-' }}</span>
          </div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="!selectedTaskId || !currentTask" class="diag-split__empty">
        <p>暂无选中会诊申请单</p>
        <p class="consult-empty-hint">从左侧选择院方同步的会诊申请，或点击「同步数据」</p>
      </div>

      <!-- 可编辑：待会诊 / 草稿 -->
      <div v-else-if="mode === 'form'" class="diag-panel-page">
        <div class="diag-panel-hd consult-panel-hd">
          <div>
            <div class="screen-title">会诊登记</div>
            <div class="screen-hint">
              {{ formatConsultDt(currentTask.reqDate) }} · {{ currentTask.reqDept || '-' }} ·
              {{ applyStatusLabel(taskApplyStatus(currentTask)) }}
            </div>
          </div>
          <div class="ops diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="backToEmpty">返回</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <consult-apply-sheet :task="currentTask" />
          <div class="diag-detail-block">
            <div class="diag-field consult-opinion-field">
              <div class="diag-field__label">
                <span><span class="is-required">*</span>会诊时间</span>
              </div>
              <el-date-picker
                v-model="form.consultTime"
                type="datetime"
                value-format="yyyy-MM-dd HH:mm"
                format="yyyy-MM-dd HH:mm"
                placeholder="会诊时间"
                size="small"
                style="width:200px"
              />
            </div>
            <div class="diag-field consult-opinion-field">
              <div class="diag-field__label">
                <span><span class="is-required">*</span>会诊意见</span>
                <div class="diag-field__ops">
                  <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
                  <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openTplImport">引入模板</button>
                  <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
                </div>
              </div>
              <edu-content-rte
                ref="opinionRte"
                v-model="form.content"
                class="consult-rte"
                placeholder="请填写会诊意见"
              />
            </div>
          </div>
        </div>
        <div class="diag-panel-footer">
          <div class="diag-panel-footer__actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="backToEmpty">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submit(true)">暂存草稿</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit(false)">提交并同步院方</button>
          </div>
        </div>
      </div>

      <!-- 只读：已提交等 -->
      <div v-else-if="mode === 'detail'" class="diag-panel-page">
        <div class="diag-panel-hd consult-panel-hd">
          <div>
            <div class="screen-title">会诊申请单</div>
            <div class="screen-hint">
              {{ formatConsultDt(currentTask.reqDate) }} · {{ currentTask.reqDept || '-' }} ·
              {{ applyStatusLabel(taskApplyStatus(currentTask)) }}
            </div>
          </div>
          <div class="ops diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="backToEmpty">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onPrint">打印</button>
            <button
              v-if="taskApplyStatus(currentTask) === 'draft' && currentRecord"
              type="button"
              class="hy-btn hy-btn--secondary hy-btn--sm"
              @click="editDraft"
            >编辑</button>
            <button
              v-if="taskApplyStatus(currentTask) === 'draft' && currentRecord"
              type="button"
              class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm"
              @click="deleteDraft"
            >删除</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <consult-apply-sheet :task="currentTask" />
          <div class="diag-detail-block">
            <h4>会诊意见</h4>
            <div v-if="!opinionHtml" class="diag-detail-text">（暂无内容）</div>
            <div v-else class="diag-detail-text edu-content-view" v-html="opinionHtml" />
          </div>
        </div>
      </div>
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
  deleteConsultDraftApi,
  listConsultRecordsApi,
  listConsultTasksApi,
  listConsultTasksForEncounterApi,
  submitConsultApi,
  syncConsultApi,
  syncEncounterConsultsApi,
  voidConsultApi
} from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import ConsultApplySheet from '@/components/ConsultApplySheet.vue'
import EduContentRte from '@/components/EduContentRte.vue'
import {
  applyStatus,
  applyStatusLabel,
  formatConsultDt,
  isApplyEditable,
  plainLinesToHtml,
  recordForTask,
  stripRichText,
  taskCaseSummary,
  toEditorHtml
} from '@/utils/consultApply'
import { listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'
import { openPrintPreview } from '@/utils/printPreview'

export default {
  name: 'ConsultPanel',
  components: { ClinicalInsertDialog, ConsultApplySheet, EduContentRte },
  props: {
    encounterId: { type: String, required: true },
    taskId: { type: String, default: '' }
  },
  data() {
    return {
      loading: false,
      syncing: false,
      tasks: [],
      records: [],
      selectedTaskId: '',
      mode: 'empty',
      form: { consultTime: '', content: '', taskId: '' },
      submitting: false,
      templates: [],
      personalTemplates: [],
      tplVisible: false,
      snippetVisible: false,
      dirty: false
    }
  },
  computed: {
    mergedTemplates() {
      return [].concat(this.personalTemplates || [], this.templates || [])
    },
    currentTask() {
      return this.tasks.find((t) => t.id === this.selectedTaskId) || null
    },
    currentRecord() {
      return recordForTask(this.records, this.selectedTaskId)
    },
    opinionHtml() {
      const rec = this.currentRecord
      if (!rec || !String(rec.content || '').trim()) return ''
      const raw = rec.content
      if (/<[a-z][\s\S]*>/i.test(raw)) return raw
      return '<p>' + raw.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>'
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) {
          this.reload()
          this.loadTemplates()
        }
      }
    },
    taskId: {
      immediate: true,
      handler(id) {
        if (!id) return
        const preferForm =
          this.$route && this.$route.query && this.$route.query.action === 'new'
        this.$nextTick(() => {
          const open = () => this.openTask(id, preferForm)
          if (this.tasks.length) open()
          else this.reload().then(open)
        })
      }
    },
    'form.content'() {
      if (this.mode === 'form') this.dirty = true
    }
  },
  methods: {
    formatConsultDt,
    applyStatusLabel,
    taskApplyStatus(task) {
      return applyStatus(task, recordForTask(this.records, task && task.id))
    },
    statusClass(st) {
      if (st === 'pending' || st === 'draft') return 'is-pending'
      if (st === 'submitted') return 'is-done'
      if (st === 'void') return 'is-void'
      return ''
    },
    isFormEditing() {
      return this.mode === 'form'
    },
    hasDraftContent() {
      return this.mode === 'form' && (this.dirty || !!stripRichText(this.form.content))
    },
    guardLeave(onDone) {
      if (this.mode !== 'form' || !this.hasDraftContent()) {
        if (onDone) onDone()
        return
      }
      this.$confirm('当前页面有未提交内容，确定离开吗？', '提示', {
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
      if (!stripRichText(this.form.content)) {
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
          content: stripRichText(this.form.content)
        })
        this.personalTemplates = listPersonalTemplates('consult')
        this.$message.success('已存为个人模板')
      }).catch(() => {})
    },
    async fetchTasksForEncounter() {
      try {
        const res = await listConsultTasksForEncounterApi(this.encounterId)
        return res.data || []
      } catch (err) {
        const httpStatus = err.response && err.response.status
        if (httpStatus !== 404) throw err
        const res = await listConsultTasksApi({ status: 'all' })
        const list = (res.data && res.data.list) || []
        return list.filter((t) => t.encounterId === this.encounterId)
      }
    },
    async reload() {
      this.loading = true
      try {
        const [tasks, rRes] = await Promise.all([
          this.fetchTasksForEncounter(),
          listConsultRecordsApi(this.encounterId)
        ])
        this.tasks = tasks
        this.records = rRes.data || []
        if (this.selectedTaskId && !this.tasks.find((t) => t.id === this.selectedTaskId)) {
          this.backToEmpty()
        }
      } finally {
        this.loading = false
      }
    },
    async onSync() {
      this.syncing = true
      try {
        let message = '已同步院方会诊申请单（演示）'
        try {
          const res = await syncEncounterConsultsApi(this.encounterId)
          message = (res.data && res.data.message) || message
        } catch (err) {
          if (err.response && err.response.status === 404) {
            const res = await syncConsultApi()
            message = (res.data && res.data.message) || message
          } else {
            throw err
          }
        }
        this.$message.success(message)
        await this.reload()
      } finally {
        this.syncing = false
      }
    },
    startNew(taskId) {
      const id = typeof taskId === 'string' ? taskId : this.taskId
      if (!id) {
        this.$message.info('请从左侧选择会诊申请单')
        return
      }
      if (this.tasks.length) {
        this.openTask(id, true)
      } else {
        this.reload().then(() => this.openTask(id, true))
      }
    },
    openTask(taskId, preferEdit) {
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) {
        this.$message.warning('未找到会诊申请单')
        return
      }
      this.selectedTaskId = taskId
      const rec = recordForTask(this.records, taskId)
      const st = applyStatus(task, rec)
      const content = rec ? rec.content || '' : ''
      this.form = {
        consultTime: rec ? formatConsultDt(rec.consultTime) : this.nowStr(),
        content: toEditorHtml(content),
        taskId
      }
      this.dirty = false
      if (preferEdit && isApplyEditable(st)) {
        this.mode = 'form'
      } else if (st === 'submitted' || st === 'void') {
        this.mode = 'detail'
      } else {
        this.mode = 'form'
      }
    },
    backToEmpty() {
      this.selectedTaskId = ''
      this.mode = 'empty'
      this.dirty = false
    },
    editDraft() {
      const rec = this.currentRecord
      if (!rec || rec.status !== 'draft') return
      this.form = {
        consultTime: formatConsultDt(rec.consultTime),
        content: toEditorHtml(rec.content),
        taskId: this.selectedTaskId
      }
      this.dirty = false
      this.mode = 'form'
    },
    deleteDraft() {
      const rec = this.currentRecord
      if (!rec || rec.status !== 'draft') return
      this.$confirm('确定删除该会诊草稿吗？删除后不可恢复。', '删除会诊草稿', {
        type: 'warning',
        confirmButtonText: '确认删除'
      })
        .then(async () => {
          try {
            await deleteConsultDraftApi(rec.id)
          } catch (err) {
            if (!(err.response && err.response.status === 404)) throw err
            await voidConsultApi(rec.id)
          }
          this.$message.warning('草稿已删除')
          await this.reload()
          this.openTask(this.selectedTaskId, true)
        })
        .catch(() => {})
    },
    applyTpl(t, append) {
      const chunk = plainLinesToHtml(t.content || '')
      if (append && stripRichText(this.form.content)) {
        const editor = this.$refs.opinionRte
        if (editor && editor.appendHtml) editor.appendHtml(chunk)
        else this.form.content = this.form.content + chunk
      } else {
        this.form.content = chunk || toEditorHtml(t.content || '')
      }
      this.tplVisible = false
      this.$message.success(append ? '已追加引入' : '已覆盖引入')
    },
    applySnippets(texts) {
      const plain = stripRichText(this.form.content)
      const fresh = []
      ;(texts || []).forEach((t) => {
        if (t && plain.indexOf(t) === -1) fresh.push(t)
      })
      if (!fresh.length) {
        this.$message.info('未插入新内容')
        return
      }
      const chunk = plainLinesToHtml(fresh.join('\n'))
      const editor = this.$refs.opinionRte
      if (editor && editor.appendHtml) {
        editor.appendHtml(chunk)
      } else {
        this.form.content = (this.form.content || '') + chunk
      }
      this.$message.success('已插入')
    },
    onPrint() {
      const rec = this.currentRecord
      const task = this.currentTask
      if (!rec || !task) return
      const ok = openPrintPreview({
        title: '会诊申请单',
        subtitle:
          formatConsultDt(task.reqDate) +
          ' · ' +
          (task.reqDept || '-') +
          ' · ' +
          this.applyStatusLabel(this.taskApplyStatus(task)),
        fields: [
          { label: '会诊类型', value: task.consultType || '-' },
          { label: '请求会诊时间', value: formatConsultDt(task.reqDate) },
          { label: '请求会诊科室', value: task.reqDept || '-' },
          { label: '请求会诊人', value: task.reqDoctor || '-' },
          { label: '被邀会诊科室', value: task.invitedDept || '-' },
          { label: '会诊时间', value: formatConsultDt(rec.consultTime) },
          { label: '会诊人', value: rec.operatorName || '-' }
        ],
        sections: [
          { title: '会诊目的', fields: [{ label: '说明', value: task.purpose || '-', pre: true }] },
          { title: '病情摘要', fields: [{ label: '摘要', value: taskCaseSummary(task), pre: true }] },
          {
            title: '会诊意见',
            fields: [{ label: '内容', value: stripRichText(rec.content) || '（暂无内容）', pre: true }]
          }
        ]
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async submit(draft) {
      if (!this.selectedTaskId) {
        this.$message.warning('请先选择会诊申请单')
        return
      }
      if (!draft && !stripRichText(this.form.content)) {
        this.$message.warning('请填写会诊意见')
        return
      }
      this.submitting = true
      try {
        const res = await submitConsultApi(this.encounterId, {
          taskId: this.form.taskId || this.selectedTaskId,
          consultTime: this.form.consultTime,
          content: this.form.content || ' ',
          signed: false,
          draft: !!draft,
          synced: !draft
        })
        this.$message.success(draft ? '草稿已暂存' : '会诊意见已提交并同步院方')
        this.dirty = false
        await this.reload()
        if (res.data && res.data.taskId) {
          this.openTask(res.data.taskId, false)
        } else {
          this.openTask(this.selectedTaskId, false)
        }
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.consult-empty-hint {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  margin-top: 4px;
}
.consult-list-purpose {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.consult-panel-hd {
  flex-shrink: 0;
}
.consult-opinion-field {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-bottom: 0;
}
.consult-opinion-field .diag-field__label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.consult-rte >>> .edu-rte__body {
  min-height: 200px;
}
.diag-panel-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.diag-panel-footer {
  flex-shrink: 0;
  padding: 10px 12px;
  border-top: 1px solid var(--hy-color-border-light);
  background: #fff;
}
.diag-panel-footer__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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