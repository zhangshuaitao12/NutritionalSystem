<template>
  <div class="login-page">
    <div class="panel">
      <h1>营养系统后台管理</h1>
      <p>安全管理员工作台</p>
      <el-form ref="form" :model="form" :rules="rules" @keyup.enter.native="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" prefix-icon="el-icon-user" placeholder="用户名" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" prefix-icon="el-icon-lock" show-password placeholder="密码" />
        </el-form-item>
        <el-button type="primary" class="btn" :loading="loading" @click="handleLogin">登录</el-button>
      </el-form>
      <div class="tip">默认账号：admin / admin123</div>
    </div>
  </div>
</template>

<script>
import { login } from '../../api'

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      form: { username: 'admin', password: 'admin123' },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      }
    }
  },
  methods: {
    handleLogin() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        this.loading = true
        try {
          const res = await login(this.form)
          this.$store.commit('SET_AUTH', {
            token: res.data.token,
            user: {
              userId: res.data.userId,
              username: res.data.username,
              realName: res.data.realName,
              roles: res.data.roles
            }
          })
          this.$router.push('/')
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f3d3e 0%, #1a6b6c 45%, #c8e6e0 100%);
}
.panel {
  width: 380px;
  padding: 36px 32px 28px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 8px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
}
.panel h1 {
  margin: 0;
  font-size: 24px;
  color: #123;
  text-align: center;
}
.panel p {
  margin: 8px 0 28px;
  text-align: center;
  color: #8090a0;
}
.btn { width: 100%; }
.tip { margin-top: 16px; text-align: center; color: #909399; font-size: 12px; }
</style>
