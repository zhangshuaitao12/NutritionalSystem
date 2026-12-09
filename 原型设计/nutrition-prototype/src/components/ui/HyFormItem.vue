<script setup>
defineProps({
  label: { type: String, default: '' },
  required: Boolean,
  tip: { type: String, default: '' },
  labelWidth: { type: String, default: '96px' },
})
</script>

<template>
  <div class="hy-form-item">
    <label class="hy-form-item__label" :style="{ width: labelWidth }">
      <span v-if="required" class="req">*</span>
      {{ label }}
    </label>
    <div class="hy-form-item__content">
      <slot />
      <p v-if="tip" class="hy-form-item__tip">{{ tip }}</p>
    </div>
  </div>
</template>

<style scoped>
.hy-form-item {
  display: flex;
  align-items: flex-start;
  gap: var(--hy-space-md);
  margin-bottom: var(--hy-space-lg);
}

.hy-form-item__label {
  flex: none;
  padding-top: 7px;
  font-size: var(--hy-font-size-md);
  color: var(--hy-color-text-secondary);
  text-align: right;
  line-height: 1.3;
}

.req {
  color: var(--hy-color-danger);
  margin-right: 2px;
}

.hy-form-item__content {
  flex: 1;
  min-width: 0;
}

.hy-form-item__tip {
  margin-top: 6px;
  font-size: var(--hy-font-size-sm);
  color: var(--hy-color-text-placeholder);
}
</style>
