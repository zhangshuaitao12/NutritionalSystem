<template>
  <div class="assessment-panel" :class="{ 'screen-form-page': mode === 'form' }">
    <template v-if="mode === 'list'">
      <div class="screen-toolbar">
        <div class="ops">
          <button type="button" class="hy-btn hy-btn--primary" @click="openPicker">新增营养评估</button>
        </div>
      </div>
      <div class="hy-table-wrap" v-loading="loading">
        <el-table :data="list" size="small" empty-text="暂无评估记录，可点击「新增营养评估」">
          <el-table-column prop="scaleName" label="评估表" min-width="160" show-overflow-tooltip />
          <el-table-column prop="score" label="分数" width="80">
            <template slot-scope="{ row }"><b>{{ row.score }}</b></template>
          </el-table-column>
          <el-table-column prop="resultText" label="评估结果" min-width="160" show-overflow-tooltip />
          <el-table-column label="风险" width="80">
            <template slot-scope="{ row }">
              <span class="hy-tag" :class="'hy-tag--risk-' + (row.risk || 'low')">{{ riskLabel(row.risk) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="operatorName" label="评估人" width="90" />
          <el-table-column prop="assessedAt" label="评估时间" width="160" />
          <el-table-column label="签名" width="72">
            <template slot-scope="{ row }">
              <el-tag size="mini" :type="isSigned(row) ? 'success' : 'info'">{{ isSigned(row) ? '已签' : '未签' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template slot-scope="{ row }">
              <div class="action-cell">
                <button v-if="!isSigned(row)" type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onSign(row)">签名</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onPrint(row)">打印</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="onVoid(row)">作废</button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>

    <template v-else-if="mode === 'form' && definition">
      <div class="screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="screen-title">{{ definition.name }}</div>
          <div class="screen-hint">{{ definition.refSource || definition.source || '演示量表' }}</div>
        </div>
        <div class="ops">
          <button type="button" class="hy-btn hy-btn--ghost" @click="requestBack">返回</button>
        </div>
      </div>
      <div class="screen-form-layout">
        <div class="screen-form-main">
          <div v-for="section in definition.sections" :key="section.id" class="screen-section">
            <div class="screen-section__title">{{ section.title }}</div>
            <div v-for="item in section.items" :key="item.id" class="screen-item">
              <div class="screen-item__label">{{ item.label }}<i v-if="item.required !== false">*</i></div>
              <div class="screen-item__options">
                <label
                  v-for="opt in item.options"
                  :key="opt.value"
                  class="nrs-option"
                  :class="{ 'is-checked': answers[item.id] === opt.value }"
                  @click.prevent="setAnswer(item.id, opt.value)"
                >
                  <input
                    type="radio"
                    tabindex="-1"
                    :name="'ass-' + item.id"
                    :value="opt.value"
                    :checked="answers[item.id] === opt.value"
                    @change="setAnswer(item.id, opt.value)"
                  />
                  <span class="nrs-option__radio" aria-hidden="true" />
                  <span class="nrs-option__text">{{ opt.label }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        <aside class="screen-score-panel" :class="'risk-' + (live.risk || 'low')">
          <div class="screen-score-panel__body">
            <div class="screen-score-panel__label">评分</div>
            <div class="screen-score-panel__score"><b>{{ live.score }}</b><span>分</span></div>
            <div class="screen-score-panel__label">结论<span class="screen-score-panel__hint">（由总分自动判定）</span></div>
            <div class="screen-score-panel__rules" aria-readonly="true">
              <div
                v-for="rule in (definition.resultRules || [])"
                :key="rule.key || rule.text"
                class="screen-score-rule is-readonly"
                :class="{ 'is-active': live.rule && (live.rule.key === rule.key || live.rule.text === rule.text) }"
              >
                <span v-if="live.rule && (live.rule.key === rule.key || live.rule.text === rule.text)" class="nrs-check">✓</span>
                <span v-else class="screen-score-rule__dot" />
                <span>{{ rule.text || rule.result }}</span>
              </div>
            </div>
          </div>
          <div class="screen-form-actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="requestBack">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submit(false)">确认</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit(true)">签名并提交</button>
          </div>
        </aside>
      </div>
    </template>

    <template v-else-if="mode === 'detail' && current">
      <div class="screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="screen-title">评估详情 · {{ current.scaleName }}</div>
          <div class="screen-hint">{{ current.assessedAt }} · {{ current.operatorName || '-' }}</div>
        </div>
        <div class="ops">
          <button type="button" class="hy-btn hy-btn--ghost" @click="backList">返回</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onPrint(current)">打印</button>
          <button
            v-if="!isSigned(current) && current.status !== 'void'"
            type="button"
            class="hy-btn hy-btn--primary"
            @click="onSign(current)"
          >签名</button>
          <button
            v-if="current.status !== 'void'"
            type="button"
            class="hy-btn hy-btn--ghost hy-btn--danger"
            @click="onVoid(current)"
          >作废</button>
        </div>
      </div>
      <div class="screen-detail-result" :class="'risk-' + (current.risk || 'low')">
        <div><span class="label">总分</span><b>{{ current.score }}</b> 分</div>
        <div class="advice">{{ current.resultText }}</div>
      </div>
      <div class="hy-table-wrap" style="margin-top:12px">
        <el-table :data="detailRows" size="small">
          <el-table-column prop="label" label="条目" min-width="180" />
          <el-table-column prop="optionLabel" label="选择" min-width="200" />
          <el-table-column prop="score" label="得分" width="80" />
        </el-table>
      </div>
    </template>

    <el-dialog title="选择评估量表" :visible.sync="pickerVisible" width="720px" append-to-body destroy-on-close>
      <div class="screen-tpl-grid">
        <button
          v-for="row in catalog"
          :key="row.code"
          type="button"
          class="screen-tpl-card"
          :class="{ 'is-active': picked && picked.code === row.code }"
          @click="picked = row"
          @dblclick="startForm"
        >
          <div class="screen-tpl-card__top">
            <span class="screen-tpl-card__name">{{ row.name }}</span>
            <span class="hy-tag hy-tag--primary screen-tpl-card__type">{{ row.category || '评估' }}</span>
          </div>
          <p class="screen-tpl-card__desc">{{ row.version || '演示' }} · {{ row.contentTier || 'demo' }}</p>
        </button>
        <div v-if="!catalog.length" class="screen-tpl-empty">暂无可用量表</div>
      </div>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="pickerVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" :disabled="!picked" @click="startForm">开始填写</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  getScaleApi,
  listScalesApi,
  listAssessmentsApi,
  signAssessmentApi,
  submitAssessmentApi,
  voidAssessmentApi
} from '@/api'
import { calcScaleScore, riskLabel } from '@/utils/scaleScore'
import { openPrintPreview } from '@/utils/printPreview'

export default {
  name: 'AssessmentPanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      mode: 'list',
      loading: false,
      list: [],
      catalog: [],
      pickerVisible: false,
      picked: null,
      definition: null,
      answers: {},
      current: null,
      detailRows: [],
      submitting: false
    }
  },
  computed: {
    live() {
      return calcScaleScore(this.definition, this.answers)
    },
    dirty() {
      return this.mode === 'form' && Object.keys(this.answers).some((k) => this.answers[k] != null && this.answers[k] !== '')
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) {
          this.mode = 'list'
          this.emitMode()
          this.reload()
        }
      }
    },
    mode() {
      this.emitMode()
    }
  },
  methods: {
    riskLabel,
    isSigned(row) {
      return row && row.status === 'signed'
    },
    emitMode() {
      this.$emit('mode-change', this.mode)
    },
    isFormEditing() {
      return this.mode === 'form'
    },
    guardLeave(onDone) {
      if (this.mode !== 'form') {
        if (onDone) onDone()
        return
      }
      this.$confirm('当前页面有未提交内容，离开后填写将丢失，是否确认离开？', '提示', {
        type: 'warning',
        confirmButtonText: '确认离开',
        cancelButtonText: '取消'
      })
        .then(() => { if (onDone) onDone() })
        .catch(() => {})
    },
    setAnswer(id, value) {
      this.$set(this.answers, id, value)
    },
    async reload() {
      this.loading = true
      try {
        const res = await listAssessmentsApi(this.encounterId)
        this.list = res.data || []
      } finally {
        this.loading = false
      }
    },
    async openPicker() {
      const res = await listScalesApi('assessment')
      this.catalog = res.data || []
      this.picked = null
      this.pickerVisible = true
    },
    async startForm() {
      if (!this.picked) return
      try {
        const res = await getScaleApi(this.picked.code)
        this.definition = res.data
        this.answers = {}
        this.pickerVisible = false
        await this.$nextTick()
        this.mode = 'form'
      } catch (e) {
        this.$message.error('加载量表失败')
      }
    },
    async openDetail(row) {
      const defRes = await getScaleApi(row.scaleCode)
      this.definition = defRes.data
      this.current = row
      this.detailRows = calcScaleScore(defRes.data, row.answers || {}).detail
      this.mode = 'detail'
    },
    backList() {
      this.mode = 'list'
      this.definition = null
      this.answers = {}
      this.current = null
      this.detailRows = []
    },
    requestBack() {
      if (!this.dirty) {
        this.backList()
        return
      }
      this.$confirm('当前评估尚未提交，确认离开？', '提示', { type: 'warning' })
        .then(() => this.backList())
        .catch(() => {})
    },
    async submit(signed) {
      if (!this.definition) return
      for (const section of this.definition.sections || []) {
        for (const item of section.items || []) {
          if (item.required !== false && (this.answers[item.id] == null || this.answers[item.id] === '')) {
            this.$message.warning('请完成必填项：' + item.label)
            return
          }
        }
      }
      this.submitting = true
      try {
        await submitAssessmentApi(this.encounterId, {
          scaleCode: this.definition.code,
          answers: this.answers,
          signed: !!signed
        })
        this.$message.success(signed ? '评估已签名并提交' : '评估已提交')
        this.backList()
        await this.reload()
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    async onPrint(row) {
      if (!row) return
      let rows = this.detailRows
      if (this.mode !== 'detail' || !this.current || this.current.id !== row.id) {
        try {
          const defRes = await getScaleApi(row.scaleCode)
          rows = calcScaleScore(defRes.data, row.answers || {}).detail
        } catch (e) {
          rows = []
        }
      }
      const ok = openPrintPreview({
        title: '营养评估单 · ' + (row.scaleName || ''),
        subtitle: (row.assessedAt || '') + ' · ' + (row.operatorName || '-'),
        fields: [
          { label: '量表', value: row.scaleName },
          { label: '总分', value: row.score + ' 分' },
          { label: '结果', value: row.resultText },
          { label: '风险', value: riskLabel(row.risk) },
          { label: '签名', value: this.isSigned(row) ? '已签名' : '未签名' }
        ],
        table: {
          columns: [
            { key: 'label', label: '条目' },
            { key: 'optionLabel', label: '选择' },
            { key: 'score', label: '得分' }
          ],
          rows: rows || []
        }
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async onSign(row) {
      await signAssessmentApi(row.id)
      this.$message.success('已签名')
      await this.reload()
      if (this.mode === 'detail' && this.current && this.current.id === row.id) {
        this.current = this.list.find((x) => x.id === row.id) || this.current
      }
      this.$emit('changed')
    },
    onVoid(row) {
      this.$confirm('确认作废该评估记录？', '提示', { type: 'warning' })
        .then(async () => {
          await voidAssessmentApi(row.id)
          this.$message.success('已作废')
          if (this.mode === 'detail' && this.current && this.current.id === row.id) {
            this.backList()
          }
          await this.reload()
          this.$emit('changed')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.screen-score-panel__hint {
  margin-left: 4px;
  font-size: 12px;
  font-weight: 400;
  color: var(--hy-color-text-placeholder);
}
.screen-score-rule.is-readonly {
  cursor: default;
  pointer-events: none;
  user-select: none;
}
</style>
