<template>
  <div class="edu-rte edu-rte--fill">
    <div class="edu-rte__toolbar">
      <button type="button" title="加粗" @mousedown.prevent @click="cmd('bold')">B</button>
      <button type="button" title="斜体" @mousedown.prevent @click="cmd('italic')"><i>I</i></button>
      <button type="button" title="无序列表" @mousedown.prevent @click="cmd('insertUnorderedList')">•</button>
      <button type="button" title="有序列表" @mousedown.prevent @click="cmd('insertOrderedList')">1.</button>
      <button type="button" title="插入图片" @mousedown.prevent @click="insertImagePlaceholder">图</button>
    </div>
    <div
      ref="body"
      class="edu-rte__body"
      contenteditable="true"
      :data-placeholder="placeholder"
      @input="onInput"
      @blur="onInput"
    />
  </div>
</template>

<script>
export default {
  name: 'EduContentRte',
  props: {
    value: { type: String, default: '' },
    placeholder: { type: String, default: '请输入宣教内容' }
  },
  watch: {
    value: {
      immediate: true,
      handler(v) {
        this.$nextTick(() => this.syncFromProp(v))
      }
    }
  },
  methods: {
    syncFromProp(v) {
      const el = this.$refs.body
      if (!el) return
      const html = v == null ? '' : String(v)
      if (el.innerHTML !== html) {
        el.innerHTML = html
      }
    },
    onInput() {
      const el = this.$refs.body
      this.$emit('input', el ? el.innerHTML : '')
    },
    cmd(name) {
      document.execCommand(name, false, null)
      this.onInput()
      this.$refs.body && this.$refs.body.focus()
    },
    insertImagePlaceholder() {
      const el = this.$refs.body
      if (!el) return
      el.focus()
      document.execCommand('insertHTML', false, '<p>【图片】</p>')
      this.onInput()
    },
    appendHtml(fragment) {
      const el = this.$refs.body
      if (!el) return
      el.innerHTML = (el.innerHTML || '') + fragment
      this.onInput()
    }
  }
}
</script>