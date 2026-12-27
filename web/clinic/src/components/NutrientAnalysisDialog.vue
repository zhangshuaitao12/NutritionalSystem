<template>
  <el-dialog
    title="营养分析"
    :visible.sync="innerVisible"
    width="1180px"
    append-to-body
    custom-class="thr-ana-dialog"
    top="5vh"
    @open="onDialogOpen"
  >
    <div class="thr-ana-body">
      <div class="thr-ana-toolbar">
        <div class="thr-ana-tabs">
          <button type="button" :class="{ 'is-active': analysisTab === 'detail' }" @click="analysisTab = 'detail'">营养素明细分析</button>
          <button type="button" :class="{ 'is-active': analysisTab === 'macro' }" @click="analysisTab = 'macro'">三大营养素占比分析</button>
          <button type="button" :class="{ 'is-active': analysisTab === 'meal' }" @click="analysisTab = 'meal'">餐次供能比</button>
        </div>
        <div class="thr-ana-scope">
          <label v-if="fromCreate" class="hy-radio hy-radio--inline" :class="{ 'is-checked': analysisScope === 'rx' }">
            <input v-model="analysisScope" type="radio" name="thr-ana-scope-edu" value="rx" />
            <span class="hy-radio__dot" /><span class="hy-radio__text">当前处方分析</span>
          </label>
          <label class="hy-radio hy-radio--inline" :class="{ 'is-checked': analysisScope === 'type' }">
            <input v-model="analysisScope" type="radio" name="thr-ana-scope-edu" value="type" />
            <span class="hy-radio__dot" /><span class="hy-radio__text">{{ '当前' + analysisTypeLabel + '分析' }}</span>
          </label>
          <label class="hy-radio hy-radio--inline" :class="{ 'is-checked': analysisScope === 'overall' }">
            <input v-model="analysisScope" type="radio" name="thr-ana-scope-edu" value="overall" />
            <span class="hy-radio__dot" /><span class="hy-radio__text">整体营养素分析</span>
          </label>
        </div>
      </div>
      <div class="thr-ana-content" :key="'ana-' + analysisScope + '-' + analysisTab + '-' + analysisChannel">
        <div v-if="analysisTab === 'detail'" class="thr-ana-scroll">
          <table class="hy-table thr-ana-table">
            <thead>
              <tr v-if="analysisScopeKey === 'all'">
                <th>元素分类</th><th>元素名称</th><th>肠内合计摄入</th><th>肠外合计摄入</th><th>膳食合计摄入</th>
                <th>总摄入</th><th>总设定</th><th>参考范围</th><th>还需摄入量</th>
              </tr>
              <tr v-else>
                <th>元素分类</th><th>元素名称</th><th>{{ analysisIntakeCol }}</th><th>{{ analysisTypeLabel }}设定值</th>
                <th>参考范围</th><th>还需摄入量</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in analysisDetailRows" :key="'d-' + analysisScopeKey + '-' + idx + '-' + row.mode">
                <td v-if="row.catRowspan" class="thr-ana-catcell" :rowspan="row.catRowspan">{{ row.cat }}</td>
                <td>{{ row.name }}</td>
                <template v-if="row.mode === 'overall'">
                  <td>{{ row.en }}</td><td>{{ row.pn }}</td><td>{{ row.di }}</td>
                  <td :class="row.gotMark.cls">{{ row.got }}<i v-if="row.gotMark.arrow" class="thr-ana-arrow">{{ row.gotMark.arrow }}</i></td>
                  <td>{{ row.set }}</td><td>{{ row.range }}</td><td :class="row.remainCls">{{ row.remain }}</td>
                </template>
                <template v-else>
                  <td :class="row.gotMark.cls">{{ row.got }}<i v-if="row.gotMark.arrow" class="thr-ana-arrow">{{ row.gotMark.arrow }}</i></td>
                  <td>{{ row.set }}</td><td>{{ row.range }}</td><td :class="row.remainCls">{{ row.remain }}</td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-else-if="analysisTab === 'macro'"
          :key="'macro-panel-' + analysisScope + '-' + analysisChannel"
          class="thr-ana-panel thr-ana-macro"
        >
          <div class="thr-ana-macro__table-wrap">
            <table class="hy-table thr-ana-macro-table">
              <thead>
                <tr><th>元素名称</th><th>{{ analysisMacroPanel.colLabel }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="it in analysisMacroPanel.items" :key="it.key + '-' + analysisScope + '-' + it.grams">
                  <td>{{ it.name }}</td>
                  <td>{{ it.grams }}{{ it.unit }} , {{ it.kcal }}kcal</td>
                </tr>
              </tbody>
              <tfoot v-if="analysisMacroPanel.intakeEnergy != null">
                <tr>
                  <td>摄入热量合计</td>
                  <td><b>{{ analysisMacroPanel.intakeEnergy }}</b> kcal</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p v-if="analysisMacroPanel.scopeHint" class="thr-ana-scope-hint">{{ analysisMacroPanel.scopeHint }}</p>
          <div :key="analysisMacroPanel.chartKey" v-html="analysisMacroPanel.donutHtml" />
        </div>
        <template v-else-if="analysisTab === 'meal'">
          <div v-if="!analysisMealPanel.total" :key="'meal-empty-' + analysisScope" class="thr-ana-panel thr-ana-empty">暂无餐次能量数据</div>
          <div v-else :key="'meal-panel-' + analysisScope + '-' + analysisChannel" class="thr-ana-panel thr-ana-meal">
            <p v-if="analysisMealPanel.scopeHint" class="thr-ana-scope-hint thr-ana-scope-hint--meal">{{ analysisMealPanel.scopeHint }}</p>
            <div class="thr-ana-meal__total">合计能量 <b>{{ analysisMealPanel.total }}</b> kcal</div>
            <div
              v-for="m in analysisMealPanel.rows"
              :key="analysisScope + '-' + m.meal + '-' + m.kcal"
              class="thr-ana-meal-row"
            >
              <div class="thr-ana-meal-row__label">{{ m.meal }}</div>
              <div class="thr-ana-meal-row__track"><span :style="{ width: m.barWidth + '%' }" /></div>
              <div class="thr-ana-meal-row__vals"><b>{{ m.kcal }}</b> kcal · {{ m.pct }}%</div>
            </div>
          </div>
        </template>
      </div>
    </div>
    <div slot="footer">
      <button type="button" class="hy-btn hy-btn--primary" @click="innerVisible = false">关闭</button>
    </div>
  </el-dialog>
</template>

<script>
import { sumNutrients } from '@/utils/nutrientTotals'
import { dietPlanAverageIntake, dietPlanAverageMealEnergy } from '@/utils/therapyOrderSnap'
import {
  buildAnalysisContext,
  buildDetailTableRows,
  aggregateActiveOrders,
  aggregateMealMap,
  buildMacroDonutSvg,
  buildMacroItemsFromIntake,
  buildMealRows,
  macroMealIntakeFromOrders,
  mealMapByAnalysisScope,
  normalizeAnalysisScope,
  channelFromCategory,
  macroIntakeColumnLabel,
  typeChannelLabel
} from '@/utils/nutrientAnalysis'

export default {
  name: 'NutrientAnalysisDialog',
  props: {
    visible: { type: Boolean, default: false },
    orders: { type: Array, default: () => [] },
    setting: { type: Object, default: null },
    fromCreate: { type: Boolean, default: true },
    createCategory: { type: String, default: '膳食' },
    dietDays: { type: Array, default: () => [] },
    createItems: { type: Array, default: () => [] },
    editingOrderId: { type: String, default: null },
    channel: { type: String, default: '' }
  },
  data() {
    return {
      analysisTab: 'detail',
      analysisScope: 'rx',
      analysisChannel: 'diet',
      analysisMacroPanel: {
        colLabel: '',
        items: [],
        donutHtml: '',
        chartKey: '',
        intakeEnergy: null,
        scopeHint: ''
      },
      analysisMealPanel: { total: 0, rows: [], scopeHint: '' }
    }
  },
  computed: {
    innerVisible: {
      get() { return this.visible },
      set(v) { this.$emit('update:visible', v) }
    },
    analysisTypeLabel() {
      return typeChannelLabel(this.analysisChannel)
    },
    analysisScopeKey() {
      if (this.analysisScope === 'rx') return 'rx'
      if (this.analysisScope === 'overall' || this.analysisScope === 'all') return 'all'
      return 'type'
    },
    analysisContext() {
      const scopeKey = this.analysisScopeKey
      const isDiet = this.createCategory === '膳食'
      let draftNutrientSnapshot
      let draftMealEnergy
      if (this.fromCreate && isDiet && (this.dietDays || []).length) {
        draftNutrientSnapshot = dietPlanAverageIntake(this.dietDays)
        draftMealEnergy = dietPlanAverageMealEnergy(this.dietDays)
      } else if (this.fromCreate && (this.createItems || []).length) {
        draftNutrientSnapshot = sumNutrients(this.createItems)
      }
      return buildAnalysisContext({
        orders: this.orders,
        setting: this.setting,
        scope: scopeKey,
        channel: this.analysisChannel,
        fromCreate: this.fromCreate,
        draftItems: this.createItems,
        draftChannel: channelFromCategory(this.createCategory),
        editingOrderId: this.editingOrderId || null,
        draftNutrientSnapshot,
        draftMealEnergy
      })
    },
    analysisDetailRows() {
      return buildDetailTableRows(this.analysisContext, this.analysisScopeKey)
    },
    analysisIntakeCol() {
      return macroIntakeColumnLabel(this.analysisScopeKey, this.analysisTypeLabel)
    }
  },
  watch: {
    visible(v) {
      if (v) {
        this.analysisTab = 'detail'
        this.analysisScope = this.fromCreate ? 'rx' : 'overall'
        this.analysisChannel = this.channel || channelFromCategory(this.createCategory)
        this.$nextTick(() => this.rebuildPanels())
      }
    },
    analysisScope() { this.rebuildPanels() },
    analysisTab() { this.rebuildPanels() },
    analysisChannel() { this.rebuildPanels() },
    dietDays: { deep: true, handler() { if (this.visible) this.rebuildPanels() } }
  },
  methods: {
    onDialogOpen() {
      this.$nextTick(() => this.rebuildPanels())
    },
    draftOpts() {
      const fromCreate = this.fromCreate
      const isDiet = this.createCategory === '膳食'
      let draftMealEnergy
      let draftIntake
      if (fromCreate && isDiet && (this.dietDays || []).length) {
        draftIntake = dietPlanAverageIntake(this.dietDays)
        draftMealEnergy = dietPlanAverageMealEnergy(this.dietDays)
      } else if (fromCreate) {
        draftIntake = sumNutrients(this.createItems || [])
      }
      const mergeDraft = fromCreate && (
        (this.createItems || []).length > 0 ||
        (draftIntake && (Number(draftIntake.energyKcal) > 0 || Number(draftIntake.proteinG) > 0)) ||
        (draftMealEnergy && Object.keys(draftMealEnergy).some((k) => Number(draftMealEnergy[k]) > 0))
      )
      return {
        excludeOrderId: this.editingOrderId || null,
        draftItems: fromCreate ? this.createItems : null,
        draftMealEnergy,
        draftChannel: channelFromCategory(this.createCategory),
        mergeDraft: mergeDraft && (this.analysisScope === 'overall' || this.analysisScope === 'type'),
        draftIntake
      }
    },
    scopeIntakeHint(agg, draftOpts) {
      // 「当前处方分析」只看本方案，不与整体/分型对比，不展示通道说明
      if (this.analysisScope === 'rx') return ''
      const has = {
        enteral: !!(agg && agg.has && agg.has.enteral),
        parenteral: !!(agg && agg.has && agg.has.parenteral),
        diet: !!(agg && agg.has && agg.has.diet)
      }
      const draft = draftOpts && draftOpts.draftIntake
      const draftHas =
        draft &&
        (Number(draft.energyKcal) > 0 ||
          Number(draft.proteinG) > 0 ||
          Number(draft.fatG) > 0 ||
          Number(draft.carbG) > 0)
      if (this.fromCreate && draftHas && draftOpts.draftChannel) {
        has[draftOpts.draftChannel] = true
      }
      const channels =
        (has.enteral ? 1 : 0) + (has.parenteral ? 1 : 0) + (has.diet ? 1 : 0)
      if (channels <= 1) {
        const name = has.parenteral ? '肠外' : has.diet ? '膳食' : '肠内'
        return (
          '当前纳入分析的有效医嘱仅在「' + name +
          '」通道有营养摄入；整体分析与「当前' + name + '分析」的克数、热量、餐次合计相同。'
        )
      }
      return ''
    },
    rebuildPanels() {
      if (!this.visible) return
      const scopeUi = this.analysisScope
      const typeLabel = this.analysisTypeLabel
      const orders = this.orders || []
      const draftOpts = this.draftOpts()
      const intake = macroMealIntakeFromOrders(orders, scopeUi, this.analysisChannel, draftOpts)
      const items = buildMacroItemsFromIntake(intake)
      const donutHtml = buildMacroDonutSvg(items)
      const intakeEnergy = Math.round((Number(intake.energy) || 0) * 10) / 10
      const chartKey =
        'macro-' + scopeUi + '-' + this.analysisChannel + '-' + intakeEnergy + '-' +
        items.map((i) => i.key + ':' + i.grams + ':' + i.kcal).join('|')
      const agg = aggregateActiveOrders(orders, { excludeOrderId: draftOpts.excludeOrderId })
      const scopeHint = this.scopeIntakeHint(agg, draftOpts)
      this.analysisMacroPanel = {
        colLabel: macroIntakeColumnLabel(scopeUi, typeLabel),
        items: items.slice(),
        donutHtml,
        chartKey,
        intakeEnergy,
        scopeHint
      }
      let mealMap
      if (scopeUi === 'rx') {
        mealMap = mealMapByAnalysisScope(this.analysisContext, scopeUi, orders, draftOpts)
      } else {
        const filter = normalizeAnalysisScope(scopeUi) === 'all' ? 'all' : this.analysisChannel
        mealMap = aggregateMealMap(orders, Object.assign({ channelFilter: filter }, draftOpts))
      }
      const meal = buildMealRows(mealMap)
      this.analysisMealPanel = {
        total: meal.total,
        rows: (meal.rows || []).slice(),
        scopeHint
      }
    }
  }
}
</script>