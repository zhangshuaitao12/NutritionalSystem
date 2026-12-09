<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HyIcon } from '../components/ui'
import { menuGroups, findMenuByPath } from '../config/menu'

const route = useRoute()
const router = useRouter()

const collapsed = ref(false)
const openKeys = ref(['inpatient'])
const openedTabs = ref([
  { path: '/workbench', title: '工作站' },
])

/** 收起态 hover 浮层 */
const hoverKey = ref(null)
const flyoutStyle = ref({ top: '0px', left: '0px' })
let leaveTimer = null

const activePath = computed(() => route.path)

/** 页签高亮：患者详情归属在院患者，不单独开标签 */
const activeTabPath = computed(() => {
  if (route.name === 'patient-detail') return '/patients/in'
  return route.path
})

const hoverGroup = computed(() => menuGroups.find((g) => g.key === hoverKey.value) || null)

watch(
  () => route.fullPath,
  () => {
    // 患者详情：不新增标签页，仅保持「在院患者」页签与菜单展开
    if (route.name === 'patient-detail') {
      if (!openedTabs.value.some((t) => t.path === '/patients/in')) {
        openedTabs.value.push({ path: '/patients/in', title: '在院患者' })
      }
      if (!openKeys.value.includes('inpatient')) openKeys.value.push('inpatient')
      return
    }

    const hit = findMenuByPath(route.path)
    if (!hit) return
    const title = hit.item.title
    const path = hit.item.path
    if (!path) return
    if (!openedTabs.value.some((t) => t.path === path)) {
      openedTabs.value.push({ path, title })
    }
    if (hit.group?.children && !openKeys.value.includes(hit.group.key)) {
      openKeys.value.push(hit.group.key)
    }
  },
  { immediate: true },
)

watch(collapsed, (val) => {
  if (!val) clearHover()
})

function isGroupActive(group) {
  if (group.path) return activePath.value === group.path
  if (group.key === 'inpatient' && route.name === 'patient-detail') return true
  return !!group.children?.some((c) => c.path === activePath.value)
}

function isMenuActive(path) {
  if (route.name === 'patient-detail' && path === '/patients/in') return true
  return activePath.value === path
}

function toggleGroup(key) {
  if (collapsed.value) return
  const i = openKeys.value.indexOf(key)
  if (i >= 0) openKeys.value.splice(i, 1)
  else openKeys.value.push(key)
}

function go(path) {
  if (!path) return
  clearHover()
  router.push(path)
}

function clearHover() {
  hoverKey.value = null
  if (leaveTimer) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }
}

function onGroupEnter(group, e) {
  if (!collapsed.value || !group.children?.length) return
  if (leaveTimer) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }
  const rect = e.currentTarget.getBoundingClientRect()
  const approxHeight = 36 + group.children.length * 30
  const top = Math.min(rect.top, window.innerHeight - approxHeight - 8)
  flyoutStyle.value = {
    top: `${Math.max(8, top)}px`,
    left: `${rect.right + 6}px`,
  }
  hoverKey.value = group.key
}

function onGroupLeave() {
  if (!collapsed.value) return
  leaveTimer = setTimeout(() => {
    hoverKey.value = null
  }, 120)
}

function onFlyoutEnter() {
  if (leaveTimer) {
    clearTimeout(leaveTimer)
    leaveTimer = null
  }
}

function onFlyoutLeave() {
  leaveTimer = setTimeout(() => {
    hoverKey.value = null
  }, 120)
}

function closeTab(tab, e) {
  e.stopPropagation()
  const idx = openedTabs.value.findIndex((t) => t.path === tab.path)
  if (idx < 0) return
  const isActive = tab.path === route.path
  openedTabs.value.splice(idx, 1)
  if (!openedTabs.value.length) {
    openedTabs.value.push({ path: '/workbench', title: '工作站' })
    router.push('/workbench')
    return
  }
  if (isActive) {
    const next = openedTabs.value[Math.max(0, idx - 1)]
    router.push(next.path)
  }
}
</script>

