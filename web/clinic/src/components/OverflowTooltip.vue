<template>
  <el-tooltip
    ref="tip"
    :content="text"
    placement="top"
    effect="dark"
    :open-delay="200"
    :disabled="tipDisabled"
    popper-class="overflow-tooltip-popper"
  >
    <div class="overflow-tooltip" @mouseenter.capture="onEnter" @mouseleave="onLeave">
      <span class="overflow-tooltip__text" :class="textClass">{{ text }}</span>
    </div>
  </el-tooltip>
</template>

<script>
/** 对齐 el-table show-overflow-tooltip（Range 测宽 + capture 先于 tooltip 打开） */
export default {
  name: 'OverflowTooltip',
  props: {
    text: { type: String, default: '' },
    textClass: { type: [String, Array, Object], default: '' },
    popperClass: { type: String, default: '' },
    /** 固定布局表格等场景省略检测不准时，悬停始终展示全文 */
    always: { type: Boolean, default: false }
  },
  data() {
    return { tipDisabled: true }
  },
  watch: {
    text() {
      this.tipDisabled = true
    }
  },
  methods: {
    onEnter(e) {
      const box = e.currentTarget
      const textEl = box.querySelector('.overflow-tooltip__text') || box
      const ellipsed = this.always || this.isEllipsis(textEl, box)
      this.tipDisabled = !ellipsed
      if (ellipsed) {
        this.$nextTick(() => {
          const tip = this.$refs.tip
          if (tip && typeof tip.show === 'function') tip.show()
        })
      }
    },
    onLeave() {
      this.tipDisabled = true
      const tip = this.$refs.tip
      if (tip && typeof tip.hide === 'function') tip.hide()
    },
    isEllipsis(textEl, box) {
      if (!textEl) return false
      if (textEl.scrollWidth > textEl.clientWidth + 1) return true

      const cell = box && box.closest('td, th')
      if (cell) {
        const pad =
          (parseInt(window.getComputedStyle(cell).paddingLeft, 10) || 0) +
          (parseInt(window.getComputedStyle(cell).paddingRight, 10) || 0)
        if (textEl.scrollWidth > cell.clientWidth - pad + 1) return true
      }

      if (!box) return false
      const range = document.createRange()
      range.selectNodeContents(textEl)
      const rangeWidth = range.getBoundingClientRect().width
      const pad =
        (parseInt(window.getComputedStyle(box).paddingLeft, 10) || 0) +
        (parseInt(window.getComputedStyle(box).paddingRight, 10) || 0)
      const limit = box.clientWidth - pad
      if (limit <= 0) return false
      return rangeWidth > limit + 1
    }
  }
}
</script>

<style scoped>
.overflow-tooltip {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.overflow-tooltip__text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<style>
.overflow-tooltip-popper {
  max-width: min(280px, calc(100vw - 24px));
  line-height: 1.45;
  word-break: break-word;
  white-space: normal;
}
</style>