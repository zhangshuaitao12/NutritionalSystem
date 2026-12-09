<script setup>
defineProps({
  type: {
    type: String,
    default: 'default', // default | primary | success | warning | danger | risk-high | risk-mid | risk-low
  },
})
</script>

<template>
  <span class="hy-tag" :class="`hy-tag--${type}`">
    <slot />
  </span>
</template>

<style scoped>
.hy-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: var(--hy-font-size-sm);
  border: 1px solid transparent;
  white-space: nowrap;
}

.hy-tag--default {
  background: var(--hy-color-fill);
  color: var(--hy-color-text-secondary);
  border-color: var(--hy-color-border);
}

.hy-tag--primary,
.hy-tag--success,
.hy-tag--risk-low {
  background: var(--hy-color-primary-soft);
  color: var(--hy-color-primary);
  border-color: var(--hy-color-primary-border);
}

.hy-tag--warning,
.hy-tag--risk-mid {
  background: var(--hy-color-warning-soft);
  color: #b88230;
  border-color: #f5dab1;
}

.hy-tag--danger,
.hy-tag--risk-high {
  background: var(--hy-color-danger-soft);
  color: var(--hy-color-danger);
  border-color: #fbc4c4;
}
</style>