<template>
  <div class="layout" :class="{ 'is-collapsed': collapsed }">
    <aside class="sider">
      <div class="sider__brand">
        <div class="logo">HY</div>
        <div v-if="!collapsed" class="brand-text">
          <strong>华医汇宇</strong>
          <span>智能营养诊疗</span>
        </div>
      </div>

      <nav class="sider__nav">
        <div
          v-for="group in menuGroups"
          :key="group.key"
          class="menu-group"
          :class="{ 'is-flyout-open': collapsed && hoverKey === group.key }"
          @mouseenter="onGroupEnter(group, $event)"
          @mouseleave="onGroupLeave"
        >
          <button
            v-if="!group.children"
            type="button"
            class="menu-item"
            :class="{ 'is-active': isMenuActive(group.path) }"
            :title="collapsed ? group.title : undefined"
            @click="go(group.path)"
          >
            <span class="menu-icon">
              <HyIcon :name="group.icon" :size="16" />
            </span>
            <span v-if="!collapsed" class="menu-title">{{ group.title }}</span>
            <span v-if="!collapsed && group.badge" class="menu-badge">{{ group.badge }}</span>
          </button>

          <template v-else>
            <button
              type="button"
              class="menu-item menu-item--group"
              :class="{
                'is-open': openKeys.includes(group.key),
                'has-active': isGroupActive(group),
              }"
              :title="collapsed ? group.title : undefined"
              @click="toggleGroup(group.key)"
            >
              <span class="menu-icon">
                <HyIcon :name="group.icon" :size="16" />
              </span>
              <span v-if="!collapsed" class="menu-title">{{ group.title }}</span>
              <span v-if="!collapsed && group.badge" class="menu-badge">{{ group.badge }}</span>
              <span
                v-if="!collapsed"
                class="menu-arrow"
                :class="{ open: openKeys.includes(group.key) }"
              >
                <HyIcon name="chevronDown" :size="14" />
              </span>
            </button>
            <div v-show="!collapsed && openKeys.includes(group.key)" class="submenu">
              <button
                v-for="child in group.children"
                :key="child.key"
                type="button"
                class="submenu-item"
                :class="{ 'is-active': isMenuActive(child.path) }"
                @click="go(child.path)"
              >
                {{ child.title }}
              </button>
            </div>
          </template>
        </div>
      </nav>

      <button class="sider__fold" type="button" @click="collapsed = !collapsed">
        <HyIcon :name="collapsed ? 'menuUnfold' : 'menuFold'" :size="14" />
        <span v-if="!collapsed">{{ collapsed ? '展开菜单' : '收起菜单' }}</span>
      </button>
    </aside>

    <!-- 收起态二级菜单浮层 -->
    <Teleport to="body">
      <div
        v-if="collapsed && hoverGroup?.children?.length"
        class="menu-flyout"
        :style="flyoutStyle"
        @mouseenter="onFlyoutEnter"
        @mouseleave="onFlyoutLeave"
      >
        <div class="menu-flyout__title">
          <span>{{ hoverGroup.title }}</span>
          <em v-if="hoverGroup.badge">{{ hoverGroup.badge }}</em>
        </div>
        <button
          v-for="child in hoverGroup.children"
          :key="child.key"
          type="button"
          class="menu-flyout__item"
          :class="{ 'is-active': isMenuActive(child.path) }"
          @click="go(child.path)"
        >
          {{ child.title }}
        </button>
      </div>
    </Teleport>

    <div class="main">
      <header class="header">
        <div class="header__right">
          <button class="icon-btn" type="button" title="消息">
            <HyIcon name="bell" :size="16" />
            <em class="dot">3</em>
          </button>
          <button class="ai-btn" type="button">
            <HyIcon name="ai" :size="14" />
            智能助手
          </button>
          <div class="search">
            <HyIcon name="search" :size="14" color="var(--hy-color-text-placeholder)" />
            <input placeholder="搜索患者 / 医嘱" />
            <kbd>Ctrl K</kbd>
          </div>
          <button class="dept-btn" type="button">
            当前科室：营养科
            <HyIcon name="chevronDown" :size="14" />
          </button>
          <div class="user">
            <span class="avatar"><HyIcon name="user" :size="14" /></span>
            <span>营养师·演示</span>
          </div>
        </div>
      </header>

      <div class="tabbar">
        <button
          v-for="tab in openedTabs"
          :key="tab.path"
          type="button"
          class="tab"
          :class="{ 'is-active': activeTabPath === tab.path }"
          @click="go(tab.path)"
        >
          <span>{{ tab.title }}</span>
          <i class="tab-close" @click="closeTab(tab, $event)">
            <HyIcon name="close" :size="12" />
          </i>
        </button>
      </div>

      <section class="content">
        <RouterView />
      </section>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  min-width: var(--hy-page-min-width);
  min-height: 100vh;
  background: var(--hy-color-bg);
}

.sider {
  width: 200px;
  flex: none;
  background: #fff;
  color: var(--hy-color-text);
  border-right: 1px solid var(--hy-color-border-light);
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 20;
  transition: width 0.2s ease;
}

.is-collapsed .sider {
  width: 56px;
}

.sider__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 10px;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.logo {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--hy-color-primary);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 11px;
  flex: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.brand-text strong {
  font-size: 13px;
  color: var(--hy-color-text);
}

