<template>
  <div class="nsw-root">
    <!-- 设定弹框：当前生效 + 历史 -->
    <el-dialog
      title="营养设定"
      :visible.sync="listVisible"
      width="920px"
      append-to-body
      custom-class="thr-settings-dialog hy-scroll-dialog"
      top="5vh"
      @open="onListOpen"
    >
      <div class="thr-settings-body">
        <div v-if="activeRow" class="thr-settings-active">
          <div class="thr-settings-active__head">
            <div class="thr-settings-active__info">
              <span :class="settingStatusClass(activeRow.status)">{{ settingStatusLabel(activeRow.status) }}</span>
              <b>{{ activeRow.formula || 'BEE' }}</b>
              <span class="thr-settings-active__meta">
                {{ activeRow.operatorName }} · {{ formatTime(activeRow.startAt || activeRow.createdAt) }}
              </span>
            </div>
            <div>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openDetail(activeRow)">查看</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="stopRow(activeRow)">停止</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="voidRow(activeRow)">作废</button>
            </div>
          </div>
          <div class="thr-settings-active__metrics">
            <div><em>能量</em><b>{{ activeRow.energyKcal }}</b><span>kcal/d</span></div>
            <div><em>蛋白质</em><b>{{ activeRow.proteinG }}</b><span>g/d</span></div>
            <div><em>脂肪</em><b>{{ activeRow.fatG }}</b><span>g/d</span></div>
            <div><em>碳水</em><b>{{ activeRow.carbG }}</b><span>g/d</span></div>
          </div>
        </div>
        <div v-else class="thr-settings-empty">暂无生效设定</div>

        <div class="thr-settings-section__head" style="margin-top:16px">
          <span class="thr-settings-section__title">历史设定</span>
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreate">新增营养设定</button>
        </div>
        <div class="thr-settings-table-wrap">
          <el-table :data="settings" size="small" max-height="320" empty-text="暂无历史设定">
            <el-table-column label="开始时间" width="158">
              <template slot-scope="{ row }">{{ formatTime(row.startAt || row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="结束时间" width="158">
              <template slot-scope="{ row }">{{ row.endAt ? formatTime(row.endAt) : '-' }}</template>
            </el-table-column>
            <el-table-column prop="formula" label="公式" width="100" />
            <el-table-column label="能量/蛋白/脂肪/碳水" min-width="200">
              <template slot-scope="{ row }">
                {{ row.energyKcal }}kcal · P{{ row.proteinG }} F{{ row.fatG }} C{{ row.carbG }}
              </template>
            </el-table-column>
            <el-table-column prop="operatorName" label="创建人" width="88" />
            <el-table-column label="状态" width="88">
              <template slot-scope="{ row }">
                <span :class="settingStatusClass(row.status)">{{ settingStatusLabel(row.status) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="140" fixed="right">
              <template slot-scope="{ row }">
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">查看</button>
                <template v-if="row.status === 'active'">
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="stopRow(row)">停止</button>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="voidRow(row)">作废</button>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>

    <!-- 新增 / 详情全屏表单 -->
    <el-dialog
      :title="formReadonly ? '设定详情' : '新增营养设定'"
      :visible.sync="formVisible"
      fullscreen
      append-to-body
      custom-class="nsw-form-dialog"
      @close="onFormClose"
    >
      <div v-if="formReadonly && detailRow" class="hy-muted nsw-form-hint">
        {{ detailRow.operatorName }} · 开始 {{ formatTime(detailRow.startAt || detailRow.createdAt) }}
        · 结束 {{ detailRow.endAt ? formatTime(detailRow.endAt) : '-' }}
        · {{ settingStatusLabel(detailRow.status) }}
      </div>
      <div class="thr-formula-tabs" v-if="!formReadonly || showFormulaTabs">
        <button
          v-for="tab in formulaTabs"
          :key="tab"
          type="button"
          :class="['thr-formula-tab', { 'is-active': form.formulaTab === tab }]"
          :disabled="formReadonly && form.formulaTab !== tab"
          @click="onFormulaTab(tab)"
        >{{ tab }}</button>
      </div>

      <div class="nsw-form-layout">
        <div class="nsw-form-main">
          <p v-if="!formReadonly" class="thr-energy-note">
            说明：常量元素、微量元素、维生素、膳食纤维默认按 DRIs 带出，如有必要请自行修改
          </p>

          <!-- BEE -->
          <div v-if="form.formulaTab === 'BEE'" class="thr-settings-params">
            <div class="nsw-param-grid">
              <label class="hy-field"><span class="hy-field__label">出生日期</span>
                <el-date-picker v-model="form.birthDate" type="date" value-format="yyyy-MM-dd" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">性别</span>
                <el-select v-model="form.sexEdit" size="small" :disabled="formReadonly" @change="recalc">
                  <el-option label="男" value="男" /><el-option label="女" value="女" />
                </el-select>
              </label>
              <label class="hy-field"><span class="hy-field__label">身高(cm)</span>
                <el-input-number v-model="form.heightEdit" :min="50" :max="230" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">实际体重(kg)</span>
                <el-input-number v-model="form.weightEdit" :min="20" :max="200" :step="0.1" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">理想体重(kg)</span>
                <span class="hy-readonly">{{ calcMeta.ibw || '-' }}</span>
              </label>
              <label class="hy-field"><span class="hy-field__label">BMI</span>
                <span class="hy-readonly">{{ calcMeta.bmi || '-' }}</span>
              </label>
              <label class="hy-field"><span class="hy-field__label">BEE方法</span>
                <el-select v-model="form.beeMethod" size="small" :disabled="formReadonly" @change="recalc">
                  <el-option label="Harris-Benedict" value="HB" />
                  <el-option label="Schofield" value="Schofield" />
                </el-select>
              </label>
              <label class="hy-field"><span class="hy-field__label">体力活动</span>
                <el-select v-model="form.activityLabel" size="small" :disabled="formReadonly" @change="onActivityChange">
                  <el-option v-for="a in activityOptions" :key="a" :label="a" :value="a" />
                </el-select>
              </label>
              <label class="hy-field"><span class="hy-field__label">PAL</span>
                <el-input-number v-model="form.activityFactor" :min="1" :max="2.2" :step="0.1" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">疾病</span>
                <el-select v-model="form.diseaseOption" size="small" :disabled="formReadonly" @change="onDiseaseChange">
                  <el-option v-for="d in diseaseOptions" :key="d" :label="d" :value="d" />
                </el-select>
              </label>
              <label class="hy-field"><span class="hy-field__label">应激系数</span>
                <el-input-number v-model="form.stressFactor" :min="0.8" :max="2" :step="0.05" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
            </div>
            <p v-if="calcMeta.bee" class="hy-muted">BEE {{ calcMeta.bee }} kcal/d · {{ calcMeta.note }}</p>
          </div>

          <!-- DRIs -->
          <div v-else-if="form.formulaTab === 'DRIs'" class="thr-settings-params">
            <label class="hy-field"><span class="hy-field__label">生理状态</span>
              <el-select v-model="form.drisPhysio" size="small" :disabled="formReadonly" @change="recalc">
                <el-option label="普通" value="普通" />
                <el-option label="孕期" value="孕期" />
                <el-option label="哺乳" value="哺乳" />
              </el-select>
            </label>
            <p v-if="calcMeta.dris" class="hy-muted">{{ calcMeta.dris.matchedLabel }} · {{ calcMeta.note }}</p>
          </div>

          <!-- 拇指法则 -->
          <div v-else-if="form.formulaTab === '拇指法则'" class="thr-settings-params">
            <label class="hy-field"><span class="hy-field__label">kcal/kg</span>
              <el-input-number v-model="form.thumbKcal" :min="25" :max="30" :step="1" size="small" :disabled="formReadonly" @change="recalc" />
            </label>
            <div v-if="!formReadonly" class="nsw-weight-mode">
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="setWeightMode('actual')">按实际体重</button>
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="setWeightMode('ideal')">按理想体重</button>
            </div>
          </div>

          <!-- 烧伤 -->
          <div v-else-if="form.formulaTab === '烧伤公式'" class="thr-settings-params">
            <div class="nsw-param-grid">
              <label class="hy-field"><span class="hy-field__label">公式</span>
                <el-select v-model="form.burnMethod" size="small" :disabled="formReadonly" @change="recalc">
                  <el-option label="Toronto" value="Toronto" />
                  <el-option label="Curreri" value="Curreri" />
                  <el-option label="简化比率" value="ratio" />
                </el-select>
              </label>
              <label class="hy-field"><span class="hy-field__label">TBSA %</span>
                <el-input-number v-model="form.tbsa" :min="0" :max="100" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">伤后天数</span>
                <el-input-number v-model="form.pbd" :min="0" :max="30" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">入院前日需(kcal)</span>
                <el-input-number v-model="form.priorKcal" :min="0" :step="50" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
              <label class="hy-field"><span class="hy-field__label">体温(℃)</span>
                <el-input-number v-model="form.tempC" :min="35" :max="42" :step="0.1" size="small" :disabled="formReadonly" @change="recalc" />
              </label>
            </div>
            <p v-if="calcMeta.warn" class="thr-summary-risk">{{ calcMeta.warn }}</p>
            <p v-if="calcMeta.note" class="hy-muted">{{ calcMeta.note }}</p>
          </div>

          <div class="thr-energy__title">热能及三大营养素</div>
          <p v-if="!formReadonly" class="nsw-weight-mode">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="setWeightMode('actual')">按实际体重重算</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="setWeightMode('ideal')">按理想体重重算</button>
          </p>
          <div class="nsw-macro-grid">
            <label v-for="m in macroFields" :key="m.key" class="hy-field thr-nutri-field">
              <span class="hy-field__label">{{ m.label }}</span>
              <span class="hy-input hy-input--block">
                <input
                  v-model.number="draft[m.key]"
                  type="number"
                  step="any"
                  :readonly="formReadonly"
                  @change="onMacroInput(m.key)"
                />
                <span class="hy-input__suffix">{{ m.unit }}</span>
              </span>
            </label>
          </div>

          <div v-for="(fields, group) in microGroupMap" :key="group" class="nsw-micro-group">
            <div class="thr-energy__title">{{ group }}</div>
            <div class="nsw-macro-grid">
              <label v-for="f in fields" :key="f.key" class="hy-field thr-nutri-field">
                <span class="hy-field__label">{{ f.label }}</span>
                <span class="hy-input hy-input--block">
                  <input v-model.number="draft[f.key]" type="number" step="any" :readonly="formReadonly" />
                  <span class="hy-input__suffix">{{ f.unit }}</span>
                </span>
              </label>
            </div>
          </div>

          <div v-if="!formReadonly" class="nsw-ratio-row">
            <label class="hy-field"><span class="hy-field__label">膳食占比%</span>
              <el-input-number v-model="form.dietRatio" :min="0" :max="100" size="small" />
            </label>
            <label class="hy-field"><span class="hy-field__label">肠内占比%</span>
              <el-input-number v-model="form.enteralRatio" :min="0" :max="100" size="small" />
            </label>
            <label class="hy-field"><span class="hy-field__label">肠外占比%</span>
              <el-input-number v-model="form.parenteralRatio" :min="0" :max="100" size="small" />
            </label>
            <label class="hy-field"><span class="hy-field__label">合理偏差%</span>
              <el-input-number v-model="form.deviation" :min="0" :max="30" size="small" />
            </label>
            <label class="hy-field"><span class="hy-field__label">备注</span>
              <el-input v-model="form.remark" size="small" />
            </label>
          </div>
        </div>

        <aside class="nsw-form-side">
          <div class="thr-energy__title">摘要</div>
          <p>能量 <b>{{ draft.energy || '-' }}</b> kcal/d</p>
          <p>蛋白 <b>{{ draft.protein || '-' }}</b> g · 脂肪 <b>{{ draft.fat || '-' }}</b> g · 碳水 <b>{{ draft.carb || '-' }}</b> g</p>
          <p class="hy-muted">体重口径：{{ form.weightMode === 'ideal' ? '理想体重' : '实际体重' }}</p>
          <div class="nsw-form-actions" v-if="!formReadonly">
            <button type="button" class="hy-btn hy-btn--ghost" @click="closeForm">返回</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">提交并生效</button>
          </div>
          <div v-else class="nsw-form-actions">
            <button type="button" class="hy-btn hy-btn--primary" @click="closeForm">返回</button>
          </div>
        </aside>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listSettingsApi,
  activeSettingApi,
  submitSettingApi,
  stopSettingApi,
  voidSettingApi
} from '@/api'
import { confirmDanger } from '@/utils/confirmDanger'
import {
  calcNutritionSetting,
  draftFromCalcResult,
  syncMacroDraft,
  palByActivity,
  stressByDisease,
  defaultMicros,
  idealBodyWeight,
  ACTIVITY_OPTIONS,
  DISEASE_OPTIONS
} from '@/utils/nutritionSettingCalc'
import { FORMULA_TABS, MICRO_FIELDS, microGroups } from '@/utils/nutritionSettingFields'
import {
  settingStatusLabel,
  settingStatusType,
  settingStatusClass,
  ageFromBirth,
  approxBirthDate,
  buildParamsSnapshot,
  targetsFromDraft,
  buildEnteralTargets,
  draftFromStoredRow
} from '@/utils/nutritionSettingUi'

const macroFields = [
  { key: 'energyPerKg', label: '能量/kg', unit: 'kcal/(kg·d)' },
  { key: 'energy', label: '能量', unit: 'kcal/d' },
  { key: 'energyKj', label: '能量', unit: 'kJ/d' },
  { key: 'proteinRatio', label: '蛋白热量比', unit: '%' },
  { key: 'fatRatio', label: '脂肪热量比', unit: '%' },
  { key: 'carbRatio', label: '碳水热量比', unit: '%' },
  { key: 'proteinPerKg', label: '蛋白质/kg', unit: 'g/(kg·d)' },
  { key: 'protein', label: '蛋白质', unit: 'g/d' },
  { key: 'fatPerKg', label: '脂肪/kg', unit: 'g/(kg·d)' },
  { key: 'fat', label: '脂肪', unit: 'g/d' },
  { key: 'carbPerKg', label: '碳水/kg', unit: 'g/(kg·d)' },
  { key: 'carb', label: '碳水化合物', unit: 'g/d' }
]

function defaultForm(profile) {
  const p = profile || {}
  return {
    formulaTab: 'BEE',
    beeMethod: 'HB',
    burnMethod: 'Toronto',
    thumbKcal: 28,
    weightMode: 'actual',
    drisPhysio: '普通',
    tbsa: 20,
    pbd: 3,
    priorKcal: 1500,
    tempC: 37.5,
    activityFactor: 1.5,
    activityLabel: '轻体力活动',
    stressFactor: 1,
    diseaseOption: DISEASE_OPTIONS[0] || '术后（没有并发症）、正常人群',
    popType: '普通人群',
    deviation: 10,
    dietRatio: 0,
    enteralRatio: 100,
    parenteralRatio: 0,
    pnKcal: '',
    remark: '',
    birthDate: approxBirthDate(p.ageYears),
    sexEdit: p.sex || '男',
    heightEdit: Number(p.heightCm) || 165,
    weightEdit: Number(p.weightKg) || 60
  }
}

export default {
  name: 'NutritionSettingWorkbench',
  props: {
    encounterId: { type: String, required: true },
    patientProfile: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      listVisible: false,
      formVisible: false,
      formReadonly: false,
      settings: [],
      activeRow: null,
      detailRow: null,
      form: defaultForm({}),
      draft: {},
      calcMeta: {},
      submitting: false,
      dirty: false,
      formulaTabs: FORMULA_TABS,
      activityOptions: ACTIVITY_OPTIONS,
      diseaseOptions: DISEASE_OPTIONS,
      macroFields,
      microGroupMap: microGroups()
    }
  },
  computed: {
    showFormulaTabs() {
      return true
    }
  },
  methods: {
    settingStatusLabel,
    settingStatusType,
    settingStatusClass,
    formatTime(t) {
      return t ? String(t).replace('T', ' ').slice(0, 19) : '-'
    },
    /** 由 TherapyPanel 调用 */
    open() {
      this.listVisible = true
    },
    isEditing() {
      return this.formVisible && !this.formReadonly && this.dirty
    },
    async onListOpen() {
      await this.reload()
    },
    async reload() {
      const [listRes, activeRes] = await Promise.all([
        listSettingsApi(this.encounterId),
        activeSettingApi(this.encounterId)
      ])
      this.settings = listRes.data || []
      this.activeRow = activeRes.data || null
    },
    calcOpts() {
      const p = this.patientProfile || {}
      const age = ageFromBirth(this.form.birthDate) || Number(p.ageYears) || 40
      let weight = Number(this.form.weightEdit) || Number(p.weightKg) || 60
      if (this.form.weightMode === 'ideal') {
        weight = idealBodyWeight(this.form.heightEdit, age)
      }
      return {
        sex: this.form.sexEdit || p.sex || '男',
        age,
        height: Number(this.form.heightEdit) || Number(p.heightCm) || 165,
        weight,
        beeMethod: this.form.beeMethod,
        activityFactor: this.form.activityFactor,
        stressFactor: this.form.stressFactor,
        tbsa: this.form.tbsa,
        pbd: this.form.pbd,
        priorKcal: this.form.priorKcal,
        tempC: this.form.tempC,
        burnMethod: this.form.burnMethod,
        kcalPerKg: this.form.thumbKcal,
        weightMode: this.form.weightMode,
        physio: this.form.drisPhysio
      }
    },
    recalc(markDirty) {
      if (this.formReadonly) return
      const p = this.patientProfile || {}
      const age = ageFromBirth(this.form.birthDate) || Number(p.ageYears) || 40
      const sex = this.form.sexEdit || p.sex || '男'
      this.form.weightMode = 'actual'
      const result = calcNutritionSetting(this.form.formulaTab, this.calcOpts())
      this.calcMeta = Object.assign({}, result, { dris: result.dris })
      this.form.calcMeta = { bee: result.bee, note: result.note, formula: result.formula }
      this.draft = draftFromCalcResult(result, sex, age)
      if (markDirty !== false) {
        this.dirty = true
        this.$emit('mode-change', true)
      }
    },
    onFormulaTab(tab) {
      if (this.formReadonly) return
      this.form.formulaTab = tab
      this.recalc()
    },
    onActivityChange() {
      this.form.activityFactor = palByActivity(this.form.activityLabel)
      this.recalc()
    },
    onDiseaseChange() {
      this.form.stressFactor = stressByDisease(this.form.diseaseOption)
      this.recalc()
    },
    setWeightMode(mode) {
      this.form.weightMode = mode
      if (this.formReadonly) return
      const p = this.patientProfile || {}
      const age = ageFromBirth(this.form.birthDate) || Number(p.ageYears) || 40
      const sex = this.form.sexEdit || p.sex || '男'
      const result = calcNutritionSetting(this.form.formulaTab, this.calcOpts())
      this.calcMeta = result
      this.draft = draftFromCalcResult(result, sex, age)
      this.dirty = true
    },
    onMacroInput(key) {
      if (this.formReadonly) return
      const w = Number(this.draft.weightUsed) || Number(this.form.weightEdit) || 60
      this.draft = syncMacroDraft(this.draft, key, w)
      this.dirty = true
    },
    openCreate() {
      this.formReadonly = false
      this.detailRow = null
      this.form = defaultForm(this.patientProfile)
      this.form.remark = ''
      this.dirty = false
      this.recalc(false)
      this.listVisible = false
      this.formVisible = true
    },
    openDetail(row) {
      this.formReadonly = true
      this.detailRow = row
      const p = this.patientProfile || {}
      const sex = (row.params && row.params.sex) || p.sex || '男'
      const age = ageFromBirth(row.params && row.params.birthDate) || Number(p.ageYears) || 40
      this.form = Object.assign(defaultForm(p), {
        formulaTab: row.formula || 'BEE',
        remark: row.remark || '',
        dietRatio: row.dietRatio != null ? row.dietRatio : 0,
        enteralRatio: row.enteralRatio != null ? row.enteralRatio : 100,
        parenteralRatio: row.parenteralRatio != null ? row.parenteralRatio : 0,
        deviation: row.deviationPct != null ? Number(row.deviationPct) : 10,
        weightMode: row.weightMode || 'actual'
      })
      if (row.params) Object.assign(this.form, row.params)
      this.draft = draftFromStoredRow(row, defaultMicros, sex, age)
      this.calcMeta = (row.params && row.params.calcMeta) || {}
      this.listVisible = false
      this.formVisible = true
    },
    closeForm() {
      if (!this.formReadonly && this.dirty) {
        confirmDanger(this, {
          action: '离开',
          message: '当前设定尚未提交，确认返回？',
          okText: '确认离开'
        })
          .then(() => {
            this.formVisible = false
            this.listVisible = true
            this.$emit('mode-change', false)
          })
          .catch(() => {})
        return
      }
      this.formVisible = false
      this.listVisible = true
      this.$emit('mode-change', false)
    },
    onFormClose() {
      if (!this.formVisible) {
        this.$emit('mode-change', false)
      }
    },
    async submit() {
      const energy = Number(this.draft.energy)
      if (!(energy > 0)) {
        this.$message.warning('请完善能量目标')
        return
      }
      this.submitting = true
      try {
        this.form.calcMeta = {
          bee: this.calcMeta.bee,
          bmi: this.calcMeta.bmi,
          ibw: this.calcMeta.ibw,
          note: this.calcMeta.note
        }
        await submitSettingApi(this.encounterId, {
          energyKcal: energy,
          proteinG: Number(this.draft.protein) || 0,
          fatG: Number(this.draft.fat) || 0,
          carbG: Number(this.draft.carb) || 0,
          formula: this.form.formulaTab,
          weightMode: this.form.weightMode,
          dietRatio: this.form.dietRatio,
          enteralRatio: this.form.enteralRatio,
          parenteralRatio: this.form.parenteralRatio,
          deviationPct: this.form.deviation,
          remark: this.form.remark,
          params: Object.assign(buildParamsSnapshot(this.form), {
            enteralTargets: buildEnteralTargets(this.draft, this.form.enteralRatio)
          }),
          targets: targetsFromDraft(this.draft)
        })
        this.$message.success('营养设定已提交并生效')
        this.dirty = false
        this.formVisible = false
        this.listVisible = true
        this.$emit('changed')
        this.$emit('mode-change', false)
        await this.reload()
      } finally {
        this.submitting = false
      }
    },
    async stopRow(row) {
      try {
        await confirmDanger(this, { action: '停止', target: '该营养设定' })
        await stopSettingApi(row.id)
        this.$message.success('已停止')
        this.$emit('changed')
        await this.reload()
      } catch (e) { /* cancel */ }
    },
    async voidRow(row) {
      try {
        await confirmDanger(this, { action: '作废', target: '该营养设定' })
        await voidSettingApi(row.id)
        this.$message.success('已作废')
        this.$emit('changed')
        await this.reload()
      } catch (e) { /* cancel */ }
    }
  }
}
</script>

<style scoped>
.nsw-form-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}
.nsw-form-main {
  flex: 1;
  min-width: 0;
}
.nsw-form-side {
  width: 220px;
  flex-shrink: 0;
  padding: 12px;
  border-left: 1px dashed var(--hy-border, #e5e7eb);
}
.nsw-param-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px 16px;
  margin-bottom: 12px;
}
.nsw-macro-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px 12px;
  margin-bottom: 16px;
}
.nsw-micro-group {
  border-top: 1px dashed var(--hy-border, #e5e7eb);
  padding-top: 12px;
  margin-top: 8px;
}
.nsw-weight-mode {
  margin: 8px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.nsw-ratio-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
}
.nsw-form-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
}
.nsw-form-hint {
  margin-bottom: 12px;
}
.hy-readonly {
  line-height: 32px;
  font-size: 13px;
}
</style>