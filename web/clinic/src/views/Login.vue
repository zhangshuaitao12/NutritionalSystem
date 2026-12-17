<template>
  <div class="login-page">
    <div class="panel">
      <h1>华医汇宇智能营养诊疗系统</h1>
      <p>P0-A · M1 登录 stub（演示账号 liyy / demo）</p>
      <el-form :model="form" @submit.native.prevent="onSubmit">
        <el-form-item label="账号">
          <el-input v-model="form.username" placeholder="liyy / wangyy / admin" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="demo"
            @keyup.enter.native="onSubmit"
          />
        </el-form-item>
        <el-button type="primary" :loading="loading" style="width: 100%" @click="onSubmit">登录</el-button>
      </el-form>
    </div>
  </div>
</template>

<script>
import { loginApi } from '@/api'
import { setAuth } from '@/auth/session'

export default {
  name: 'ClinicLogin',
  data() {
    return {
      loading: false,
      form: {
        username: 'liyy',
        password: 'demo'
      }
    }
  },
  methods: {
    async onSubmit() {
      this.loading = true
      try {
        const res = await loginApi(this.form.username, this.form.password)
        setAuth(res.data.token, res.data.user)
        this.$message.success('欢迎，' + res.data.user.displayName)
        this.$router.replace(this.$route.query.redirect || '/workbench')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 20% 20%, rgba(0, 164, 120, 0.18), transparent 40%),
    radial-gradient(circle at 80% 0%, rgba(15, 47, 40, 0.18), transparent 35%),
    linear-gradient(160deg, #eef7f3, #f7faf9 55%, #e8f1ed);
}
.panel {
  width: 420px;
  padding: 32px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #d9e8e1;
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(15, 47, 40, 0.08);
}
h1 {
  margin: 0 0 8px;
  font-size: 22px;
}
p {
  margin: 0 0 24px;
  color: #5b6b66;
}
</style>
