<script setup>
import { computed } from 'vue'
import HyTooltip from './HyTooltip.vue'

const props = defineProps({
  content: { type: [String, Number], default: '' },
  disabled: Boolean,
})

const tip = computed(() => {
  if (props.content === '' || props.content == null) return ''
  return String(props.content)
})
</script>

<template>
  <HyTooltip :content="tip" :disabled="disabled || !tip" only-overflow>
    <div class="hy-ellipsis">
      <slot>{{ tip }}</slot>
    </div>
  </HyTooltip>
</template>

<style scoped>
.hy-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  max-width: 100%;
}
</style>
