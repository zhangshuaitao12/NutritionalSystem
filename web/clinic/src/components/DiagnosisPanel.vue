<template>
  <div class="diag-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">诊断记录</span>
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="startNew">新增</button>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!list.length" class="diag-list-empty">暂无诊断记录</div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="diag-list-item"
          :class="{ 'is-active': selectedId === row.id, 'is-voided': row.status === 'void' }"
          @click="openDetail(row)"
        >
          <div class="diag-list-item__top">
            <span class="diag-list-item__name">{{ row.icdName }}</span>
            <span
              class="diag-list-status"
              :class="{
                'is-void': row.status === 'void',
                'is-done': row.status !== 'void' && row.signed,
                'is-pending': row.status !== 'void' && !row.signed
              }"
            >{{ row.status === 'void' ? '已作废' : (row.signed ? '已签名' : '未签名') }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span class="diag-code">{{ row.icdCode }}</span>
            <span class="diag-list-item__operator">{{ row.operatorName || '-' }}</span>
          </div>
          <div class="diag-list-item__time">{{ row.diagnosedAt }}</div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="mode === 'empty'" class="diag-split__empty">
        <p>请选择左侧记录，或新增营养诊断</p>
        <button type="button" class="hy-btn hy-btn--primary" @click="startNew">新增营养诊断</button>
      </div>

      <template v-else-if="mode === 'detail' && current">
        <div class="diag-panel-hd">
          <strong>诊断详情</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="mode = 'empty'; selectedId = null">返回</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint">打印</button>
            <button
              v-if="current.status !== 'void' && !current.signed"
              type="button"
              class="hy-btn hy-btn--primary hy-btn--sm"
              @click="onSign"
            >签名</button>
            <button
              v-if="current.status !== 'void'"
              type="button"
              class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm"
              @click="onVoid"
            >作废</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <div class="diag-field"><em>诊断名称</em><span>{{ current.icdName }}</span></div>
          <div class="diag-field"><em>ICD</em><span class="diag-code">{{ current.icdCode }}</span></div>
          <div class="diag-field"><em>分类</em><span>{{ current.category || '-' }}</span></div>
          <div class="diag-field">
            <em>状态</em>
            <span>{{ current.status === 'void' ? '已作废' : (current.signed ? '已签名' : '未签名') }}</span>
          </div>
          <div class="diag-field"><em>诊断人</em><span>{{ current.operatorName || '-' }}</span></div>
          <div class="diag-field"><em>时间</em><span>{{ current.diagnosedAt }}</span></div>
          <div class="diag-field is-block"><em>诊断依据</em><div class="basis-text">{{ current.basis || '-' }}</div></div>
        </div>
      </template>

      <template v-else-if="mode === 'form'">
        <div class="diag-panel-hd">
          <strong>新建营养诊断</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <el-form label-position="top" size="small">
            <el-form-item required label="诊断名称">
              <el-select
                :key="'diag-dict-' + dict.length"
                v-model="form.icdCode"
                filterable
                clearable
                :loading="dictLoading"
                placeholder="搜索 ICD / 名称"
                style="width: 100%"
                popper-append-to-body
              >
                <el-option
                  v-for="d in dict"
                  :key="d.icdCode"
                  :label="d.name + '（' + d.icdCode + '）'"
                  :value="d.icdCode"
                >
                  <span>{{ d.name }}</span>
                  <span style="float:right;color:#8492a6;font-size:12px;margin-left:12px">{{ d.icdCode }}</span>
                </el-option>
              </el-select>
              <div v-if="!dictLoading && !dict.length" class="dict-empty">
                诊断字典未加载
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="loadDict">重试</button>
              </div>
            </el-form-item>
            <el-form-item label="诊断依据">
              <div class="basis-actions">
                <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
                <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="saveBasisTpl">存为依据模板</button>
                <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openBasisTpl">引入依据模板</button>
              </div>
              <el-input
                v-model="form.basis"
                type="textarea"
                :rows="8"
                placeholder="可手工填写，或插入诊疗数据 / 选择诊断后自动带入建议依据"
              />
            </el-form-item>
          </el-form>
          <div class="form-footer">
            <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">取消</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submit(false)">确认</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit(true)">签名并提交</button>
          </div>
        </div>
      </template>
    </div>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      :exclude-tabs="['diagnoses']"
      @insert="applySnippets"
    />

    <el-dialog title="引入依据模板" :visible.sync="basisTplVisible" width="560px" append-to-body>
      <div v-for="t in basisTemplates" :key="t.id" class="tpl-item" @click="applyBasisTpl(t, false)">
        <div class="tpl-title">{{ t.name }} <em>个人</em></div>
        <div class="tpl-desc">{{ t.content }}</div>
        <div class="tpl-ops">
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click.stop="applyBasisTpl(t, true)">追加引入</button>
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click.stop="applyBasisTpl(t, false)">覆盖引入</button>
        </div>
      </div>
      <div v-if="!basisTemplates.length" class="diag-list-empty">暂无个人依据模板，可先「存为依据模板」</div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listDiagnosesApi,
  listDiagnosisDictApi,
  signDiagnosisApi,
  submitDiagnosisApi,
  voidDiagnosisApi
} from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import { listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'
import { openPrintPreview } from '@/utils/printPreview'

export default {
  name: 'DiagnosisPanel',
  components: { ClinicalInsertDialog },
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      dictLoading: false,
      list: [],
      dict: [],
      mode: 'empty',
      selectedId: null,
      current: null,
      form: { icdCode: '', basis: '' },
      submitting: false,
      snippetVisible: false,
      basisTplVisible: false,
      basisTemplates: []
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) {
          this.reload()
          this.loadDict()
        }
      }
    },
    'form.icdCode'(code) {
      if (!code || (this.form.basis && this.form.basis.trim())) return
      const hit = this.dict.find((d) => d.icdCode === code)
      if (hit && hit.suggestedBasis) this.form.basis = hit.suggestedBasis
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
    async reload() {
      this.loading = true
      try {
        const res = await listDiagnosesApi(this.encounterId)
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
    async loadDict() {
      this.dictLoading = true
      try {
        const res = await listDiagnosisDictApi()
        this.dict = Array.isArray(res.data) ? res.data : []
      } catch (e) {
        this.dict = []
      } finally {
        this.dictLoading = false
      }
    },
    async startNew() {
      this.selectedId = null
      this.current = null
      this.form = { icdCode: '', basis: '' }
      this.mode = 'form'
      if (!this.dict.length) await this.loadDict()
    },
    openDetail(row) {
      this.mode = 'detail'
      this.selectedId = row.id
      this.current = row
    },
    cancelForm() {
      if (this.form.icdCode || (this.form.basis && this.form.basis.trim())) {
        this.$confirm('当前有未提交内容，确认离开？', '提示', { type: 'warning' })
          .then(() => { this.mode = 'empty' })
          .catch(() => {})
        return
      }
      this.mode = 'empty'
    },
    async submit(signed) {
      if (!this.form.icdCode) {
        this.$message.warning('请选择诊断名称')
        return
      }
      this.submitting = true
      try {
        const res = await submitDiagnosisApi(this.encounterId, {
          icdCode: this.form.icdCode,
          basis: this.form.basis,
          signed: !!signed
        })
        this.$message.success(signed ? '已签名并提交' : '诊断已保存')
        await this.reload()
        this.openDetail(res.data)
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    async onSign() {
      await signDiagnosisApi(this.current.id)
      this.$message.success('已签名')
      await this.reload()
      this.openDetail(this.list.find((x) => x.id === this.selectedId))
      this.$emit('changed')
    },
    onVoid() {
      this.$confirm('确认作废该诊断记录？', '提示', { type: 'warning' })
        .then(async () => {
          await voidDiagnosisApi(this.current.id)
          this.$message.success('已作废')
          await this.reload()
          this.openDetail(this.list.find((x) => x.id === this.selectedId))
          this.$emit('changed')
        })
        .catch(() => {})
    },
    applySnippets(texts) {
      let basis = this.form.basis || ''
      ;(texts || []).forEach((t) => {
        if (basis.indexOf(t) === -1) {
          basis = (basis ? basis.replace(/\s*$/, '') + '\n' : '') + t
        }
      })
      this.form.basis = basis
      this.$message.success('已插入')
    },
    saveBasisTpl() {
      if (!this.form.basis || !this.form.basis.trim()) {
        this.$message.warning('请先填写诊断依据')
        return
      }
      this.$prompt('模板名称', '存为依据模板', {
        inputValue: '诊断依据模板',
        confirmButtonText: '保存',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        savePersonalTemplate('diagnosis-basis', {
          name: value || '诊断依据模板',
          content: this.form.basis
        })
        this.$message.success('已存为个人依据模板')
      }).catch(() => {})
    },
    openBasisTpl() {
      this.basisTemplates = listPersonalTemplates('diagnosis-basis')
      this.basisTplVisible = true
    },
    applyBasisTpl(t, append) {
      if (append && this.form.basis && this.form.basis.trim()) {
        this.form.basis = this.form.basis.replace(/\s*$/, '') + '\n' + (t.content || '')
      } else {
        this.form.basis = t.content || ''
      }
      this.basisTplVisible = false
      this.$message.success(append ? '已追加引入' : '已覆盖引入')
    },
    onPrint() {
      if (!this.current) return
      const ok = openPrintPreview({
        title: '营养诊断记录',
        subtitle: (this.current.diagnosedAt || '') + ' · ' + (this.current.operatorName || '-'),
        fields: [
          { label: '诊断名称', value: this.current.icdName },
          { label: 'ICD', value: this.current.icdCode },
          { label: '分类', value: this.current.category || '-' },
          { label: '状态', value: this.current.status === 'void' ? '已作废' : (this.current.signed ? '已签名' : '未签名') },
          { label: '诊断依据', value: this.current.basis || '-', pre: true }
        ]
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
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
.basis-actions {
  margin-bottom: 8px;
}
.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--hy-color-border-light);
}
.dict-empty {
  margin-top: 6px;
  color: var(--hy-color-danger);
  font-size: 12px;
}
.tpl-item {
  padding: 10px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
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
