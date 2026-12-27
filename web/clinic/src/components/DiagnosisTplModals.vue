<template>
  <div>
    <el-dialog
      title="存为模板"
      :visible.sync="saveVisible"
      width="480px"
      append-to-body
      custom-class="hy-scroll-dialog"
    >
      <div class="thr-save-tpl-body diag-save-tpl-body">
        <div class="hy-field">
          <span class="hy-field__label"><span class="is-required">*</span>模板分类</span>
          <el-select v-model="saveForm.category" size="small" style="width:100%" placeholder="请选择模板分类">
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>
        </div>
        <div class="hy-field">
          <span class="hy-field__label"><span class="is-required">*</span>模板名称</span>
          <el-input v-model="saveForm.name" maxlength="40" show-word-limit size="small" placeholder="模板名称" />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">模板描述</span>
          <el-input v-model="saveForm.desc" type="textarea" :rows="3" maxlength="120" show-word-limit size="small" placeholder="模板描述" />
        </div>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="saveVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmSave">确定</button>
      </div>
    </el-dialog>

    <el-dialog
      title="引入诊断模板"
      :visible.sync="importVisible"
      width="1040px"
      append-to-body
      custom-class="thr-tpl-dialog"
      top="5vh"
      @open="onImportOpen"
    >
      <div class="thr-tpl-body">
        <aside class="thr-tpl-side">
          <div class="stats thr-tpl-filter">
            <button
              type="button"
              class="stat"
              :class="{ 'is-active': tplScope === 'personal' }"
              @click="setTplScope('personal')"
            >个人 <b>{{ personalCount }}</b></button>
            <button
              type="button"
              class="stat"
              :class="{ 'is-active': tplScope === 'public' }"
              @click="setTplScope('public')"
            >公共 <b>{{ publicCount }}</b></button>
          </div>
          <el-input v-model="tplKeyword" size="small" clearable placeholder="搜索模板" class="thr-tpl-search" />
          <div v-if="!tplFiltered.length" class="thr-tpl-side-empty">暂无匹配模板</div>
          <div v-else class="thr-tpl-tree">
            <div class="thr-tpl-tree-list">
            <div v-for="grp in tplGroups" :key="grp.category" class="thr-tpl-node" :class="{ 'is-collapsed': collapsed[grp.category] }">
              <button type="button" class="thr-tpl-node__branch" @click="toggleCat(grp.category)">
                <span class="thr-tpl-node__arrow">▾</span>
                <span class="thr-tpl-node__label">{{ grp.category }}</span>
                <b class="thr-tpl-node__count">{{ grp.items.length }}</b>
              </button>
              <div class="thr-tpl-node__children">
                <button
                  v-for="t in grp.items"
                  :key="t.id"
                  type="button"
                  :class="['thr-tpl-item', { 'is-active': tplPickId === t.id }]"
                  @click="tplPickId = t.id"
                >{{ t.name }}</button>
              </div>
            </div>
            </div>
          </div>
        </aside>
        <div class="thr-tpl-main">
          <div v-if="!tplPicked" class="thr-tpl-empty">暂未选择模板</div>
          <div v-else class="thr-tpl-detail">
            <h4 class="thr-tpl-detail__title">{{ tplPicked.name }}</h4>
            <div class="thr-tpl-detail__desc">模板描述：{{ tplPicked.desc || '-' }}</div>
            <div class="hy-table-wrap thr-tpl-detail__table">
              <table class="hy-table">
                <thead>
                  <tr>
                    <th style="width:140px">ICD 编码</th>
                    <th>诊断名称</th>
                    <th>分类</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="diag-code">{{ firstItem.code || '-' }}</td>
                    <td>{{ firstItem.name || '-' }}</td>
                    <td>{{ tplPicked.category || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="thr-tpl-preview-block">
              <div class="thr-tpl-preview-block__label">诊断依据</div>
              <div class="thr-tpl-preview-block__body diag-basis-html" v-html="basisPreviewHtml" />
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="importVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--secondary" @click="confirmImport('merge')">不要覆盖引入</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmImport('replace')">确定</button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listDiagnosisTemplatesApi } from '@/api'
import { basisIsEmpty, formatBasisViewHtml, plainToBasisHtml } from '@/utils/diagnosisBasis'
import {
  hasDiagnosisTemplateName,
  listDiagnosisPersonalTemplates,
  saveDiagnosisPersonalTemplate
} from '@/utils/diagnosisPersonalTemplates'

export default {
  name: 'DiagnosisTplModals',
  props: {
    categories: { type: Array, default: () => [] },
    getFormState: { type: Function, required: true },
    resolveDictRow: { type: Function, default: null }
  },
  data() {
    return {
      saveVisible: false,
      importVisible: false,
      saveForm: { category: '', name: '', desc: '' },
      publicTemplates: [],
      personalTemplates: [],
      tplScope: 'public',
      tplKeyword: '',
      tplPickId: null,
      collapsed: {}
    }
  },
  computed: {
    personalCount() {
      return this.personalTemplates.length
    },
    publicCount() {
      return this.publicTemplates.length
    },
    scopeList() {
      return this.tplScope === 'personal' ? this.personalTemplates : this.publicTemplates
    },
    tplFiltered() {
      const kw = String(this.tplKeyword || '').trim().toLowerCase()
      if (!kw) return this.scopeList
      return this.scopeList.filter((t) => this.matchKeyword(t, kw))
    },
    tplGroups() {
      const map = {}
      const order = []
      this.tplFiltered.forEach((t) => {
        const c = t.category || '其他'
        if (!map[c]) {
          map[c] = []
          order.push(c)
        }
        map[c].push(t)
      })
      return order.map((category) => ({ category, items: map[category] }))
    },
    tplPicked() {
      if (!this.tplPickId) return null
      return this.scopeList.find((t) => t.id === this.tplPickId) || null
    },
    firstItem() {
      const items = (this.tplPicked && this.tplPicked.items) || []
      return items[0] || {}
    },
    basisPreviewHtml() {
      if (!this.tplPicked) return ''
      return formatBasisViewHtml(this.tplPicked.basis || '')
    }
  },
  watch: {
    tplFiltered(list) {
      if (this.tplPickId && list.some((t) => t.id === this.tplPickId)) return
      this.tplPickId = list.length ? list[0].id : null
    },
    tplScope() {
      this.tplKeyword = ''
      const list = this.scopeList
      this.tplPickId = list.length ? list[0].id : null
    }
  },
  methods: {
    matchKeyword(t, kw) {
      return (
        String(t.name || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.category || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.desc || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.basis || '').toLowerCase().indexOf(kw) >= 0
      )
    },
    openSave() {
      const state = this.getFormState() || {}
      const code = state.icdCode || ''
      const basis = state.basis || ''
      if (!code && basisIsEmpty(basis)) {
        this.$message.warning('请先填写诊断名称或诊断依据再存为模板')
        return
      }
      let category = ''
      let defaultName = ''
      if (code && this.resolveDictRow) {
        const dict = this.resolveDictRow(code)
        if (dict) {
          category = dict.category || ''
          defaultName = dict.name || ''
        }
      }
      if (!category && this.categories.length) category = this.categories[0]
      this.saveForm = { category, name: defaultName, desc: '' }
      this.saveVisible = true
    },
    openImport() {
      this.importVisible = true
    },
    async onImportOpen() {
      this.personalTemplates = listDiagnosisPersonalTemplates()
      if (!this.publicTemplates.length) {
        try {
          const res = await listDiagnosisTemplatesApi()
          this.publicTemplates = Array.isArray(res.data) ? res.data : []
        } catch (e) {
          this.publicTemplates = []
        }
      }
      this.tplScope = this.personalCount ? 'personal' : 'public'
      this.tplKeyword = ''
      this.collapsed = {}
      const list = this.scopeList
      this.tplPickId = list.length ? list[0].id : null
    },
    setTplScope(scope) {
      this.tplScope = scope
    },
    toggleCat(cat) {
      this.$set(this.collapsed, cat, !this.collapsed[cat])
    },
    currentItemsFromForm() {
      const state = this.getFormState() || {}
      const code = state.icdCode || ''
      if (!code) return []
      let name = ''
      if (this.resolveDictRow) {
        const d = this.resolveDictRow(code)
        name = d ? d.name : ''
      }
      return [{ code, name }]
    },
    confirmSave() {
      const category = String(this.saveForm.category || '').trim()
      const name = String(this.saveForm.name || '').trim()
      const desc = String(this.saveForm.desc || '').trim()
      if (!category) {
        this.$message.warning('请选择模板分类')
        return
      }
      if (!name) {
        this.$message.warning('请填写模板名称')
        return
      }
      if (hasDiagnosisTemplateName(name)) {
        this.$message.warning('模板名称已存在，请更换名称')
        return
      }
      const state = this.getFormState() || {}
      saveDiagnosisPersonalTemplate({
        name,
        category,
        desc,
        items: this.currentItemsFromForm(),
        basis: String(state.basis || '').trim()
      })
      this.saveVisible = false
      this.$message.success('已存为个人模板：' + name)
    },
    confirmImport(mode) {
      if (!this.tplPicked) {
        this.$message.warning('请选择模板')
        return
      }
      this.importVisible = false
      this.$emit('import', { tpl: this.tplPicked, mode })
      this.$message.success('已引入模板「' + this.tplPicked.name + '」')
    }
  }
}
</script>