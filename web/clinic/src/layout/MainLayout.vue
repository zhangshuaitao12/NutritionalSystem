<template>
  <div class="layout" :class="{ 'is-collapsed': collapsed }">
    <aside class="sider">
      <div class="sider__brand">
        <div class="logo">华医</div>
        <div class="brand-text">
          <strong>华医汇宇</strong>
          <span>智能营养诊疗</span>
        </div>
      </div>
      <nav class="sider__nav">
        <el-scrollbar class="sider__nav-scroll">
          <div
            v-for="group in menuGroups"
            :key="group.key"
            class="menu-group"
            :class="{ 'has-active': isGroupActive(group) }"
          >
            <template v-if="group.children">
              <button
                type="button"
                class="menu-item menu-item--group"
                :class="{ 'has-active': isGroupActive(group) }"
                @click="toggleGroup(group.key)"
              >
                <span class="menu-icon">{{ iconGlyph(group.icon) }}</span>
                <span class="menu-title">{{ group.title }}</span>
                <span v-if="group.badge" class="menu-badge">{{ group.badge }}</span>
                <span class="menu-arrow" :class="{ open: openKeys.indexOf(group.key) >= 0 }">▾</span>
              </button>
              <div
                class="submenu"
                :style="collapsed ? null : { display: openKeys.indexOf(group.key) >= 0 ? 'block' : 'none' }"
              >
                <div class="submenu-pop-title">{{ group.title }}</div>
                <a
                  v-for="child in group.children"
                  :key="child.key"
                  class="submenu-item"
                  :class="{ 'is-active': activePage === child.page }"
                  href="javascript:;"
                  @click.prevent="goItem(child)"
                >{{ child.title }}</a>
              </div>
            </template>
            <a
              v-else
              class="menu-item"
              :class="{ 'is-active': activePage === group.page }"
              href="javascript:;"
              @click.prevent="goItem(group)"
            >
              <span class="menu-icon">{{ iconGlyph(group.icon) }}</span>
              <span class="menu-title">{{ group.title }}</span>
            </a>
          </div>
        </el-scrollbar>
      </nav>
    </aside>

    <div class="main">
      <header class="header">
        <button type="button" class="header__fold" title="折叠侧栏" @click="collapsed = !collapsed">☰</button>
        <div class="header__right">
          <button type="button" class="icon-btn" title="消息">✉<i class="dot">3</i></button>
          <button type="button" class="ai-btn">智能助手</button>
          <label class="search">
            <span>⌕</span>
            <input placeholder="患者 / 医嘱" @keyup.enter="onSearch" />
            <kbd>Ctrl K</kbd>
          </label>
          <button type="button" class="dept-btn">当前科室 · 营养科</button>
          <div class="user">
            <span class="avatar">{{ avatarText }}</span>
            <span>营养师·{{ userName }}</span>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="logout">退出</button>
          </div>
        </div>
      </header>

      <div class="tabbar">
        <div
          v-for="t in tabs"
          :key="t.page"
          class="tab"
          :class="{ 'is-active': t.page === activePage }"
          @click="activateTab(t)"
        >
          <span>{{ t.title }}</span>
          <i
            v-if="t.page !== 'workbench'"
            class="tab-close"
            @click.stop="closeTab(t.page)"
          >×</i>
        </div>
      </div>

      <div class="content" :class="{ 'is-detail': isDetail }">
        <el-scrollbar v-if="!isDetail && !isFillPage" class="content-scroll">
          <div class="content-scroll__view">
            <router-view />
          </div>
        </el-scrollbar>
        <router-view v-else />
      </div>
    </div>
  </div>
</template>

<script>
import { clearAuth, getUser } from '@/auth/session'
import { findMenuByPage, menuGroups, routeForItem } from '@/config/menu'

const TABS_KEY = 'hy-opened-tabs'
const COLLAPSE_KEY = 'hy-sider-collapsed'
const OPEN_KEY = 'hy-menu-open'
const DEFAULT_TAB = { page: 'workbench', title: '工作站', path: '/workbench' }

