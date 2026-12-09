<script setup>
import HyButton from './HyButton.vue'

const props = defineProps({
  modelValue: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  pageSize: { type: Number, default: 10 },
})

const emit = defineEmits(['update:modelValue'])

const pageCount = () => Math.max(1, Math.ceil(props.total / props.pageSize) || 1)

function go(page) {
  const next = Math.min(Math.max(1, page), pageCount())
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="hy-pagination">
    <span class="hy-pagination__total">共 {{ total }} 条</span>
    <HyButton type="ghost" size="sm" :disabled="modelValue <= 1" @click="go(modelValue - 1)">
      上一页
    </HyButton>
    <span class="hy-pagination__page">{{ modelValue }} / {{ pageCount() }}</span>
    <HyButton
      type="ghost"
      size="sm"
      :disabled="modelValue >= pageCount()"
      @click="go(modelValue + 1)"
    >
      下一页
    </HyButton>
  </div>
</template>

<style scoped>
.hy-pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}

.hy-pagination__total,
.hy-pagination__page {
  font-size: var(--hy-font-size-sm);
  color: var(--hy-color-text-secondary);
}
</style>
