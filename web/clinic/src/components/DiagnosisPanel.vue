<template>
  <div class="diag-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">诊断记录</span>
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="startNew">新增营养诊断</button>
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
            <span class="diag-list-item__operator">{{ row.operatorName || '-' }}</span>
            <span class="diag-list-item__time">{{ row.diagnosedAt }}</span>
          </div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="mode === 'empty'" class="diag-split__empty">
        <p>请选择左侧记录，或新增营养诊断</p>
        <button type="button" class="hy-btn hy-btn--primary" @click="startNew">新增营养诊断</button>
      </div>

      <template v-else-if="mode === 'detail' && current">
        <div class="diag-panel-page">
        <div class="diag-panel-hd">
          <div>
            <div class="screen-title">诊断详情</div>
            <div class="screen-hint">
              {{ current.diagnosedAt }} · {{ current.operatorName || '-' }} ·
              {{ current.status === 'void' ? '已作废' : (current.signed ? '已签名' : '未签名') }}
            </div>
          </div>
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
          <div class="diag-detail-meta">
            <div><span class="diag-detail-meta__label">诊断名称</span><b>{{ current.icdName }}</b></div>
            <div><span class="diag-detail-meta__label">ICD 编码</span><span class="diag-code">{{ current.icdCode }}</span></div>
            <div><span class="diag-detail-meta__label">数据来源</span>本系统</div>
            <div>
              <span class="diag-detail-meta__label">状态</span>
              <span
                class="diag-list-status"
                :class="{
                  'is-void': current.status === 'void',
                  'is-done': current.status !== 'void' && current.signed,
                  'is-pending': current.status !== 'void' && !current.signed
                }"
              >{{ current.status === 'void' ? '已作废' : (current.signed ? '已签名' : '未签名') }}</span>
            </div>
          </div>
          <div class="diag-detail-block">
            <h4>诊断依据</h4>
            <div class="diag-detail-text diag-basis-html" v-html="formatBasisViewHtml(current.basis)" />
          </div>
        </div>
        </div>
      </template>

      <template v-else-if="mode === 'form'">
        <div class="diag-panel-page">
        <div class="diag-panel-hd">
          <div><div class="screen-title">新建营养诊断</div></div>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <div class="diag-field">
            <div class="diag-field__label">
              <span><span class="is-required">*</span>诊断名称</span>
            </div>
            <el-select
              :key="'diag-dict-' + dict.length"
              v-model="form.icdCode"
              class="diag-name-select"
              filterable
              clearable
              :loading="dictLoading"
              placeholder="诊断名称"
              popper-append-to-body
            >
              <el-option-group v-for="g in dictGroups" :key="g.category" :label="g.category">
                <el-option
                  v-for="d in g.items"
                  :key="d.icdCode"
                  :label="d.icdCode + '  ' + d.name"
                  :value="d.icdCode"
                />
              </el-option-group>
            </el-select>
            <div v-if="!dictLoading && !dict.length" class="dict-empty">
              诊断字典未加载（应为 49 条）
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="loadDict">重试</button>
            </div>
          </div>
          <div class="diag-field">
            <div class="diag-field__label">
              <span><span class="is-required">*</span>诊断依据</span>
              <div class="diag-field__ops">
                <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="$refs.tplModals.openSave()">存为模板</button>
                <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="$refs.tplModals.openImport()">引入模板</button>
                <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
              </div>
            </div>
            <diagnosis-basis-rte ref="basisRte" v-model="form.basis" />
          </div>
        </div>
        <div class="diag-panel-footer">
          <div class="diag-panel-footer__actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submit(false)">确认</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit(true)">签名并提交</button>
          </div>
        </div>
        </div>
      </template>
    </div>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      :existing-html="form.basis"
      :exclude-tabs="['diagnoses']"
      @insert="applySnippets"
    />

    <diagnosis-tpl-modals
      ref="tplModals"
      :categories="tplCategories"
      :get-form-state="() => form"
      :resolve-dict-row="resolveDictRow"
      @import="onTplImport"
    />
  </div>
</template>

<script>
import {
  listDiagnosesApi,
  listDiagnosisCategoriesApi,
  listDiagnosisDictApi,
  signDiagnosisApi,
  submitDiagnosisApi,
  voidDiagnosisApi
} from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import DiagnosisBasisRte from '@/components/DiagnosisBasisRte.vue'
import DiagnosisTplModals from '@/components/DiagnosisTplModals.vue'
import { openPrintPreview } from '@/utils/printPreview'
import {
  appendBasisHtml,
  basisIsEmpty,
  basisPlainText,
  formatBasisViewHtml,
  plainToBasisHtml
} from '@/utils/diagnosisBasis'

export default {
  name: 'DiagnosisPanel',
  components: { ClinicalInsertDialog, DiagnosisBasisRte, DiagnosisTplModals },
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
      tplCategories: [],
      skipBasisAutofill: false
    }
  },
  computed: {
    dictGroups() {
      const map = {}
      const order = []
      ;(this.dict || []).forEach((d) => {
        const cat = d.category || '其他'
        if (!map[cat]) {
          map[cat] = []
          order.push(cat)
        }
        map[cat].push(d)
      })
      return order.map((category) => ({ category, items: map[category] }))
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
      if (this.skipBasisAutofill) return
      if (!code) {
        this.form.basis = ''
        return
      }
      const hit = this.dict.find((d) => d.icdCode === code)
      if (hit && hit.suggestedBasis) {
        this.form.basis = plainToBasisHtml(hit.suggestedBasis)
      }
    }
  },
  mounted() {
    this.loadTplCategories()
  },
  methods: {
    formatBasisViewHtml,
    basisPlainText,
    resolveDictRow(code) {
      return (this.dict || []).find((d) => d.icdCode === code) || null
    },
    async loadTplCategories() {
      try {
        const res = await listDiagnosisCategoriesApi()
        this.tplCategories = Array.isArray(res.data) ? res.data : []
      } catch (e) {
        this.tplCategories = []
      }
    },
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
      if (this.form.icdCode || !basisIsEmpty(this.form.basis)) {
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
      if (basisIsEmpty(this.form.basis)) {
        this.$message.warning('请填写诊断依据')
        return
      }
      this.submitting = true
      try {
        const res = await submitDiagnosisApi(this.encounterId, {
          icdCode: this.form.icdCode,
          basis: String(this.form.basis || '').trim(),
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
      this.form.basis = appendBasisHtml(this.form.basis, texts)
      this.$message.success('已插入诊疗数据')
    },
    onTplImport({ tpl, mode }) {
      if (!tpl) return
      const replace = mode === 'replace'
      const first = (tpl.items || [])[0]
      this.skipBasisAutofill = true
      try {
        if (replace || !this.form.icdCode) {
          if (first && first.code) this.form.icdCode = first.code
        }
        if (replace || basisIsEmpty(this.form.basis)) {
          this.form.basis = plainToBasisHtml(tpl.basis || '')
        }
      } finally {
        this.$nextTick(() => { this.skipBasisAutofill = false })
      }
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
          { label: '诊断依据', value: basisPlainText(this.current.basis) || '-', pre: true }
        ]
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    }
  }
}
</script>

<style scoped>
.diag-split >>> .diag-name-select {
  display: block;
  width: 100%;
}
.diag-split >>> .diag-name-select .el-input {
  width: 100%;
}
.dict-empty {
  margin-top: 6px;
  color: var(--hy-color-danger);
  font-size: 12px;
}
</style>