export default {
  name: 'MainLayout',
  data() {
    return {
      menuGroups,
      collapsed: localStorage.getItem(COLLAPSE_KEY) === '1',
      openKeys: this.loadOpenKeys(),
      tabs: this.loadTabs()
    }
  },
  computed: {
    userName() {
      const user = getUser()
      return (user && user.displayName) || '演示'
    },
    avatarText() {
      return (this.userName || '营').slice(0, 1)
    },
    isDetail() {
      return this.$route.name === 'patient-detail'
    },
    /* 自填满高度、内部滚动的页面，不用外层 content-scroll */
    isFillPage() {
      const n = this.$route.name
      return n === 'patients-in' || n === 'patients-out' || n === 'patients-group' || n === 'patients-group-mgmt' || n === 'workbench' || n === 'patient-detail'
    },
    activePage() {
      if (this.isDetail) {
        return (this.$route.query || {}).from === 'out' ? 'patients-out' : 'patients-in'
      }
      if (this.$route.name === 'placeholder') return this.$route.params.page
      if (this.$route.name === 'workbench') return 'workbench'
      if (this.$route.name === 'patients-in') return 'patients-in'
      return (this.$route.meta && this.$route.meta.page) || ''
    }
  },
  watch: {
    collapsed(v) {
      localStorage.setItem(COLLAPSE_KEY, v ? '1' : '0')
    },
    '$route': {
      immediate: true,
      handler() {
        this.ensureCurrentTab()
        this.ensureActiveMenuOpen()
      }
    }
  },
  methods: {
    iconGlyph(name) {
      const map = {
        home: '⌂',
        search: '⌕',
        inpatient: '🏥',
        outpatient: '👤',
        medical: '✚',
        approve: '✓',
        billing: '¥',
        prepare: '⚗',
        delivery: '🚚',
        maternity: '🤰',
        disease: '♥',
        qc: '☑',
        stats: '▤',
        goods: '📦',
        settings: '⚙'
      }
      return map[name] || '•'
    },
    loadOpenKeys() {
      try {
        return JSON.parse(localStorage.getItem(OPEN_KEY) || '["inpatient"]')
      } catch (e) {
        return ['inpatient']
      }
    },
    saveOpenKeys() {
      localStorage.setItem(OPEN_KEY, JSON.stringify(this.openKeys))
    },
    loadTabs() {
      try {
        const list = JSON.parse(localStorage.getItem(TABS_KEY) || 'null')
        if (!list || !list.length) return [Object.assign({}, DEFAULT_TAB)]
        return list
      } catch (e) {
        return [Object.assign({}, DEFAULT_TAB)]
      }
    },
    saveTabs() {
      localStorage.setItem(TABS_KEY, JSON.stringify(this.tabs))
    },
    isGroupActive(group) {
      if (group.page === this.activePage) return true
      return (group.children || []).some((c) => c.page === this.activePage)
    },
    toggleGroup(key) {
      if (this.collapsed) return
      const i = this.openKeys.indexOf(key)
      if (i >= 0) this.openKeys.splice(i, 1)
      else this.openKeys.push(key)
      this.saveOpenKeys()
    },
    ensureActiveMenuOpen() {
      const hit = findMenuByPage(this.activePage)
      if (!hit || !hit.group || !hit.group.children) return
      if (this.openKeys.indexOf(hit.group.key) < 0) {
        this.openKeys.push(hit.group.key)
        this.saveOpenKeys()
      }
    },
    ensureCurrentTab() {
      const page = this.activePage || 'workbench'
      const hit = findMenuByPage(page)
      const title = hit ? hit.item.title : (this.$route.meta && this.$route.meta.title) || '页面'
      const path = this.isDetail
        ? '/patients-in'
        : this.$route.fullPath.startsWith('/placeholder')
          ? this.$route.fullPath
          : (hit && hit.item.route) || this.$route.path
      if (!this.tabs.some((t) => t.page === page)) {
        this.tabs.push({ page, title: page === 'workbench' ? '工作站' : title, path })
      } else {
        this.tabs = this.tabs.map((t) => (t.page === page ? { ...t, title: page === 'workbench' ? '工作站' : title, path } : t))
      }
      this.saveTabs()
    },
    goItem(item) {
      const target = routeForItem(item)
      if (typeof target === 'string') this.$router.push(target)
      else this.$router.push(target)
    },
    activateTab(t) {
      if (t.path) this.$router.push(t.path)
      else if (t.page === 'workbench') this.$router.push('/workbench')
      else if (t.page === 'patients-in') this.$router.push('/patients-in')
      else this.$router.push({ path: '/placeholder/' + t.page, query: { title: t.title } })
    },
    closeTab(page) {
      if (page === 'workbench') return
      const idx = this.tabs.findIndex((t) => t.page === page)
      if (idx < 0) return
      this.tabs.splice(idx, 1)
      if (!this.tabs.length) this.tabs = [Object.assign({}, DEFAULT_TAB)]
      this.saveTabs()
      if (this.activePage === page) {
        const next = this.tabs[Math.max(0, idx - 1)] || this.tabs[0]
        this.activateTab(next)
      }
    },
    onSearch(e) {
      const q = (e.target.value || '').trim()
      if (!q) return
      this.$router.push({ path: '/patients-in', query: { keyword: q } })
    },
    logout() {
      clearAuth()
      this.$router.replace({ name: 'login' })
    }
  }
}
</script>
