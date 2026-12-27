<template>
  <div class="round-shell">
    <div class="round-toolbar">
      <div class="round-toolbar__ops">
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="startNew">新增查房</button>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openPlan">设置查房计划</button>
        <button
          v-if="plan && plan.active"
          type="button"
          class="hy-btn hy-btn--ghost hy-btn--sm"
          @click="onStopPlan"
        >停止计划</button>
      </div>
      <span class="plan-tip">{{ (plan && plan.summary) || '未设置查房计划' }}</span>
    </div>

    <div class="round-split">
      <div class="round-split__list">
        <div class="round-split__list-hd">
          <span class="round-split__list-title">查房记录</span>
        </div>
        <div v-loading="loading" class="diag-list-body">
          <div v-if="!list.length" class="diag-list-empty">暂无查房记录</div>
          <button
            v-for="row in list"
            :key="row.id"
            type="button"
            class="diag-list-item"
            :class="{ 'is-active': selectedId === row.id }"
            @click="openDetail(row)"
          >
            <div class="diag-list-item__top">
              <span class="diag-list-item__name">查房登记</span>
              <span class="diag-list-status" :class="row.signed ? 'is-done' : 'is-pending'">
                {{ row.status === 'draft' ? '草稿' : (row.signed ? '已签名' : '已提交') }}
              </span>
            </div>
            <div class="diag-list-item__meta">
              <span>{{ row.operatorName || '-' }}</span>
              <span v-if="row.adverseEvents && row.adverseEvents.length">附件 {{ row.adverseEvents.length }}</span>
            </div>
            <div class="diag-list-item__time">{{ row.roundTime }}</div>
          </button>
        </div>
      </div>

      <div class="round-split__main">
        <div v-if="mode === 'empty'" class="round-split__empty">
          <p>请选择左侧记录，或新增查房</p>
          <button type="button" class="hy-btn hy-btn--primary" @click="startNew">新增查房</button>
        </div>

        <template v-else-if="mode === 'detail' && current">
          <div class="diag-panel-hd">
            <strong>查房详情</strong>
            <div class="diag-panel-hd__ops">
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="mode = 'empty'; selectedId = null">返回</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint">打印</button>
              <button
                v-if="current.status === 'draft'"
                type="button"
                class="hy-btn hy-btn--primary hy-btn--sm"
                @click="continueDraft"
              >继续编辑</button>
              <button
                v-if="!current.signed && current.status !== 'void' && current.status !== 'draft'"
                type="button"
                class="hy-btn hy-btn--primary hy-btn--sm"
                @click="onSign"
              >签名</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" @click="onVoid">作废</button>
            </div>
          </div>
          <div class="diag-panel-body">
            <div class="diag-field"><em>时间</em><span>{{ current.roundTime }}</span></div>
            <div class="diag-field"><em>查房人</em><span>{{ current.operatorName || '-' }}</span></div>
            <div class="diag-field"><em>科室</em><span>{{ current.deptName || '-' }}</span></div>
            <div class="diag-field">
              <em>便捷项</em>
              <span>{{ (current.quickOptions && current.quickOptions.length) ? current.quickOptions.join('、') : '-' }}</span>
            </div>
            <div class="diag-field is-block"><em>查房内容</em><div class="basis-text">{{ current.content }}</div></div>
            <div v-if="current.adverseEvents && current.adverseEvents.length" class="diag-field is-block">
              <em>不良事件</em>
              <div v-for="(ae, i) in current.adverseEvents" :key="i" class="ae-item">
                <strong>{{ ae.title || '不良事件' }}</strong>
                <span>{{ ae.level || '' }} {{ ae.type || '' }}</span>
                <div>{{ ae.desc || '-' }}</div>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="mode === 'form'">
          <div class="diag-panel-hd">
            <strong>{{ form.id ? '继续编辑草稿' : '查房登记' }}</strong>
            <div class="diag-panel-hd__ops">
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openTplImport">引入模板</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="saveTpl">存为模板</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
            </div>
          </div>
          <div class="diag-panel-body">
            <el-form label-position="top" size="small">
              <el-form-item label="查房时间">
                <el-date-picker
                  v-model="form.roundTime"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm"
                  format="yyyy-MM-dd HH:mm"
                  style="width:100%"
                />
              </el-form-item>
              <el-form-item label="便捷选项">
                <el-checkbox-group v-model="form.quickOptions">
                  <el-checkbox v-for="q in quickOptions" :key="q" :label="q">{{ q }}</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item required label="查房内容">
                <el-input v-model="form.content" type="textarea" :rows="10" placeholder="填写查房记录，或插入模板 / 诊疗数据" />
              </el-form-item>
              <el-form-item label="不良事件上报">
                <div class="ae-form-block">
                  <div v-if="!(form.adverseEvents && form.adverseEvents.length)" class="ae-empty">暂无不良事件附件</div>
                  <div v-for="(ae, i) in form.adverseEvents" :key="i" class="ae-item">
                    <div class="ae-item__hd">
                      <strong>{{ ae.title }}</strong>
                      <span>{{ ae.level }} · {{ ae.type }}</span>
                      <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="removeAe(i)">移除</button>
                    </div>
                    <div>{{ ae.desc }}</div>
                  </div>
                  <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openAeDialog">添加不良事件</button>
                </div>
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
    </div>

    <el-dialog title="不良事件上报" :visible.sync="aeVisible" width="520px" append-to-body>
      <el-form label-position="top" size="small">
        <el-form-item required label="事件标题">
          <el-input v-model="aeForm.title" placeholder="事件标题" />
        </el-form-item>
        <el-form-item label="事件类型">
          <el-select v-model="aeForm.type" style="width:100%">
            <el-option label="肠内相关" value="肠内相关" />
            <el-option label="肠外相关" value="肠外相关" />
            <el-option label="配制相关" value="配制相关" />
            <el-option label="其它" value="其它" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重程度">
          <el-select v-model="aeForm.level" style="width:100%">
            <el-option label="一般" value="一般" />
            <el-option label="严重" value="严重" />
            <el-option label="死亡" value="死亡" />
          </el-select>
        </el-form-item>
        <el-form-item required label="事件描述">
          <el-input v-model="aeForm.desc" type="textarea" :rows="4" placeholder="请描述不良事件经过与处理" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="aeVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmAe">附到查房记录</button>
      </span>
    </el-dialog>

    <el-dialog title="引入查房模板" :visible.sync="tplVisible" width="640px" append-to-body>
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
      @insert="applySnippets"
    />

    <el-dialog title="设置查房计划" :visible.sync="planVisible" width="420px" append-to-body>
      <el-form label-position="top" size="small">
        <el-form-item label="计划方式">
          <el-radio-group v-model="planForm.mode">
            <el-radio label="interval">按间隔</el-radio>
            <el-radio label="once">指定下次</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="planForm.mode === 'interval'" label="间隔天数">
          <el-input-number v-model="planForm.intervalDays" :min="1" :max="30" />
        </el-form-item>
        <el-form-item label="下次查房日期">
          <el-date-picker v-model="planForm.nextDate" type="date" value-format="yyyy-MM-dd" style="width:100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="planForm.remark" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="planVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="savePlan">保存</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  getRoundPlanApi,
  listRoundRecordsApi,
  roundQuickOptionsApi,
  roundTemplatesApi,
  saveRoundPlanApi,
  signRoundApi,
  stopRoundPlanApi,
  submitRoundApi,
  voidRoundApi
} from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import { listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'
import { openPrintPreview } from '@/utils/printPreview'

export default {
  name: 'RoundPanel',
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
      form: { roundTime: '', content: '', quickOptions: [], taskId: '', adverseEvents: [] },
      submitting: false,
      quickOptions: [],
      templates: [],
      personalTemplates: [],
      tplVisible: false,
      snippetVisible: false,
      aeVisible: false,
      aeForm: { title: '', type: '肠内相关', level: '一般', desc: '' },
      plan: null,
      planVisible: false,
      planForm: { mode: 'interval', intervalDays: 1, nextDate: '', remark: '' }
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
          this.loadMeta()
        }
      }
    },
    taskId: {
      immediate: true,
      handler(id, oldId) {
        if (!id || id === oldId) return
        this.$nextTick(() => {
          if (this.loading) return
          this.applyTaskRoute(id, this.preferRegisterForm())
        })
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
    async loadMeta() {
      const [q, t, p] = await Promise.all([
        roundQuickOptionsApi(),
        roundTemplatesApi(),
        getRoundPlanApi(this.encounterId)
      ])
      this.quickOptions = q.data || []
      this.templates = t.data || []
      this.personalTemplates = listPersonalTemplates('round')
      this.plan = p.data
    },
    openTplImport() {
      this.personalTemplates = listPersonalTemplates('round')
      this.tplVisible = true
    },
    saveTpl() {
      if (!this.form.content || !this.form.content.trim()) {
        this.$message.warning('请先填写查房内容')
        return
      }
      this.$prompt('模板名称', '存为模板', {
        inputValue: '查房记录模板',
        confirmButtonText: '保存',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        savePersonalTemplate('round', {
          name: value || '查房记录模板',
          category: '查房',
          content: this.form.content
        })
        this.personalTemplates = listPersonalTemplates('round')
        this.$message.success('已存为个人模板')
      }).catch(() => {})
    },
    async reload() {
      this.loading = true
      try {
        const res = await listRoundRecordsApi(this.encounterId)
        this.list = res.data || []
        if (this.selectedId) {
          this.current = this.list.find((x) => x.id === this.selectedId) || null
          if (!this.current) {
            this.mode = 'empty'
            this.selectedId = null
          }
        } else if (this.mode === 'form' && this.form.taskId) {
          const draft = this.list.find(
            (r) => r.taskId === this.form.taskId && r.status === 'draft'
          )
          if (draft) this.selectedId = draft.id
        }
      } finally {
        this.loading = false
        if (this.taskId) {
          this.$nextTick(() => {
            if (this.mode === 'empty') {
              this.applyTaskRoute(this.taskId, this.preferRegisterForm())
            }
          })
        }
      }
    },
    preferRegisterForm() {
      return !!(this.$route && this.$route.query && this.$route.query.action === 'new')
    },
    applyTaskRoute(taskId, preferForm) {
      if (!taskId) return
      const rec = this.list.find((r) => r.taskId === taskId && r.status !== 'void')
      if (rec && rec.status === 'draft') {
        this.openDraftForm(rec)
        return
      }
      if (rec) {
        this.openDetail(rec)
        return
      }
      if (preferForm) {
        this.startNew(taskId)
      }
    },
    openDraftForm(rec) {
      this.mode = 'form'
      this.selectedId = rec.id
      this.current = rec
      this.form = {
        id: rec.id,
        roundTime: rec.roundTime || this.nowStr(),
        content: rec.content || '',
        quickOptions: (rec.quickOptions || []).slice(),
        taskId: rec.taskId || '',
        adverseEvents: JSON.parse(JSON.stringify(rec.adverseEvents || []))
      }
    },
    startNew(taskId) {
      const tid = typeof taskId === 'string' ? taskId : (this.taskId || '')
      const draft = tid
        ? this.list.find((r) => r.taskId === tid && r.status === 'draft')
        : null
      if (draft) {
        this.openDraftForm(draft)
        return
      }
      this.mode = 'form'
      this.selectedId = null
      this.current = null
      this.form = {
        id: '',
        roundTime: this.nowStr(),
        content: '',
        quickOptions: [],
        taskId: tid,
        adverseEvents: []
      }
    },
    openFromTask(taskId) {
      this.applyTaskRoute(taskId, false)
    },
    continueDraft() {
      if (!this.current || this.current.status !== 'draft') return
      this.openDraftForm(this.current)
    },
    openAeDialog() {
      this.aeForm = { title: '', type: '肠内相关', level: '一般', desc: '' }
      this.aeVisible = true
    },
    confirmAe() {
      const title = (this.aeForm.title || '').trim()
      const desc = (this.aeForm.desc || '').trim()
      if (!title || !desc) {
        this.$message.warning('请填写标题与描述')
        return
      }
      if (!this.form.adverseEvents) this.$set(this.form, 'adverseEvents', [])
      this.form.adverseEvents.push({
        title,
        type: this.aeForm.type || '其它',
        level: this.aeForm.level || '一般',
        desc,
        reportTime: this.nowStr()
      })
      this.aeVisible = false
      this.$message.success('已附到查房记录')
    },
    removeAe(index) {
      this.$confirm('确认移除该不良事件？', '提示', { type: 'warning' })
        .then(() => { this.form.adverseEvents.splice(index, 1) })
        .catch(() => {})
    },
    openDetail(row) {
      this.mode = 'detail'
      this.selectedId = row.id
      this.current = row
    },
    cancelForm() {
      const hasAe = this.form.adverseEvents && this.form.adverseEvents.length
      if ((this.form.content && this.form.content.trim()) || (this.form.quickOptions && this.form.quickOptions.length) || hasAe) {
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
      const ae = (this.current.adverseEvents || []).map((a, i) => (
        (i + 1) + '. ' + (a.title || '不良事件') + ' · ' + (a.level || '') + ' · ' + (a.type || '') + '\n' + (a.desc || '')
      )).join('\n\n')
      const ok = openPrintPreview({
        title: '查房记录',
        subtitle: (this.current.roundTime || '') + ' · ' + (this.current.operatorName || '-'),
        fields: [
          { label: '查房人', value: this.current.operatorName || '-' },
          { label: '科室', value: this.current.deptName || '-' },
          { label: '便捷项', value: (this.current.quickOptions && this.current.quickOptions.length) ? this.current.quickOptions.join('、') : '-' },
          { label: '查房内容', value: this.current.content || '-', pre: true },
          { label: '不良事件', value: ae || '-', pre: true }
        ]
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async submit(draft, signed) {
      if (!draft && !(this.form.content && this.form.content.trim())) {
        this.$message.warning('请填写查房内容')
        return
      }
      this.submitting = true
      try {
        const res = await submitRoundApi(this.encounterId, {
          id: this.form.id || undefined,
          taskId: this.form.taskId || undefined,
          roundTime: this.form.roundTime,
          content: this.form.content || ' ',
          quickOptions: this.form.quickOptions,
          adverseEvents: this.form.adverseEvents || [],
          signed: !!signed,
          draft: !!draft
        })
        this.$message.success(draft ? '已暂存草稿' : '查房已提交')
        await this.reload()
        const planRes = await getRoundPlanApi(this.encounterId)
        this.plan = planRes.data
        const row = this.list.find((x) => x.id === (res.data && res.data.id)) || res.data
        if (row) this.openDetail(row)
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    async onSign() {
      await signRoundApi(this.current.id)
      this.$message.success('已签名')
      await this.reload()
      this.openDetail(this.list.find((x) => x.id === this.selectedId))
      this.$emit('changed')
    },
    onVoid() {
      this.$confirm('确认作废该查房记录？', '提示', { type: 'warning' })
        .then(async () => {
          await voidRoundApi(this.current.id)
          this.$message.success('已作废')
          this.mode = 'empty'
          this.selectedId = null
          await this.reload()
          this.$emit('changed')
        })
        .catch(() => {})
    },
    openPlan() {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const p = (n) => (n < 10 ? '0' + n : '' + n)
      const next = `${tomorrow.getFullYear()}-${p(tomorrow.getMonth() + 1)}-${p(tomorrow.getDate())}`
      this.planForm = {
        mode: (this.plan && this.plan.mode) || 'interval',
        intervalDays: (this.plan && this.plan.intervalDays) || 1,
        nextDate: (this.plan && this.plan.nextDate) || next,
        remark: (this.plan && this.plan.remark) || ''
      }
      this.planVisible = true
    },
    async savePlan() {
      const res = await saveRoundPlanApi(this.encounterId, this.planForm)
      this.plan = res.data
      this.planVisible = false
      this.$message.success('查房计划已保存')
      this.$emit('changed')
    },
    onStopPlan() {
      this.$confirm('确认停止查房计划？', '提示', { type: 'warning' })
        .then(async () => {
          const res = await stopRoundPlanApi(this.encounterId)
          this.plan = res.data
          this.$message.success('已停止计划')
          this.$emit('changed')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.plan-tip {
  margin-left: auto;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}
.diag-panel-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-fill);
  flex: none;
}
.diag-panel-body {
  padding: 12px;
  overflow: auto;
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}
.diag-field {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--hy-color-border-light);
  font-size: 13px;
  min-width: 0;
}
.diag-field > span {
  flex: 1;
  min-width: 0;
  word-break: break-word;
}
.diag-field.is-block {
  flex-direction: column;
  gap: 6px;
}
.diag-field em {
  font-style: normal;
  color: var(--hy-color-text-secondary);
  min-width: 72px;
  flex: none;
}
.basis-text {
  white-space: pre-wrap;
  line-height: 1.6;
  word-break: break-word;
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
.ae-form-block {
  width: 100%;
}
.ae-empty {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  margin-bottom: 8px;
}
.ae-item {
  padding: 8px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 4px;
  margin-bottom: 6px;
  font-size: 12px;
}
.ae-item__hd {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}
.ae-item__hd span {
  color: var(--hy-color-text-secondary);
}
.ae-item__hd .hy-btn {
  margin-left: auto;
}
</style>
