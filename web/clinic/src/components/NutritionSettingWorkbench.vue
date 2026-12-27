<template>
  <div class="nsw-root">
    <!-- 设定弹框：当前生效 + 历史（对齐 1216 thr-settings-modal） -->
    <el-dialog
      title="营养设定"
      :visible.sync="listVisible"
      width="1080px"
      append-to-body
      custom-class="thr-settings-dialog hy-scroll-dialog"
      top="5vh"
      @open="onListOpen"
    >
      <div class="thr-settings-body">
        <div class="thr-settings-section">
          <div class="thr-settings-section__head">
            <div class="thr-settings-section__title">当前生效设定</div>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreate">新增营养设定</button>
          </div>
          <div v-if="activeRow" class="thr-settings-active">
            <div class="thr-settings-active__head">
              <div class="thr-settings-active__info">
                <strong>{{ formulaTitle(activeRow.formula) }}</strong>
                <span :class="settingStatusClass(activeRow.status)">{{ settingStatusLabel(activeRow.status) }}</span>
                <span class="thr-settings-active__meta">
                  <span>创建人：{{ activeRow.operatorName || '-' }}</span>
                  <span>开始时间：{{ formatTime(activeRow.startAt || activeRow.createdAt) }}</span>
                </span>
              </div>
              <div class="action-cell">
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(activeRow)">查看</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="stopRow(activeRow)">停止</button>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="voidRow(activeRow)">作废</button>
              </div>
            </div>
            <div class="thr-settings-active__metrics">
              <div><em>热量</em><b>{{ activeRow.energyKcal }}</b><span>kcal/d</span></div>
              <div><em>蛋白质</em><b>{{ activeRow.proteinG }}</b><span>g/d</span></div>
              <div><em>脂肪</em><b>{{ activeRow.fatG }}</b><span>g/d</span></div>
              <div><em>碳水化合物</em><b>{{ activeRow.carbG }}</b><span>g/d</span></div>
            </div>
          </div>
          <div v-else class="thr-settings-empty">暂无生效设定</div>
        </div>

        <div class="thr-settings-section">
          <div class="thr-settings-section__title">历史设定</div>
          <div class="hy-table-wrap thr-settings-table-wrap">
            <table class="hy-table hy-table--sticky-ends">
              <thead>
                <tr>
                  <th style="width:150px">开始时间</th>
                  <th style="width:90px">公式</th>
                  <th style="width:100px">热量(kcal/d)</th>
                  <th style="width:90px">蛋白质(g/d)</th>
                  <th style="width:80px">脂肪(g/d)</th>
                  <th style="width:100px">碳水化合物(g/d)</th>
                  <th style="width:72px">创建人</th>
                  <th style="width:150px">结束时间</th>
                  <th style="width:72px">状态</th>
                  <th style="width:100px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!historySettings.length">
                  <td colspan="10" class="screen-empty">暂无历史设定</td>
                </tr>
                <tr v-for="row in historySettings" :key="row.id">
                  <td>{{ formatTime(row.startAt || row.createdAt) }}</td>
                  <td>{{ row.formula || 'BEE' }}</td>
                  <td>{{ row.energyKcal }}</td>
                  <td>{{ row.proteinG }}</td>
                  <td>{{ row.fatG }}</td>
                  <td>{{ row.carbG }}</td>
                  <td>{{ row.operatorName }}</td>
                  <td>{{ row.endAt ? formatTime(row.endAt) : '-' }}</td>
                  <td><span :class="settingStatusClass(row.status)">{{ settingStatusLabel(row.status) }}</span></td>
                  <td>
                    <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">查看</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="listVisible = false">关闭</button>
      </div>
    </el-dialog>

    <!-- 新增 / 详情：嵌入营养治疗 Tab（对齐 screen-form-page thr-energy-page） -->
    <div
      v-if="formVisible"
      class="screen-form-page thr-energy-page nsw-form-embed"
      :class="{ 'thr-energy-page--readonly': formReadonly }"
    >
      <div v-if="formReadonly" class="screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="screen-title">设定详情</div>
          <div v-if="detailRow" class="screen-hint">
            {{ detailRow.operatorName }} · 开始 {{ formatTime(detailRow.startAt || detailRow.createdAt) }}
            · 结束 {{ detailRow.endAt ? formatTime(detailRow.endAt) : '-' }}
            · {{ settingStatusLabel(detailRow.status) }}
          </div>
        </div>
        <div class="ops">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="closeForm">返回</button>
        </div>
      </div>
      <div v-else class="screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="screen-title">新增营养设定</div>
        </div>
      </div>

      <div class="screen-form-layout">
        <div class="thr-order__chrome">
          <div class="thr-formula-tabs">
            <button
              v-for="tab in visibleFormulaTabs"
              :key="tab"
              type="button"
              :class="['thr-formula-tab', { 'is-active': form.formulaTab === tab }]"
              :disabled="formReadonly && form.formulaTab !== tab"
              @click="onFormulaTab(tab)"
            >{{ tab }}</button>
          </div>
        </div>

        <div class="screen-form-main">
          <div class="thr-energy-scroll-body">
            <p v-if="!formReadonly" class="thr-energy-note">
              说明：常量元素、微量元素、维生素、膳食纤维默认为DRIs数据，如有必要请自行修改
            </p>

            <!-- 计算公式参数 -->
            <div v-if="form.formulaTab === 'BEE'" class="screen-section">
              <div class="thr-energy__title">计算公式</div>
              <div class="hy-field-grid nsw-param-grid">
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>出生日期</span>
                  <el-date-picker v-model="form.birthDate" type="date" value-format="yyyy-MM-dd" size="small" :disabled="formReadonly" @change="recalc" />
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>性别</span>
                  <el-select v-model="form.sexEdit" size="small" :disabled="formReadonly" @change="recalc">
                    <el-option label="男" value="男" /><el-option label="女" value="女" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>身高</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.heightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">cm</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">实际体重</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.weightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">kg</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">理想体重</span>
                  <span class="hy-readonly">{{ calcMeta.ibw != null ? calcMeta.ibw : '-' }} kg</span>
                </label>
                <label class="hy-field"><span class="hy-field__label">BMI</span>
                  <span class="hy-readonly">{{ calcMeta.bmi != null ? calcMeta.bmi : '-' }}</span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>体力活动</span>
                  <el-select v-model="form.activityLabel" size="small" :disabled="formReadonly" @change="onActivityChange">
                    <el-option v-for="a in activityOptions" :key="a" :label="a" :value="a" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label">体力活动水平系数</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.activityFactor" type="number" step="0.1" min="1" max="2.2" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">PAL</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">BEE</span>
                  <span class="hy-readonly">{{ calcMeta.bee != null ? calcMeta.bee : 0 }}</span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>疾病</span>
                  <el-select v-model="form.diseaseOption" size="small" :disabled="formReadonly" @change="onDiseaseChange">
                    <el-option v-for="d in diseaseOptions" :key="d" :label="d" :value="d" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>疾病应激系数</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.stressFactor" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">参考范围:{{ stressRefText }}</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>人群类型</span>
                  <el-select v-model="form.popType" size="small" :disabled="formReadonly">
                    <el-option label="普通人群" value="普通人群" />
                    <el-option label="孕产妇" value="孕产妇" />
                    <el-option label="儿童青少年" value="儿童青少年" />
                    <el-option label="老年人" value="老年人" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label">肠外营养剂热量</span>
                  <span class="hy-input hy-input--block">
                    <input v-model="form.pnKcal" type="number" :readonly="formReadonly" />
                    <span class="hy-input__suffix">kcal/d</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">合理偏差值</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.deviation" type="number" :readonly="formReadonly" />
                    <span class="hy-input__suffix">%</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>膳食占比</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.dietRatio" type="number" :readonly="formReadonly" />
                    <span class="hy-input__suffix">%</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>肠内占比</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.enteralRatio" type="number" :readonly="formReadonly" />
                    <span class="hy-input__suffix">%</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label"><span class="is-required">*</span>肠外占比</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.parenteralRatio" type="number" :readonly="formReadonly" />
                    <span class="hy-input__suffix">%</span>
                  </span>
                </label>
              </div>
            </div>

            <div v-else-if="form.formulaTab === 'DRIs'" class="screen-section">
              <div class="thr-energy__title">计算公式</div>
              <div class="hy-field-grid nsw-param-grid">
                <label class="hy-field"><span class="hy-field__label">生理状态</span>
                  <el-select v-model="form.drisPhysio" size="small" :disabled="formReadonly" @change="recalc">
                    <el-option label="普通" value="普通" />
                    <el-option label="孕期" value="孕期" />
                    <el-option label="哺乳" value="哺乳" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label">匹配</span>
                  <span class="hy-readonly">{{ (calcMeta.dris && calcMeta.dris.matchedLabel) || '-' }}</span>
                </label>
                <label class="hy-field"><span class="hy-field__label">实际体重</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.weightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">kg</span>
                  </span>
                </label>
              </div>
            </div>

            <div v-else-if="form.formulaTab === '拇指法则'" class="screen-section">
              <div class="thr-energy__title">计算公式</div>
              <div class="hy-field-grid nsw-param-grid">
                <label class="hy-field"><span class="hy-field__label">热量强度</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.thumbKcal" type="number" min="25" max="30" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">kcal/kg</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">实际体重</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.weightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">kg</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">身高</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.heightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">cm</span>
                  </span>
                </label>
              </div>
            </div>

            <div v-else-if="form.formulaTab === '烧伤公式'" class="screen-section">
              <div class="thr-energy__title">计算公式</div>
              <p v-if="calcMeta.warn" class="thr-summary-risk">{{ calcMeta.warn }}</p>
              <div class="hy-field-grid nsw-param-grid">
                <label class="hy-field"><span class="hy-field__label">公式</span>
                  <el-select v-model="form.burnMethod" size="small" :disabled="formReadonly" @change="recalc">
                    <el-option label="Toronto" value="Toronto" />
                    <el-option label="Curreri" value="Curreri" />
                    <el-option label="简化比率" value="ratio" />
                  </el-select>
                </label>
                <label class="hy-field"><span class="hy-field__label">TBSA</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.tbsa" type="number" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">%</span>
                  </span>
                </label>
                <label class="hy-field"><span class="hy-field__label">PBD</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.pbd" type="number" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">天</span>
                  </span>
                </label>
                <template v-if="form.burnMethod === 'Toronto'">
                  <label class="hy-field"><span class="hy-field__label">前24h热量</span>
                    <span class="hy-input hy-input--block">
                      <input v-model.number="form.priorKcal" type="number" :readonly="formReadonly" @change="recalc" />
                      <span class="hy-input__suffix">kcal</span>
                    </span>
                  </label>
                  <label class="hy-field"><span class="hy-field__label">体温</span>
                    <span class="hy-input hy-input--block">
                      <input v-model.number="form.tempC" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                      <span class="hy-input__suffix">℃</span>
                    </span>
                  </label>
                </template>
                <label class="hy-field"><span class="hy-field__label">实际体重</span>
                  <span class="hy-input hy-input--block">
                    <input v-model.number="form.weightEdit" type="number" step="0.1" :readonly="formReadonly" @change="recalc" />
                    <span class="hy-input__suffix">kg</span>
                  </span>
                </label>
              </div>
            </div>

            <div v-if="!formReadonly" class="thr-calc-bar">
              <button
                type="button"
                class="thr-calc-btn"
                :class="{ 'is-active': form.weightMode === 'actual' }"
                @click="setWeightMode('actual')"
              >按实际体重</button>
              <button
                type="button"
                class="thr-calc-btn"
                :class="{ 'is-active': form.weightMode === 'ideal' }"
                @click="setWeightMode('ideal')"
              >按理想体重</button>
            </div>

            <div class="thr-energy-results">
              <div class="screen-section">
                <div class="thr-energy__title">热能及三大营养素</div>
                <div class="hy-field-grid nsw-macro-grid">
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
              </div>

              <div v-for="(fields, group) in microGroupMap" :key="group" class="screen-section">
                <div class="thr-energy__title">{{ group }}</div>
                <div class="hy-field-grid nsw-macro-grid">
                  <label v-for="f in fields" :key="f.key" class="hy-field thr-nutri-field">
                    <span class="hy-field__label">{{ f.label }}</span>
                    <span class="hy-input hy-input--block">
                      <input v-model.number="draft[f.key]" type="number" step="any" :readonly="formReadonly" />
                      <span class="hy-input__suffix">{{ f.unit }}</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside class="screen-score-panel thr-side-panel">
          <div class="screen-score-panel__label">热能及三大营养素</div>
          <div class="screen-score-panel__body">
            <div class="thr-macro-list">
              <div class="thr-macro-item">
                <em>所需热量</em>
                <b>{{ draft.energy || '-' }}</b>
                <span>kcal/d</span>
                <small v-if="macroSideSub.energy">{{ macroSideSub.energy }}</small>
              </div>
              <div class="thr-macro-item">
                <em>所需蛋白质</em>
                <b>{{ draft.protein || '-' }}</b>
                <span>g/d</span>
                <small v-if="macroSideSub.protein">{{ macroSideSub.protein }}</small>
              </div>
              <div class="thr-macro-item">
                <em>所需脂肪</em>
                <b>{{ draft.fat || '-' }}</b>
                <span>g/d</span>
                <small v-if="macroSideSub.fat">{{ macroSideSub.fat }}</small>
              </div>
              <div class="thr-macro-item">
                <em>所需碳水化合物</em>
                <b>{{ draft.carb || '-' }}</b>
                <span>g/d</span>
                <small v-if="macroSideSub.carb">{{ macroSideSub.carb }}</small>
              </div>
            </div>
          </div>
          <div v-if="!formReadonly" class="screen-form-actions thr-side-actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="closeForm">返回</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">提交</button>
          </div>
        </aside>
      </div>
    </div>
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
  stressRefByDisease,
  defaultMicros,
  idealBodyWeight,
  ACTIVITY_OPTIONS,
  DISEASE_OPTIONS
} from '@/utils/nutritionSettingCalc'
import { FORMULA_TABS, microGroups } from '@/utils/nutritionSettingFields'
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
  { key: 'energyPerKg', label: '所需热量', unit: 'kcal/(kg·d)' },
  { key: 'energy', label: '所需热量', unit: 'kcal/d' },
  { key: 'energyKj', label: '所需热量', unit: 'kJ/d' },
  { key: 'proteinPerKg', label: '所需蛋白质', unit: 'g/(kg·d)' },
  { key: 'proteinRatio', label: '蛋白质热量比', unit: '%' },
  { key: 'protein', label: '所需蛋白质', unit: 'g/d' },
  { key: 'fatPerKg', label: '所需脂肪', unit: 'g/(kg·d)' },
  { key: 'fatRatio', label: '脂肪热量比', unit: '%' },
  { key: 'fat', label: '所需脂肪', unit: 'g/d' },
  { key: 'carbPerKg', label: '所需碳水化合物', unit: 'g/(kg·d)' },
  { key: 'carbRatio', label: '碳水化合物热量比', unit: '%' },
  { key: 'carb', label: '所需碳水化合物', unit: 'g/d' }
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
    historySettings() {
      return (this.settings || []).filter((s) => s.status !== 'active')
    },
    visibleFormulaTabs() {
      if (this.formReadonly) return [this.form.formulaTab || 'BEE']
      return this.formulaTabs
    },
    stressRefText() {
      return stressRefByDisease(this.form.diseaseOption)
    },
    macroSideSub() {
      const d = this.draft || {}
      const energy =
        (d.energyPerKg != null && d.energyPerKg !== '' ? d.energyPerKg + ' kcal/(kg·d)' : '') +
        (d.energyKj != null && d.energyKj !== '' ? (d.energyPerKg ? ' · ' : '') + d.energyKj + ' kJ/d' : '')
      const protein =
        (d.proteinPerKg != null && d.proteinPerKg !== '' ? d.proteinPerKg + ' g/(kg·d)' : '') +
        (d.proteinRatio != null && d.proteinRatio !== '' ? (d.proteinPerKg ? ' · ' : '') + '热量比 ' + d.proteinRatio + '%' : '')
      const fat =
        (d.fatPerKg != null && d.fatPerKg !== '' ? d.fatPerKg + ' g/(kg·d)' : '') +
        (d.fatRatio != null && d.fatRatio !== '' ? (d.fatPerKg ? ' · ' : '') + '热量比 ' + d.fatRatio + '%' : '')
      const carb =
        (d.carbPerKg != null && d.carbPerKg !== '' ? d.carbPerKg + ' g/(kg·d)' : '') +
        (d.carbRatio != null && d.carbRatio !== '' ? (d.carbPerKg ? ' · ' : '') + '热量比 ' + d.carbRatio + '%' : '')
      return { energy, protein, fat, carb }
    }
  },
  watch: {
    formVisible(v) {
      this.$emit('form-visible', !!v)
      this.$emit('mode-change', !!v && !this.formReadonly && this.dirty)
    }
  },
  methods: {
    settingStatusLabel,
    settingStatusType,
    settingStatusClass,
    formulaTitle(f) {
      const name = f || 'BEE'
      return name + '公式'
    },
    formatTime(t) {
      return t ? String(t).replace('T', ' ').slice(0, 19) : '-'
    },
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
      this.$emit('mode-change', true)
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
      this.$emit('form-visible', true)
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
        weightMode: row.weightMode || 'actual',
        pnKcal: (row.params && row.params.pnKcal) != null ? row.params.pnKcal : ''
      })
      if (row.params) Object.assign(this.form, row.params)
      this.draft = draftFromStoredRow(row, defaultMicros, sex, age)
      this.calcMeta = (row.params && row.params.calcMeta) || {}
      this.listVisible = false
      this.formVisible = true
      this.$emit('form-visible', true)
    },
    closeForm() {
      if (!this.formReadonly && this.dirty) {
        confirmDanger(this, {
          action: '离开',
          message: '当前设定尚未提交，确认返回？',
          okText: '确认离开'
        })
          .then(() => {
            this.finishForm()
          })
          .catch(() => {})
        return
      }
      this.finishForm()
    },
    finishForm() {
      this.formVisible = false
      this.listVisible = true
      this.$emit('form-visible', false)
      this.$emit('mode-change', false)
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
        this.$emit('form-visible', false)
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
.nsw-root {
  position: static;
}
.nsw-form-embed {
  position: absolute;
  inset: 0;
  z-index: 12;
  background: var(--hy-color-surface, #fff);
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.nsw-form-embed .screen-form-layout {
  flex: 1;
  min-height: 0;
}

/* 左栏由内部 thr-energy-scroll-body 滚动，避免与 screen-form-main 双层裁切 */
.nsw-form-embed.thr-energy-page .screen-form-main {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding-bottom: 8px;
}
.nsw-param-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px 16px;
}
.nsw-macro-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px 12px;
}
.hy-readonly {
  display: block;
  line-height: 32px;
  font-size: 13px;
  color: var(--hy-color-text);
}
.is-required {
  color: var(--hy-color-danger);
  margin-right: 2px;
}
</style>