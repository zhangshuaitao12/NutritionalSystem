<script setup>
import { computed } from 'vue'
import { iconPaths } from './icons'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 16 },
  color: { type: String, default: 'currentColor' },
})

const path = computed(() => iconPaths[props.name] || iconPaths.info)
const box = computed(() => `${Number(props.size) || 16}px`)
</script>

<template>
  <svg
    class="hy-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="box"
    :height="box"
    :fill="color"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="path" />
  </svg>
</template>

<style scoped>
.hy-icon {
  display: inline-block;
  vertical-align: -0.15em;
  flex: none;
  overflow: hidden;
}
</style>