.brand-text span {
  font-size: 10px;
  color: var(--hy-color-text-secondary);
}

.sider__nav {
  flex: 1;
  overflow: auto;
  padding: 6px 6px 44px;
}

.menu-item,
.submenu-item {
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 8px;
  border-radius: 6px;
  margin-bottom: 1px;
  color: var(--hy-color-text);
}

.is-collapsed .menu-item {
  justify-content: center;
  padding: 0;
}

.menu-item:hover,
.submenu-item:hover {
  background: var(--hy-color-fill);
}

.menu-item.is-active {
  background: var(--hy-color-primary);
  color: #fff;
}

.menu-item.has-active:not(.is-active),
.menu-group.is-flyout-open .menu-item--group {
  color: var(--hy-color-primary);
  font-weight: 600;
  background: var(--hy-color-primary-soft);
}

.menu-icon {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  opacity: 0.88;
}

.menu-title {
  flex: 1;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.menu-badge {
  font-size: 10px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--hy-color-primary-soft);
  color: var(--hy-color-primary);
  line-height: 16px;
}

.menu-arrow {
  display: inline-flex;
  color: var(--hy-color-text-placeholder);
  transition: transform 0.15s ease;
}

.menu-arrow.open {
  transform: rotate(180deg);
  color: var(--hy-color-primary);
}

.submenu {
  padding: 0 0 4px 22px;
}

.submenu-item {
  display: block;
  min-height: 30px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-bottom: 1px;
  line-height: 30px;
}

.submenu-item.is-active {
  background: var(--hy-color-primary-soft);
  color: var(--hy-color-primary);
  font-weight: 600;
}

.sider__fold {
  position: absolute;
  left: 6px;
  right: 6px;
  bottom: 8px;
  height: 28px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  background: #fff;
  color: var(--hy-color-text-secondary);
  cursor: pointer;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.sider__fold:hover {
  color: var(--hy-color-primary);
  border-color: var(--hy-color-primary-border);
}

.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 12px;
  height: 44px;
  background: #fff;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.tabbar {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: auto;
  padding: 4px 12px;
  min-height: 34px;
  background: #fff;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-fill);
  border-radius: 4px;
  padding: 2px 6px 2px 8px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  cursor: pointer;
  white-space: nowrap;
}

.tab.is-active {
  background: var(--hy-color-primary-soft);
  border-color: var(--hy-color-primary-border);
  color: var(--hy-color-primary);
  font-weight: 600;
}

.tab-close {
  font-style: normal;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  line-height: 1;
  font-size: 12px;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.08);
}

.header__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.icon-btn,
.dept-btn,
.ai-btn {
  border: 0;
  cursor: pointer;
  font: inherit;
}

.icon-btn {
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--hy-color-fill);
  font-size: 12px;
}

.icon-btn .dot {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--hy-color-danger);
  color: #fff;
  font-size: 10px;
  font-style: normal;
  display: grid;
  place-items: center;
  padding: 0 3px;
}

.ai-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  background: var(--hy-color-primary);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--hy-color-border);
  border-radius: 6px;
  background: #fff;
  min-width: 168px;
}

.search input {
  border: 0;
  outline: none;
  width: 100%;
  font-size: 12px;
  background: transparent;
}

.search kbd {
  font-size: 10px;
  color: var(--hy-color-text-placeholder);
  background: var(--hy-color-fill);
  border-radius: 3px;
  padding: 0 4px;
}

.dept-btn {
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  background: var(--hy-color-fill);
  color: var(--hy-color-text-secondary);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.user {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--hy-color-primary-soft);
  color: var(--hy-color-primary);
  display: grid;
  place-items: center;
}

.content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 10px 12px;
}
</style>

<style>
/* 浮层挂到 body，需非 scoped */
.menu-flyout {
  position: fixed;
  z-index: 2000;
  min-width: 168px;
  max-height: calc(100vh - 16px);
  overflow: auto;
  padding: 6px;
  background: #fff;
  border: 1px solid var(--hy-color-border-light, #e8efeb);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(31, 42, 36, 0.12);
}

.menu-flyout__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--hy-color-text, #1f2a24);
  border-bottom: 1px solid var(--hy-color-border-light, #e8efeb);
  margin-bottom: 4px;
}

.menu-flyout__title em {
  font-style: normal;
  font-size: 10px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
  line-height: 16px;
}

.menu-flyout__item {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  min-height: 30px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--hy-color-text-secondary, #5b6b63);
  cursor: pointer;
  line-height: 30px;
}

.menu-flyout__item:hover {
  background: var(--hy-color-fill, #f5f8f6);
  color: var(--hy-color-primary, #00a478);
}

.menu-flyout__item.is-active {
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
  font-weight: 600;
}
</style>
