<template>
  <div class="page">
    <section class="hy-panel">
      <div class="hy-panel__body is-padded">
        <h3 style="margin-bottom:8px">{{ title }}</h3>
        <p class="hy-muted">该模块在原型中有菜单入口，功能将在后续里程碑接入。可先使用「在院患者」完成筛查→评估→诊断→治疗主链路。</p>
        <div style="margin-top:16px">
          <button type="button" class="hy-btn hy-btn--primary" @click="$router.push('/patients-in')">前往在院患者</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'Placeholder',
  computed: {
    title() {
      return this.$route.query.title || this.$route.meta.title || '功能占位'
    }
  }
}
</script>
