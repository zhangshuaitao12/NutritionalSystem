<script setup>
defineProps({
  title: { type: String, default: '' },
  padded: { type: Boolean, default: true },
})
</script>

<template>
  <section class="hy-panel">
    <header v-if="title || $slots.extra" class="hy-panel__header">
      <h3 class="hy-panel__title">{{ title }}</h3>
      <div class="hy-panel__extra">
        <slot name="extra" />
      </div>
    </header>
    <div class="hy-panel__body" :class="{ 'is-padded': padded }">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.hy-panel {
  background: var(--hy-color-surface);
  border: 1px solid var(--hy-color-border-light);
  border-radius: var(--hy-radius-lg);
  box-shadow: var(--hy-shadow-sm);
}

.hy-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.hy-panel__title {
  font-size: 13px;
  font-weight: 600;
}

.hy-panel__header + .hy-panel__body:not(.is-padded) {
  padding-top: 8px;
}

.hy-panel__body.is-padded {
  padding: 10px 12px;
}
</style>
