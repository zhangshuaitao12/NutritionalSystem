<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="brand">营养系统后台</div>
      <el-menu
        :default-active="$route.path"
        background-color="#001529"
        text-color="#ffffffa6"
        active-text-color="#fff"
        router
      >
        <el-menu-item index="/approval">
          <i class="el-icon-s-check"></i>
          <span slot="title">审批管理</span>
        </el-menu-item>
        <el-submenu index="data">
          <template slot="title">
            <i class="el-icon-document"></i>
            <span>数据管理</span>
          </template>
          <el-menu-item index="/data/screening">营养筛查</el-menu-item>
          <el-menu-item index="/data/diagnosis">营养诊断</el-menu-item>
          <el-menu-item index="/data/setting">营养设定</el-menu-item>
          <el-menu-item index="/data/order">营养医嘱</el-menu-item>
        </el-submenu>
        <el-menu-item index="/warehouse">
          <i class="el-icon-office-building"></i>
          <span slot="title">院区仓库</span>
        </el-menu-item>
        <el-menu-item index="/org">
          <i class="el-icon-share"></i>
          <span slot="title">组织机构</span>
        </el-menu-item>
        <el-menu-item index="/user">
          <i class="el-icon-user"></i>
          <span slot="title">用户管理</span>
        </el-menu-item>
        <el-menu-item index="/role">
          <i class="el-icon-s-custom"></i>
          <span slot="title">角色管理</span>
        </el-menu-item>
        <el-submenu index="system">
          <template slot="title">
            <i class="el-icon-setting"></i>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/dict">字典表管理</el-menu-item>
        </el-submenu>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="title">{{ $route.meta.title || '后台管理' }}</div>
        <div class="user">
          <span>{{ (user && user.realName) || (user && user.username) || '管理员' }}</span>
          <el-button type="text" @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'Layout',
  computed: {
    ...mapState(['user'])
  },
  methods: {
    logout() {
      this.$store.commit('CLEAR_AUTH')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.layout { height: 100%; }
.aside {
  background: #001529;
  min-height: 100vh;
}
.brand {
  height: 56px;
  line-height: 56px;
  text-align: center;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  border-bottom: 1px solid #ffffff1a;
}
.header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}
.title { font-size: 16px; font-weight: 600; color: #1f2d3d; }
.user { display: flex; align-items: center; gap: 12px; color: #606266; }
.main { padding: 16px; }
</style>
