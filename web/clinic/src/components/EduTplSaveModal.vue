<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="visible"
    width="480px"
    append-to-body
    custom-class="hy-scroll-dialog"
  >
    <div class="thr-save-tpl-body edu-save-tpl-body">
      <div class="hy-field">
        <span class="hy-field__label"><span class="is-required">*</span>模板分类</span>
        <el-select v-model="saveForm.category" size="small" style="width:100%" placeholder="请选择模板分类">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
      </div>
      <div class="hy-field">
        <span class="hy-field__label"><span class="is-required">*</span>模板名称</span>
        <el-input
          v-model="saveForm.name"
          :maxlength="nameMax"
          show-word-limit
          size="small"
          placeholder="模板名称"
        />
      </div>
      <div class="hy-field">
        <span class="hy-field__label">模板描述</span>
        <el-input
          v-model="saveForm.desc"
          type="textarea"
          :rows="3"
          :maxlength="descMax"
          show-word-limit
          size="small"
          placeholder="模板描述"
        />
      </div>
    </div>
    <div slot="footer" class="hy-modal__footer">
      <button type="button" class="hy-btn hy-btn--ghost" @click="visible = false">取消</button>
      <button type="button" class="hy-btn hy-btn--primary" @click="confirmSave">确定</button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'EduTplSaveModal',
  data() {
    return {
      visible: false,
      dialogTitle: '存为模板',
      categories: [],
      nameMax: 50,
      descMax: 120,
      saveForm: { category: '', name: '', desc: '' },
      onSave: null
    }
  },
  methods: {
    open(opts) {
      const o = opts || {}
      this.dialogTitle = o.title || '存为模板'
      this.categories = o.categories && o.categories.length ? o.categories.slice() : ['个人常用']
      this.nameMax = o.nameMax != null ? o.nameMax : 50
      this.descMax = o.descMax != null ? o.descMax : 120
      const defaultCat = o.defaultCategory || this.categories[0] || ''
      this.saveForm = {
        category: this.categories.indexOf(defaultCat) >= 0 ? defaultCat : this.categories[0],
        name: o.defaultName != null ? String(o.defaultName) : '',
        desc: o.defaultDesc != null ? String(o.defaultDesc) : ''
      }
      this.onSave = typeof o.onSave === 'function' ? o.onSave : null
      this.visible = true
    },
    confirmSave() {
      const name = String(this.saveForm.name || '').trim()
      if (!name) {
        this.$message.warning('请填写模板名称')
        return
      }
      if (!this.saveForm.category) {
        this.$message.warning('请选择模板分类')
        return
      }
      if (this.onSave) {
        const ok = this.onSave({
          name,
          category: this.saveForm.category,
          desc: String(this.saveForm.desc || '').trim()
        })
        if (ok === false) return
      }
      this.visible = false
    }
  }
}
</script>