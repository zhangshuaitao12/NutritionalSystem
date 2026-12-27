<template>
  <el-dialog
    title="快捷生成食谱"
    :visible.sync="visible"
    width="720px"
    append-to-body
    custom-class="edu-smart-dialog hy-scroll-dialog"
    top="5vh"
    destroy-on-close
    @open="onOpen"
  >
    <div v-if="smartForm" class="edu-smart-dialog__body">
    <div class="edu-smart-section">
      <div class="edu-section-title"><span>营养计划</span></div>
      <div class="hy-field-grid hy-field-grid--4 edu-smart-plan-grid">
        <div class="hy-field">
          <span class="hy-field__label"><span class="is-required">*</span>总能量</span>
          <el-input v-model.number="smartForm.kcal" type="number" size="small">
            <span slot="suffix">kcal</span>
          </el-input>
        </div>
        <div class="hy-field">
          <span class="hy-field__label">蛋白质占比</span>
          <el-input v-model.number="smartForm.proteinRatio" type="number" size="small">
            <span slot="suffix">%</span>
          </el-input>
        </div>
        <div class="hy-field">
          <span class="hy-field__label">碳水化合物占比</span>
          <el-input v-model.number="smartForm.carbRatio" type="number" size="small">
            <span slot="suffix">%</span>
          </el-input>
        </div>
        <div class="hy-field">
          <span class="hy-field__label">脂肪占比</span>
          <el-input v-model.number="smartForm.fatRatio" type="number" size="small">
            <span slot="suffix">%</span>
          </el-input>
        </div>
      </div>
      <div class="hy-field edu-smart-field-block">
        <span class="hy-field__label">餐次</span>
        <div class="edu-smart-checks">
          <el-checkbox-group v-model="smartForm.meals">
            <el-checkbox v-for="m in mealSlots" :key="m" :label="m">{{ m }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div class="hy-field edu-smart-field-block">
        <span class="hy-field__label">餐次占比</span>
        <div class="edu-smart-meal-ratio">
          <div v-if="!smartForm.meals.length" class="edu-smart-meal-bar edu-smart-meal-bar--empty">请先勾选餐次</div>
          <div v-else class="edu-smart-meal-bar">
            <div
              v-for="m in smartForm.meals"
              :key="'seg-' + m"
              class="edu-smart-meal-bar__seg"
              :style="{ width: mealBarWidth(m), background: mealColor(m) }"
            ><span>{{ m }}</span></div>
          </div>
          <div v-if="smartForm.meals.length" class="edu-smart-meal-edits">
            <label v-for="m in smartForm.meals" :key="'edit-' + m" class="edu-smart-meal-edit">
              <i :style="{ background: mealColor(m) }" />
              <span class="edu-smart-meal-edit__name">{{ m }}</span>
              <el-input v-model.number="smartForm.mealRatios[m]" size="mini" class="edu-smart-meal-edit__input" />
              <span class="edu-smart-meal-edit__unit">%</span>
            </label>
          </div>
          <div class="edu-smart-meal-sum" :class="mealRatioSumClass">
            餐次占比合计 <b>{{ mealRatioSum }}%</b>（建议 100%）
          </div>
        </div>
      </div>
    </div>

    <div class="edu-smart-section">
      <div class="edu-section-title"><span>菜品条件</span></div>
      <div class="hy-field edu-smart-field-block">
        <span class="hy-field__label">营养特性</span>
        <div class="edu-smart-checks">
          <el-checkbox-group v-model="smartForm.nutrients">
            <el-checkbox v-for="n in nutrientOpts" :key="n" :label="n">{{ n }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div class="hy-field-grid hy-field-grid--4 edu-smart-dish-grid">
        <div class="hy-field">
          <span class="hy-field__label">营养素限制</span>
          <el-select v-model="smartForm.nutrientLimit" size="small" style="width:100%">
            <el-option v-for="n in nutrientLimits" :key="n" :label="n" :value="n" />
          </el-select>
        </div>
      </div>
      <div class="hy-field-grid edu-smart-tag-grid">
        <div class="hy-field">
          <span class="hy-field__label">禁忌食物</span>
          <el-select v-model="smartForm.avoidFoods" multiple filterable allow-create default-first-option size="small" style="width:100%" placeholder="回车添加" />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">禁忌食物类</span>
          <el-select v-model="smartForm.avoidCats" multiple size="small" style="width:100%" placeholder="选择">
            <el-option v-for="c in foodCats" :key="c" :label="c" :value="c" />
          </el-select>
        </div>
        <div class="hy-field">
          <span class="hy-field__label">优先推荐食物</span>
          <el-select v-model="smartForm.preferFoods" multiple filterable allow-create default-first-option size="small" style="width:100%" placeholder="回车添加" />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">优先推荐食物类</span>
          <el-select v-model="smartForm.preferCats" multiple size="small" style="width:100%" placeholder="选择">
            <el-option v-for="c in foodCats" :key="'p-' + c" :label="c" :value="c" />
          </el-select>
        </div>
      </div>
    </div>

    <div class="edu-smart-section edu-smart-section--last">
      <div class="edu-section-title"><span>方案天数</span></div>
      <div class="edu-smart-days-row">
        <div class="hy-field">
          <span class="hy-field__label">天数</span>
          <el-input-number v-model="smartForm.days" :min="1" :max="14" size="small" />
        </div>
        <el-checkbox v-if="smartForm.days > 1" v-model="smartForm.noRepeat" class="edu-smart-norepeat-wrap">每天不重样</el-checkbox>
      </div>
    </div>
    </div>

    <div slot="footer" class="hy-modal__footer">
      <button type="button" class="hy-btn hy-btn--ghost" @click="visible = false">取消</button>
      <button type="button" class="hy-btn hy-btn--primary" @click="confirm">生成食谱</button>
    </div>
  </el-dialog>
</template>

<script>
import {
  SMART_MEAL_SLOTS,
  SMART_MEAL_RATIO_DEFAULT,
  SMART_MEAL_COLORS,
  SMART_NUTRIENT_OPTS,
  SMART_NUTRIENT_LIMITS,
  SMART_FOOD_CATS,
  defaultSmartRecipeState
} from '@/utils/smartRecipeConstants'

export default {
  name: 'EduSmartRecipeDialog',
  props: {
    value: { type: Boolean, default: false },
    smart: { type: Object, default: null }
  },
  data() {
    return {
      smartForm: defaultSmartRecipeState(),
      mealSlots: SMART_MEAL_SLOTS,
      nutrientOpts: SMART_NUTRIENT_OPTS,
      nutrientLimits: SMART_NUTRIENT_LIMITS,
      foodCats: SMART_FOOD_CATS
    }
  },
  computed: {
    visible: {
      get() { return this.value },
      set(v) { this.$emit('input', v) }
    },
    mealRatioSum() {
      const f = this.smartForm || {}
      return (f.meals || []).reduce((s, m) => s + (Number(f.mealRatios && f.mealRatios[m]) || 0), 0)
    },
    mealRatioSumClass() {
      const d = Math.abs(this.mealRatioSum - 100)
      return d <= 1 ? 'is-ok' : 'is-warn'
    }
  },
  watch: {
    value(v) {
      if (v) this.onOpen()
    }
  },
  created() {
    this.smartForm = this.mergeSmartState(defaultSmartRecipeState(), this.smart)
  },
  methods: {
    onOpen() {
      this.smartForm = this.mergeSmartState(defaultSmartRecipeState(), this.smart)
    },
    mergeSmartState(base, src) {
      src = src || {}
      return Object.assign({}, base, src, {
        meals: (src.meals && src.meals.length ? src.meals.slice() : base.meals.slice()),
        mealRatios: Object.assign({}, SMART_MEAL_RATIO_DEFAULT, src.mealRatios || {}),
        nutrients: (src.nutrients && src.nutrients.slice()) || base.nutrients.slice(),
        avoidFoods: (src.avoidFoods && src.avoidFoods.slice()) || [],
        avoidCats: (src.avoidCats && src.avoidCats.slice()) || [],
        preferFoods: (src.preferFoods && src.preferFoods.slice()) || [],
        preferCats: (src.preferCats && src.preferCats.slice()) || [],
        kcal: Number(src.kcal) > 0 ? Number(src.kcal) : base.kcal
      })
    },
    mealColor(meal) {
      const idx = SMART_MEAL_SLOTS.indexOf(meal)
      return SMART_MEAL_COLORS[idx >= 0 ? idx : 0]
    },
    mealBarWidth(meal) {
      const sum = this.mealRatioSum || 1
      const v = Number(this.smartForm.mealRatios[meal]) || 0
      return Math.max(4, (v / sum) * 100) + '%'
    },
    confirm() {
      const f = this.smartForm || defaultSmartRecipeState()
      if (!(Number(f.kcal) > 0)) {
        this.$message.warning('请填写总能量')
        return
      }
      if (!f.meals || !f.meals.length) {
        this.$message.warning('请至少勾选一个餐次')
        return
      }
      this.$emit('generate', Object.assign({}, f))
      this.visible = false
    }
  }
}
</script>