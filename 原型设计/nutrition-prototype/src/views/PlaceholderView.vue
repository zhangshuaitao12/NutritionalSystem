<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { HyPanel, HyButton } from '../components/ui'
import { findMenuByPath } from '../config/menu'

const route = useRoute()
const hit = computed(() => findMenuByPath(route.path))
const title = computed(() => hit.value?.item?.title || route.meta.title || '功能页')
</script>

<template>
  <div>
    <HyPanel :title="title">
      <p class="tip">该模块页面壳已挂载，后续在此补静态原型内容。</p>
      <p class="path">路由：{{ route.path }}</p>
      <div style="margin-top: 12px">
        <RouterLink to="/workbench">
          <HyButton type="secondary">返回工作台</HyButton>
        </RouterLink>
      </div>
    </HyPanel>
  </div>
</template>

<style scoped>
.tip {
  color: var(--hy-color-text-secondary);
}

.path {
  margin-top: 8px;
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
}
</style>
