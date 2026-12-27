<template>
  <div v-if="task" class="consult-apply-sheet">
    <div class="hy-field-grid consult-apply-grid">
      <label class="hy-field">
        <span class="hy-field__label">会诊类型</span>
        <span class="hy-input hy-input--block is-readonly">
          <input :value="task.consultType || '-'" readonly />
        </span>
      </label>
      <label class="hy-field">
        <span class="hy-field__label">请求会诊时间</span>
        <span class="hy-input hy-input--block is-readonly">
          <input :value="formatConsultDt(task.reqDate)" readonly />
        </span>
      </label>
      <label class="hy-field">
        <span class="hy-field__label">请求会诊科室</span>
        <span class="hy-input hy-input--block is-readonly">
          <input :value="task.reqDept || '-'" readonly />
        </span>
      </label>
      <label class="hy-field">
        <span class="hy-field__label">请求会诊人</span>
        <span class="hy-input hy-input--block is-readonly">
          <input :value="task.reqDoctor || '-'" readonly />
        </span>
      </label>
      <label class="hy-field">
        <span class="hy-field__label">被邀会诊科室</span>
        <span class="hy-input hy-input--block is-readonly">
          <input :value="task.invitedDept || '-'" readonly />
        </span>
      </label>
    </div>
    <div class="diag-detail-block">
      <h4>会诊目的</h4>
      <p class="diag-detail-text">{{ task.purpose || '-' }}</p>
    </div>
    <div class="diag-detail-block">
      <h4>病情摘要</h4>
      <p class="diag-detail-text">{{ caseSummaryText }}</p>
    </div>
  </div>
</template>

<script>
import { formatConsultDt, taskCaseSummary } from '@/utils/consultApply'

export default {
  name: 'ConsultApplySheet',
  props: {
    task: { type: Object, default: null }
  },
  computed: {
    caseSummaryText() {
      return taskCaseSummary(this.task)
    }
  },
  methods: {
    formatConsultDt
  }
}
</script>

<style scoped>
.consult-apply-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  margin-bottom: 12px;
}
.diag-detail-block h4 {
  font-size: 13px;
  margin: 0 0 6px;
  font-weight: 600;
}
.diag-detail-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}
</style>