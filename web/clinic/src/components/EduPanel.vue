<template>
  <div class="edu-panel-root">
  <!-- 结构化新建：整页（对齐原型 / 开嘱） -->
  <div
    v-if="mode === 'form' && isFullPageForm"
    class="screen-form-page thr-order-page"
    :class="{
      'edu-form-page edu-edu-page': form.eduType === 'edu',
      'thr-diet-page edu-exercise-page': form.eduType === 'exercise',
      'thr-diet-page edu-recipe-page': form.eduType === 'recipe',
      'edu-form-page edu-exch-page': form.eduType === 'exchange',
      'edu-form-page edu-pagoda-page': form.eduType === 'pagoda'
    }"
  >
    <div class="screen-toolbar edu-form-toolbar">
      <div class="screen-toolbar__main">
        <div class="screen-title">{{ formPageTitle }}</div>
      </div>
    </div>

    <!-- 营养宣教 -->
    <div v-if="form.eduType === 'edu'" class="screen-form-layout">
      <div class="screen-form-main thr-order__main">
        <div class="edu-section-title">
          <span>宣教内容</span>
          <div class="edu-field__ops">
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openTemplates">引入模板</button>
          </div>
        </div>
        <edu-content-rte ref="eduRte" v-model="form.content" />
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">宣教汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>宣教名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入宣教名称" show-word-limit />
          </div>
          <div class="thr-summary-row thr-summary-row--stack">
            <em>宣教描述</em>
            <div class="edu-desc-box">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="4"
                maxlength="50"
                show-word-limit
                placeholder="请输入宣教描述"
                class="edu-desc-box__ta"
              />
            </div>
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>开具人</em><span>{{ operatorName }}</span></div>
            <div class="thr-summary-row">
              <em>开具科室</em>
              <el-select v-model="form.deptName" size="mini" style="width:140px">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </div>
          </div>
        </div>
        <div class="screen-form-actions">
          <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">确认</button>
        </div>
      </aside>
    </div>

    <!-- 运动指导 -->
    <div v-else-if="form.eduType === 'exercise'" class="screen-form-layout">
      <div class="thr-order__chrome">
        <div class="thr-order__tools">
          <el-select
            v-model="exerciseTypeId"
            clearable
            filterable
            placeholder="运动类型"
            size="small"
            style="width:200px"
          >
            <el-option v-for="t in exerciseTypes" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
          <div class="thr-order__tools-right">
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openTemplates">引入模板</button>
          </div>
        </div>
      </div>
      <div class="screen-form-main thr-order__main">
        <div class="thr-order__scroll">
          <div class="thr-diet-workspace edu-ex-workspace">
            <aside class="thr-diet-catalog edu-ex-catalog">
              <div class="thr-diet-catalog__list">
                <div v-if="!exerciseCatalog.length" class="thr-diet-catalog__empty">无匹配运动项目</div>
                <div v-for="d in exerciseCatalog" :key="d.id" class="thr-diet-catalog__item">
                  <span class="thr-diet-catalog__name" :title="d.name">
                    {{ d.name }}
                    <em class="edu-ex-met">MET {{ d.met }}</em>
                  </span>
                  <button type="button" class="hy-btn hy-btn--primary hy-btn--sm hy-btn--icon" @click="addExerciseItem(d)">+</button>
                </div>
              </div>
            </aside>
            <div class="thr-diet-main">
              <div v-if="!exerciseItems.length" class="thr-order-empty"><p>从左侧选择运动项目加入方案</p></div>
              <div v-else class="hy-table-wrap thr-diet-table-wrap">
                <table class="hy-table edu-ex-table">
                  <thead>
                    <tr>
                      <th class="edu-ex-col-name">运动项目</th>
                      <th class="edu-ex-col-met is-num">MET</th>
                      <th class="edu-ex-col-freq">频次</th>
                      <th class="edu-ex-col-count">次数</th>
                      <th class="edu-ex-col-dur">min/次</th>
                      <th class="edu-ex-col-kcal is-num">消耗</th>
                      <th class="edu-ex-col-ops">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(it, idx) in exerciseItems" :key="it.exerciseId + '-' + idx">
                      <td class="edu-ex-td-name" :title="it.name">{{ it.name }}</td>
                      <td class="is-num edu-ex-td-met">{{ it.met }}</td>
                      <td class="edu-ex-td-freq">
                        <el-select v-model="it.freqPeriod" size="mini" @change="recomputeExerciseRow(idx)">
                          <el-option v-for="f in exFreqOpts" :key="f.value" :label="f.label" :value="f.value" />
                        </el-select>
                      </td>
                      <td class="edu-ex-td-count">
                        <el-input
                          v-model.number="it.freqCount"
                          type="number"
                          size="mini"
                          class="edu-ex-num-input"
                          @change="recomputeExerciseRow(idx)"
                        >
                          <span slot="suffix" class="edu-ex-input-suffix">次</span>
                        </el-input>
                      </td>
                      <td class="edu-ex-td-dur">
                        <el-input
                          v-model.number="it.durationMin"
                          type="number"
                          size="mini"
                          class="edu-ex-num-input"
                          @change="recomputeExerciseRow(idx)"
                        >
                          <span slot="suffix" class="edu-ex-input-suffix">min</span>
                        </el-input>
                      </td>
                      <td class="is-num edu-ex-td-kcal">{{ it.kcal }}</td>
                      <td class="edu-ex-td-ops">
                        <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm edu-ex-remove" @click="removeExerciseItem(idx)">移除</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">运动汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>方案名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入方案名称" show-word-limit />
          </div>
          <div class="thr-summary-row thr-summary-row--stack">
            <em>体重</em>
            <el-input-number v-model="exerciseWeightKg" :min="1" :step="0.1" size="small" @change="recomputeAllExercise" />
            <span style="margin-left:4px">kg</span>
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>运动项目数</em><span>{{ exerciseItems.length }} 项</span></div>
            <div class="thr-summary-row">
              <em>运动消耗总量</em>
              <span class="edu-ex-total-kcal"><b>{{ exerciseTotalKcalDisplay }}</b> kcal</span>
            </div>
            <div class="thr-summary-row"><em>开具人</em><span>{{ operatorName }}</span></div>
            <div class="thr-summary-row">
              <em>开具科室</em>
              <el-select v-model="form.deptName" size="mini" style="width:140px">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </div>
          </div>
        </div>
        <div class="screen-form-actions">
          <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">确认</button>
        </div>
      </aside>
    </div>

    <!-- 食谱推荐 -->
    <div v-else-if="form.eduType === 'recipe'" class="screen-form-layout">
      <div class="thr-order__chrome">
        <div class="thr-order__tools">
          <el-input v-model="recipeKw" size="small" clearable placeholder="商品名称" class="thr-search" style="width:200px" @keyup.enter.native="searchRecipeCatalog" />
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="searchRecipeCatalog">搜索</button>
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="recipeFilterMore = !recipeFilterMore">
            {{ recipeFilterMore ? '收起筛选' : '高级搜索' }}
          </button>
          <div class="thr-order__tools-right">
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="planDaysVisible = true">调整方案</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="openTemplates">引入模板</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="printRecipeDraft">打印</button>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="smartDialogVisible = true">快捷生成</button>
          </div>
        </div>
        <div v-if="recipeFilterMore" class="thr-diet-filters thr-diet-filters--top">
          <div v-for="f in dietAdvFilterDefs" :key="f.key" class="thr-diet-filter__item">
            <el-select
              v-model="recipeAdv[f.key]"
              size="mini"
              clearable
              class="thr-diet-filter__select"
              :placeholder="'请选择' + f.label"
              @change="onRecipeAdvChange"
            >
              <el-option v-for="opt in f.options" :key="f.key + '-' + opt" :label="opt" :value="opt" />
            </el-select>
          </div>
        </div>
      </div>
      <div class="screen-form-main thr-order__main">
        <div class="thr-order__scroll">
          <div class="thr-diet-workspace">
            <aside class="thr-diet-catalog">
              <div class="hy-tabs thr-diet-catalog__tabs">
                <button type="button" :class="{ 'is-active': recipeCatalogTab === '膳食' }" @click="setRecipeCatalogTab('膳食')">膳食</button>
                <button type="button" :class="{ 'is-active': recipeCatalogTab === '食品' }" @click="setRecipeCatalogTab('食品')">食品</button>
              </div>
              <div class="thr-diet-catalog__list">
                <div v-if="!displayRecipeCatalog.length" class="thr-diet-catalog__empty">无匹配商品</div>
                <div v-for="d in displayRecipeCatalog" :key="d.id" class="thr-diet-catalog__item">
                  <span class="thr-diet-catalog__name" :title="d.name">{{ d.name }}</span>
                  <button type="button" class="hy-btn hy-btn--primary hy-btn--sm hy-btn--icon" @click="addRecipeItem(d)">+</button>
                </div>
              </div>
            </aside>
            <div class="thr-diet-main">
              <div class="thr-diet-daybar">
                <div class="hy-tabs thr-diet-daytabs hy-tabs--scroll">
                  <button
                    v-for="(day, i) in recipePlan"
                    :key="day.dateKey"
                    type="button"
                    :class="{ 'is-active': recipeActiveDay === i }"
                    @click="recipeActiveDay = i"
                  >第{{ day.day || (i + 1) }}日</button>
                </div>
              </div>
              <div v-if="!activeRecipeItems.length" class="thr-order-empty"><p>从左侧选择菜品/食品加入当日方案</p></div>
              <div v-else class="hy-table-wrap thr-diet-table-wrap">
                <table class="hy-table edu-recipe-table hy-table--sticky-ops">
                  <thead>
                    <tr>
                      <th class="thr-diet-col-meal">餐次</th>
                      <th class="thr-diet-col-kind">分类</th>
                      <th class="thr-diet-col-name">品名</th>
                      <th class="thr-diet-col-qty">数量</th>
                      <th class="thr-diet-col-unit">规格</th>
                      <th class="thr-diet-col-ing">食材说明</th>
                      <th class="thr-diet-col-num">热量(kcal)</th>
                      <th class="thr-diet-col-num">蛋白质(g)</th>
                      <th class="thr-diet-col-num">脂肪(g)</th>
                      <th class="thr-diet-col-num">碳水(g)</th>
                      <th class="thr-diet-col-ops">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(line, idx) in activeRecipeItems" :key="line._key || idx">
                      <td class="thr-diet-td-meal">
                        <el-select v-model="line.meal" size="mini" class="edu-recipe-meal-select">
                          <el-option v-for="m in recipeMeals" :key="m" :label="m" :value="m" />
                        </el-select>
                      </td>
                      <td class="thr-diet-td-kind">
                        <span
                          class="hy-tag edu-recipe-kind-tag"
                          :title="line.kind || recipeCatalogTab"
                        >{{ line.kind || recipeCatalogTab }}</span>
                      </td>
                      <td class="thr-diet-td-name">
                        <div class="thr-diet-namecell edu-recipe-namecell">
                          <overflow-tooltip
                            :text="recipeDishName(line)"
                            text-class="thr-diet-namecell__text"
                          />
                        </div>
                      </td>
                      <td class="thr-diet-td-qty">
                        <el-input-number
                          v-model="line.qty"
                          :min="0.5"
                          :step="0.5"
                          size="mini"
                          controls-position="right"
                          class="thr-qty-input edu-recipe-qty-input"
                        />
                      </td>
                      <td class="tx-muted edu-recipe-unit-td" :title="line.unit || line.amount || '份'">{{ line.unit || line.amount || '份' }}</td>
                      <td class="thr-diet-ing" :title="recipeFoodDesc(line)">{{ recipeFoodDesc(line) }}</td>
                      <td class="thr-diet-num">{{ recipeLineEnergy(line) }}</td>
                      <td class="thr-diet-num">{{ recipeLineMacro(line, 'protein') }}</td>
                      <td class="thr-diet-num">{{ recipeLineMacro(line, 'fat') }}</td>
                      <td class="thr-diet-num">{{ recipeLineMacro(line, 'carb') }}</td>
                      <td class="thr-diet-td-ops">
                        <div class="action-cell">
                          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="dupRecipeItem(idx)">添加</button>
                          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="swapRecipeItem(idx)">快捷换菜</button>
                          <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="removeRecipeItem(idx)">删除</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div class="thr-nutri-block">
          <div class="thr-nutri-block__head">
            <div class="thr-energy__title">营养素对照<span class="thr-nutri-block__hint">（当日摄入/营养设定）</span></div>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openRecipeAnalysis">营养素分析</button>
          </div>
          <div class="thr-nutri-cards">
            <div v-for="row in recipeNutriCards" :key="row.label" class="thr-nutri-card">
              <div class="thr-nutri-card__name">{{ row.label }}</div>
              <div class="thr-nutri-card__vals">
                <b>{{ row.current }}</b>
                <em>/ {{ row.target }}</em>
                <i>{{ row.unit }}</i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">食谱汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>食谱名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入食谱名称" />
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>菜品总数</em><span>{{ recipeItemTotal }} 种</span></div>
            <div class="thr-summary-row"><em>方案天数</em><span>{{ recipePlan.length }} 天</span></div>
            <div class="thr-summary-row"><em>开具人</em><span>{{ operatorName }}</span></div>
            <div class="thr-summary-row"><em>开具科室</em>
              <el-select v-model="form.deptName" size="mini" style="width:140px">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </div>
          </div>
        </div>
        <div class="screen-form-actions">
          <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">确认</button>
        </div>
      </aside>
    </div>

    <!-- 食物交换份 -->
    <div v-else-if="form.eduType === 'exchange'" class="screen-form-layout">
      <div class="screen-form-main thr-order__main">
        <div class="edu-section-title">
          <span>食谱清单</span>
          <div class="edu-field__ops">
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="openTemplates">引入模板</button>
            <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openExchangeParams">快捷生成</button>
          </div>
        </div>
        <div v-if="!hasExchPlan" class="edu-exch-meal-hint">请先「快捷生成」食谱清单</div>
        <div v-else class="edu-exch-plan">
          <div class="edu-exch-plan__block">
            <div class="hy-table-wrap">
              <table class="hy-table edu-exch-alloc-table">
                <thead>
                  <tr>
                    <th class="edu-exch-col-type">食物类型</th>
                    <th class="edu-exch-col-daily is-num">每日份数</th>
                    <th v-for="m in exchMealSlots" :key="m" class="edu-exch-col-meal is-num">{{ m }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in exchMeals.rows" :key="r.typeKey">
                    <td>{{ r.typeName }}</td>
                    <td class="is-num edu-exch-daily">{{ r.daily }}</td>
                    <td
                      v-for="m in exchMealSlots"
                      :key="m"
                      class="is-num"
                      :class="{ 'is-muted': !(r.meals && r.meals[m]) }"
                    >{{ (r.meals && r.meals[m]) || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="edu-exch-plan__block">
            <div class="edu-section-title"><span>食物选择参考</span></div>
            <div class="hy-table-wrap">
              <table class="hy-table edu-exch-guide-table">
                <thead>
                  <tr>
                    <th class="edu-exch-col-type">食物类型</th>
                    <th class="edu-exch-col-nutri">每份</th>
                    <th>等量食物</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="g in exchMeals.guides" :key="g.typeKey">
                    <td>{{ g.typeName }}</td>
                    <td class="edu-exch-guide-meta">{{ guideMeta(g) }}</td>
                    <td class="is-wrap">
                      <div class="edu-exch-guide-tags">
                        <span v-for="(f, fi) in g.foods" :key="fi" class="hy-tag">{{ f.name }} {{ f.amount }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">交换份汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>方案名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入方案名称" />
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>目标热量</em><span>{{ exchKcal }} kcal</span></div>
            <div class="thr-summary-row"><em>合计能量</em><span>{{ hasExchPlan && exchPortions ? exchPortions.totals.energy + ' kcal' : '-' }}</span></div>
            <div class="thr-summary-row"><em>蛋白质</em><span>{{ hasExchPlan && exchPortions ? exchPortions.totals.protein + ' g' : '-' }}</span></div>
            <div class="thr-summary-row"><em>脂肪</em><span>{{ hasExchPlan && exchPortions ? exchPortions.totals.fat + ' g' : '-' }}</span></div>
            <div class="thr-summary-row"><em>碳水化合物</em><span>{{ hasExchPlan && exchPortions ? exchPortions.totals.carb + ' g' : '-' }}</span></div>
            <div class="thr-summary-row"><em>开具人</em><span>{{ operatorName }}</span></div>
            <div class="thr-summary-row"><em>开具科室</em>
              <el-select v-model="form.deptName" size="mini" style="width:140px">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </div>
          </div>
        </div>
        <div class="screen-form-actions">
          <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">确认</button>
        </div>
      </aside>
    </div>

    <!-- 膳食宝塔 -->
    <div v-else-if="form.eduType === 'pagoda'" class="screen-form-layout">
      <div class="screen-form-main thr-order__main">
        <div class="edu-section-title">
          <span>膳食宝塔</span>
          <div class="edu-field__ops">
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="openTemplates">引入模板</button>
          </div>
        </div>
        <div class="edu-pagoda-main">
          <edu-pagoda-workspace
            :levels="pagodaLevels"
            :active-level.sync="pagodaActiveLevel"
            @change="onPagodaLevelsChange"
          />
        </div>
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">宝塔汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>方案名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入方案名称" show-word-limit />
          </div>
          <div class="thr-summary-row thr-summary-row--stack">
            <em>宝塔方案</em>
            <el-select v-model="pagodaId" filterable size="small" style="width:100%" placeholder="搜索并选择宝塔方案" @change="applyPagodaPreset">
              <el-option v-for="p in pagodaPresets" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>适用人群</em><span>{{ pagodaCrowdLabel }}</span></div>
            <div class="thr-summary-row"><em>层级数</em><span>{{ pagodaLevels.length }} 层</span></div>
            <div class="thr-summary-row"><em>食物类型</em><span>{{ pagodaItemCount }} 项</span></div>
            <div class="thr-summary-row"><em>开具人</em><span>{{ operatorName }}</span></div>
            <div class="thr-summary-row"><em>开具科室</em>
              <el-select v-model="form.deptName" size="mini" style="width:140px">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </div>
          </div>
        </div>
        <div class="screen-form-actions">
          <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">返回</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">确认</button>
        </div>
      </aside>
    </div>

    <div class="thr-recommend-float" :class="{ 'is-open': recommendOpen }">
      <button type="button" class="thr-recommend-float__tab" @click="toggleRecommend">智能推荐</button>
      <div class="thr-recommend-float__panel">
        <div class="thr-recommend-float__head">
          <strong>智能推荐</strong>
          <button type="button" class="hy-modal__close" aria-label="关闭" @click="recommendOpen = false">×</button>
        </div>
        <el-input
          v-model="recommendKeyword"
          size="small"
          clearable
          placeholder="搜索推荐模板"
          class="thr-recommend__search"
          @keyup.enter.native="loadRecommend"
        />
        <div v-loading="recommendLoading" class="edu-rec-list">
          <div v-if="!recommendLoading && !recommendList.length" class="thr-tpl-side-empty">暂无匹配推荐</div>
          <div v-for="t in recommendList" :key="t.id" class="thr-rec-card">
            <div class="edu-rec-card__top"><strong>{{ t.name }}</strong></div>
            <p>{{ t.reason || t.description || t.desc || t.category || '-' }}</p>
            <div class="thr-rec-card__ops">
              <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="applyRecommend(t)">应用</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog title="调整方案" :visible.sync="planDaysVisible" width="400px" append-to-body>
      <el-form label-position="top" size="small">
        <el-form-item required label="方案天数">
          <el-input-number v-model="planDaysDraft" :min="1" :max="30" />
          <span style="margin-left:8px">天</span>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="planDaysVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmPlanDays">确定</button>
      </span>
    </el-dialog>

    <edu-smart-recipe-dialog
      v-model="smartDialogVisible"
      :smart="smart"
      @generate="onSmartRecipeGenerate"
    />

    <el-dialog
      title="快捷生成"
      :visible.sync="exchParamsVisible"
      width="760px"
      append-to-body
      custom-class="edu-exch-params-dialog hy-scroll-dialog"
      top="8vh"
    >
      <div class="edu-cond-grid edu-exch-params-grid">
        <div class="hy-field">
          <span class="hy-field__label">目标热量 (kcal)</span>
          <el-input-number
            v-model="exchKcalDraft"
            :min="800"
            :max="4000"
            :step="50"
            size="small"
            controls-position="right"
            class="edu-exch-param-counter"
          />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">蛋白质供能比 (%)</span>
          <el-input-number
            v-model="exchPDraft"
            :min="0"
            :max="100"
            :step="1"
            size="small"
            controls-position="right"
            class="edu-exch-param-counter"
          />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">脂肪供能比 (%)</span>
          <el-input-number
            v-model="exchFDraft"
            :min="0"
            :max="100"
            :step="1"
            size="small"
            controls-position="right"
            class="edu-exch-param-counter"
          />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">碳水供能比 (%)</span>
          <el-input-number
            v-model="exchCDraft"
            :min="0"
            :max="100"
            :step="1"
            size="small"
            controls-position="right"
            class="edu-exch-param-counter"
          />
        </div>
      </div>
      <div class="edu-exch-params__actions">
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="importExchFromNutritionSetting">
          从营养设定带入
        </button>
        <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onRecalcExchDraftClick">
          计算每日建议份数
        </button>
      </div>
      <div
        v-if="exchPortionsDraft && exchPortionsDraft.rows && exchPortionsDraft.rows.length"
        :key="'exch-draft-' + exchPortionsRev"
        class="edu-exch-params__result"
      >
        <div class="edu-section-title"><span>类型份数</span></div>
        <div class="edu-exch-params__foot">
          <div>
            合计 <b>{{ exchPortionsDraft.totals.energy }}</b> kcal
            · 蛋白 <b>{{ exchPortionsDraft.totals.protein }}</b> g
            · 脂肪 <b>{{ exchPortionsDraft.totals.fat }}</b> g
            · 碳水 <b>{{ exchPortionsDraft.totals.carb }}</b> g
          </div>
          <div class="edu-exch-params__ratio">
            目标供能比 {{ exchDraftTargetRatio }}
            · 实际 {{ exchDraftActualRatio }}
          </div>
        </div>
        <div class="hy-table-wrap edu-exch-params-table">
          <table class="hy-table">
            <thead>
              <tr>
                <th>食物类型</th>
                <th class="is-num edu-exch-col-serv">份数</th>
                <th class="is-num">能量</th>
                <th class="is-num">蛋白</th>
                <th class="is-num">脂肪</th>
                <th class="is-num">碳水</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, idx) in exchPortionsDraft.rows" :key="r.key + '-' + exchPortionsRev">
                <td>{{ r.name }}</td>
                <td class="is-num">
                  <el-input-number
                    v-model="r.servings"
                    :min="0"
                    :step="1"
                    size="mini"
                    controls-position="right"
                    class="edu-exch-portion-input"
                    @change="(v) => onExchServChange(idx, v)"
                  />
                </td>
                <td class="is-num">{{ r.energy }}</td>
                <td class="is-num">{{ r.protein }}</td>
                <td class="is-num">{{ r.fat }}</td>
                <td class="is-num">{{ r.carb }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="exchParamsVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmExchangeParams">确定</button>
      </span>
    </el-dialog>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      @insert="applySnippets"
    />
  </div>

  <!-- 列表 / 详情 -->
  <div v-else class="edu-split">
    <div class="edu-split__list">
      <div class="edu-split__list-hd">
        <span class="edu-split__list-title">宣教记录</span>
        <el-dropdown trigger="click" @command="startNew">
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm">
            新增 <span style="opacity:.75">▾</span>
          </button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="t in eduTypes" :key="t.type" :command="t.type">{{ t.label }}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <div v-loading="loading" class="edu-list-body">
        <div v-if="!list.length" class="edu-list-empty">暂无宣教记录</div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="edu-list-item"
          :class="{ 'is-active': selectedId === row.id }"
          @click="openDetail(row)"
        >
          <div class="edu-list-item__top">
            <div class="edu-list-item__name" :title="row.title">{{ row.title }}</div>
            <span
              class="edu-list-item__type"
              :class="'edu-list-item__type--' + (row.eduType || 'edu')"
            >{{ typeShort(row.eduType) }}</span>
          </div>
          <div class="edu-list-item__meta">
            <span>{{ row.eduTime || '-' }}</span>
          </div>
        </button>
      </div>
    </div>

    <div class="edu-split__main">
      <div v-if="mode === 'empty'" class="edu-split__empty">
        <p>暂无选中记录</p>
        <button type="button" class="hy-btn hy-btn--primary" @click="startNew('edu')">新增营养宣教</button>
      </div>

      <template v-else-if="mode === 'detail' && current">
        <div class="edu-panel-page">
          <div class="edu-panel-hd">
            <div>
              <div class="screen-title">{{ current.title || '营养宣教详情' }}</div>
              <div class="screen-hint">
                {{ current.eduTime || '-' }} · {{ current.operatorName || '-' }} · {{ current.deptName || '-' }}
              </div>
            </div>
            <div class="ops edu-panel-hd__ops">
              <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="mode = 'empty'; selectedId = null">返回</button>
              <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onPrint">打印</button>
              <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="onVoid">作废</button>
            </div>
          </div>
          <div class="edu-panel-body">
          <!-- 营养宣教详情 -->
          <template v-if="detailStruct.kind === 'edu' || current.eduType === 'edu'">
            <div class="edu-detail-meta">
              <div>
                <span class="edu-detail-meta__label">宣教描述</span>
                {{ current.description || '-' }}
              </div>
            </div>
            <div class="edu-section-title"><span>宣教内容</span></div>
            <div class="edu-content-view" v-html="detailEduHtml" />
          </template>

          <!-- 运动指导详情 -->
          <template v-else-if="detailStruct.kind === 'exercise' || current.eduType === 'exercise'">
            <div class="edu-detail-meta">
              <div>
                <span class="edu-detail-meta__label">体重</span>
                {{ detailStruct.weightKg != null ? detailStruct.weightKg : '-' }} kg
              </div>
              <div>
                <span class="edu-detail-meta__label">运动消耗总量</span>
                <b>{{ detailExerciseTotal }}</b> kcal
              </div>
            </div>
            <div v-if="!detailExerciseItems.length" class="basis-text">{{ detailStruct.text || current.content || '-' }}</div>
            <div v-else class="hy-table-wrap">
              <table class="hy-table edu-ex-table">
                <thead>
                  <tr>
                    <th>运动项目</th>
                    <th class="is-num">MET</th>
                    <th>频次</th>
                    <th class="is-num">次数</th>
                    <th class="is-num">min/次</th>
                    <th class="is-num">单次消耗</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(it, idx) in detailExerciseItems" :key="idx">
                    <td>{{ it.name }}</td>
                    <td class="is-num">{{ it.met }}</td>
                    <td>{{ freqPeriodLabel(it.freqPeriod) }}</td>
                    <td class="is-num">{{ it.freqCount || '-' }}</td>
                    <td class="is-num">{{ it.durationMin != null ? it.durationMin : it.duration }}</td>
                    <td class="is-num">{{ it.kcal }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <!-- 食谱详情 -->
          <template v-else-if="detailStruct.kind === 'recipe'">
            <div class="edu-detail-meta">
              <div><span class="edu-detail-meta__label">能量</span><b>{{ detailRecipeNutri.energy }}</b> kcal</div>
              <div><span class="edu-detail-meta__label">蛋白质</span><b>{{ detailRecipeNutri.protein }}</b> g</div>
              <div><span class="edu-detail-meta__label">脂肪</span><b>{{ detailRecipeNutri.fat }}</b> g</div>
              <div><span class="edu-detail-meta__label">碳水化合物</span><b>{{ detailRecipeNutri.carb }}</b> g</div>
            </div>
            <div class="edu-recipe-detail">
              <div class="thr-diet-daybar" style="margin-bottom:8px">
                <div class="hy-tabs thr-diet-daytabs hy-tabs--scroll">
                  <button
                    v-for="(day, i) in detailStruct.plan"
                    :key="day.dateKey || i"
                    type="button"
                    :class="{ 'is-active': detailRecipeDay === i }"
                    @click="detailRecipeDay = i"
                  >第{{ day.day || (i + 1) }}日</button>
                </div>
              </div>
              <div v-if="!detailRecipeDayItems.length" class="thr-order-empty"><p>暂无食谱明细</p></div>
              <div v-else class="hy-table-wrap thr-diet-table-wrap">
                <table class="hy-table edu-recipe-table">
                  <thead>
                    <tr>
                      <th>餐次</th><th>分类</th><th>品名</th><th class="is-num">数量</th><th>规格</th>
                      <th>食材说明</th><th class="is-num">热量(kcal)</th><th class="is-num">蛋白质(g)</th><th class="is-num">脂肪(g)</th><th class="is-num">碳水(g)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(line, idx) in detailRecipeDayItems" :key="idx">
                      <td>{{ line.meal || '-' }}</td>
                      <td>{{ line.kind || '-' }}</td>
                      <td class="thr-diet-td-name">
                        <overflow-tooltip :text="recipeDishName(line)" text-class="thr-diet-namecell__text" />
                      </td>
                      <td class="is-num">{{ line.qty != null ? line.qty : 1 }}</td>
                      <td>{{ line.unit || line.amount || '份' }}</td>
                      <td class="thr-diet-ing">{{ recipeFoodDesc(line) }}</td>
                      <td class="is-num">{{ recipeLineEnergy(line) }}</td>
                      <td class="is-num">{{ recipeLineMacro(line, 'protein') }}</td>
                      <td class="is-num">{{ recipeLineMacro(line, 'fat') }}</td>
                      <td class="is-num">{{ recipeLineMacro(line, 'carb') }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>

          <!-- 交换份详情 -->
          <template v-else-if="detailStruct.kind === 'exchange'">
            <div class="edu-detail-meta">
              <div>
                <span class="edu-detail-meta__label">目标热量</span>
                <b>{{ (detailStruct.portions && detailStruct.portions.targetKcal) || detailStruct.exchKcal || '-' }}</b> kcal
              </div>
              <div>
                <span class="edu-detail-meta__label">供能比 P/F/C</span>
                {{ detailExchRatioLabel }}
              </div>
              <div v-if="detailStruct.portions && detailStruct.portions.totals">
                <span class="edu-detail-meta__label">合计能量</span>
                <b>{{ detailStruct.portions.totals.energy }}</b> kcal
              </div>
            </div>
            <div v-if="!(detailStruct.meals && detailStruct.meals.rows && detailStruct.meals.rows.length)" class="edu-exch-meal-hint">暂无交换份清单</div>
            <div v-else class="edu-exch-plan" style="max-height:none;overflow:visible">
              <div class="edu-exch-plan__block">
                <div class="hy-table-wrap">
                  <table class="hy-table edu-exch-alloc-table">
                    <thead>
                      <tr>
                        <th class="edu-exch-col-type">食物类型</th>
                        <th class="edu-exch-col-daily is-num">每日份数</th>
                        <th v-for="m in (detailStruct.meals.mealSlots || exchMealSlots)" :key="m" class="edu-exch-col-meal is-num">{{ m }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="r in detailStruct.meals.rows" :key="r.typeKey">
                        <td>{{ r.typeName }}</td>
                        <td class="is-num edu-exch-daily">{{ r.daily }}</td>
                        <td
                          v-for="m in (detailStruct.meals.mealSlots || exchMealSlots)"
                          :key="m"
                          class="is-num"
                          :class="{ 'is-muted': !(r.meals && r.meals[m]) }"
                        >{{ (r.meals && r.meals[m]) || '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-if="detailStruct.meals.guides && detailStruct.meals.guides.length" class="edu-exch-plan__block">
                <div class="edu-section-title"><span>食物选择参考</span></div>
                <div class="hy-table-wrap">
                  <table class="hy-table edu-exch-guide-table">
                    <thead>
                      <tr>
                        <th class="edu-exch-col-type">食物类型</th>
                        <th class="edu-exch-col-nutri">每份</th>
                        <th>等量食物</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="g in detailStruct.meals.guides" :key="g.typeKey">
                        <td>{{ g.typeName }}</td>
                        <td class="edu-exch-guide-meta">{{ guideMeta(g) }}</td>
                        <td class="is-wrap">
                          <div class="edu-exch-guide-tags">
                            <span v-for="(f, fi) in g.foods" :key="fi" class="hy-tag">{{ f.name }} {{ f.amount }}</span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </template>

          <!-- 宝塔详情 -->
          <template v-else-if="detailStruct.kind === 'pagoda'">
            <edu-pagoda-workspace
              v-if="detailPagodaLevels.length"
              :levels="detailPagodaLevels"
              :active-level.sync="detailPagodaActiveLevel"
              :readonly="true"
            />
            <div v-else-if="detailStruct.pagoda && detailStruct.pagoda.layers" class="edu-pagoda-main" style="overflow:visible;max-height:none">
              <div class="edu-pagoda-visual">
                <div v-for="(l, i) in detailStruct.pagoda.layers" :key="i" class="edu-pagoda-visual__row">
                  {{ l.name }} · {{ l.defValue }}{{ l.unit }}
                </div>
              </div>
            </div>
          </template>

          <!-- 纯文本 / 旧数据 -->
          <div v-else class="diag-field is-block">
            <em>内容</em>
            <div class="basis-text">{{ detailStruct.text || current.content || '-' }}</div>
          </div>
          </div>
        </div>
      </template>
    </div>

  </div>

  <edu-tpl-import-modal
    ref="eduTplModal"
    :edu-type="form.eduType"
    :weight-kg="exerciseWeightKg"
    @import="onTplImport"
  />
  <edu-tpl-save-modal ref="eduTplSaveModal" />

  <nutrient-analysis-dialog
    :visible.sync="recipeAnalysisVisible"
    :orders="recipeAnalysisOrders"
    :setting="recipeActiveSetting"
    :diet-days="recipeDietDaysForAnalysis"
    :from-create="true"
    create-category="膳食"
    channel="diet"
  />
  </div>
</template>

<script>
import {
  listEduRecordsApi,
  listEduTemplatesApi,
  submitEduApi,
  voidEduApi,
  listProductsApi,
  activeSettingApi,
  listOrdersApi
} from '@/api'
import { getUser } from '@/auth/session'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import EduContentRte from '@/components/EduContentRte.vue'
import EduPagodaWorkspace from '@/components/EduPagodaWorkspace.vue'
import EduTplImportModal from '@/components/EduTplImportModal.vue'
import EduTplSaveModal from '@/components/EduTplSaveModal.vue'
import EduSmartRecipeDialog from '@/components/EduSmartRecipeDialog.vue'
import NutrientAnalysisDialog from '@/components/NutrientAnalysisDialog.vue'
import OverflowTooltip from '@/components/OverflowTooltip.vue'
import {
  dietProductMatchesAdv,
  buildDietAdvFilterDefs,
  enrichDietProducts,
  emptyDietAdvFilters
} from '@/utils/therapyProductAdv'
import { defaultSmartRecipeState } from '@/utils/smartRecipeConstants'
import {
  PAGODA_PRESETS,
  getPagodaPresetById,
  clonePagodaLevels,
  countPagodaItems,
  formatPagodaCrowd,
  matchPagodaPatient
} from '@/utils/pagodaPresets'
import {
  getExerciseTypes,
  searchExerciseLib,
  EX_FREQ_OPTS,
  normalizeExerciseItem,
  recomputeExerciseKcals,
  exerciseTotalKcal,
  calcExerciseKcal,
  freqPeriodLabel
} from '@/utils/exerciseCatalog'
import {
  hasPersonalTemplateName,
  listPersonalTemplates,
  savePersonalTemplate
} from '@/utils/personalTemplates'
import {
  personalTplBiz,
  parseExerciseTemplate,
  parseRecipeTemplate,
  parseExchangeTemplate,
  serializeExerciseTemplate,
  serializeExchangeTemplate,
  rankEduRecommendations,
  eduSaveTplMeta,
  mergePagodaTemplateSources,
  parsePagodaTemplate,
  serializePagodaTemplate
} from '@/utils/eduTemplateHelpers'
import { draftFromStoredRow } from '@/utils/nutritionSettingUi'
import { defaultMicros } from '@/utils/nutritionSettingCalc'
import { openPrintPreview } from '@/utils/printPreview'
import { recipePlanPrintSections, formatRecipePrintTitle } from '@/utils/recipePrint'
import { recipePlanToDietDays } from '@/utils/therapyOrderSnap'
import {
  isStructuredEduType,
  emptyRecipeDays,
  resizeRecipePlan,
  recipeItemCount,
  sumPlanNutrients,
  generateSmartRecipe,
  RECIPE_MEALS,
  calcExchangePortions,
  updateExchangePortionServings,
  buildExchangeMealList,
  normalizeExchangeMeals,
  hasExchangePlan,
  validateExchangeRatios,
  normalizeExchangeRatios,
  EXCHANGE_MEAL_SLOTS,
  serializeRecipeContent,
  serializePagodaContent,
  packEduContent,
  parseEduContent,
  displayEduText
} from '@/utils/eduBuilders'

export default {
  name: 'EduPanel',
  components: {
    ClinicalInsertDialog,
    EduContentRte,
    EduPagodaWorkspace,
    EduTplImportModal,
    EduTplSaveModal,
    EduSmartRecipeDialog,
    NutrientAnalysisDialog,
    OverflowTooltip
  },
  props: {
    encounterId: { type: String, required: true },
    patientProfile: { type: Object, default: null }
  },
  data() {
    return {
      loading: false,
      list: [],
      mode: 'empty',
      selectedId: null,
      current: null,
      eduTypes: [
        { type: 'edu', label: '营养宣教' },
        { type: 'exercise', label: '运动指导' },
        { type: 'recipe', label: '食谱推荐' },
        { type: 'exchange', label: '食谱推荐-食物交换份法' },
        { type: 'pagoda', label: '膳食宝塔' }
      ],
      deptOptions: ['营养科', '内科', '外科', 'ICU', '内分泌科'],
      form: { eduType: 'exercise', eduTime: '', title: '', description: '', content: '', deptName: '营养科' },
      submitting: false,
      tplVisible: false,
      tplLoading: false,
      tplKeyword: '',
      templates: [],
      personalTemplates: [],
      snippetVisible: false,
      recommendOpen: false,
      recommendLoading: false,
      recommendKeyword: '',
      recommendList: [],
      // recipe
      recipeMeals: RECIPE_MEALS,
      recipePlan: [],
      recipeActiveDay: 0,
      recipeCatalogTab: '膳食',
      recipeCatalogRaw: [],
      recipeKw: '',
      recipeFilterMore: false,
      recipeAdv: emptyDietAdvFilters(),
      recipeSettingTargets: null,
      recipeAnalysisVisible: false,
      recipeAnalysisOrders: [],
      recipeActiveSetting: null,
      recipeLineSeq: 0,
      planDaysVisible: false,
      planDaysDraft: 3,
      smartDialogVisible: false,
      smart: defaultSmartRecipeState(),
      // exchange
      exchKcal: 1800,
      exchP: 15,
      exchF: 25,
      exchC: 60,
      exchPortions: null,
      exchMeals: null,
      exchParamsVisible: false,
      exchKcalDraft: 1800,
      exchPDraft: 15,
      exchFDraft: 25,
      exchCDraft: 60,
      exchPortionsDraft: null,
      exchPortionsRev: 0,
      exchMealSlots: EXCHANGE_MEAL_SLOTS,
      // pagoda
      pagodaPresets: PAGODA_PRESETS,
      pagodaId: 'pg-resident',
      pagodaLevels: clonePagodaLevels(((getPagodaPresetById('pg-resident') || {}).levels) || []),
      pagodaActiveLevel: 0,
      detailPagodaActiveLevel: 0,
      detailRecipeDay: 0,
      // exercise form
      exerciseTypes: getExerciseTypes(),
      exFreqOpts: EX_FREQ_OPTS,
      exerciseTypeId: '',
      exerciseItems: [],
      exerciseWeightKg: 60
    }
  },
  computed: {
    detailStruct() {
      if (!this.current) return { kind: 'plain', text: '' }
      return parseEduContent(this.current.content, this.current.eduType)
    },
    detailRecipeNutri() {
      return sumPlanNutrients((this.detailStruct && this.detailStruct.plan) || [])
    },
    detailRecipeDayItems() {
      const plan = (this.detailStruct && this.detailStruct.plan) || []
      const day = plan[this.detailRecipeDay]
      return (day && day.items) || []
    },
    detailExchRatioLabel() {
      const p = this.detailStruct && this.detailStruct.portions
      if (p && p.ratios) {
        return 'P' + p.ratios.protein + '% / F' + p.ratios.fat + '% / C' + p.ratios.carb + '%'
      }
      return '-'
    },
    isStructured() {
      return isStructuredEduType(this.form.eduType)
    },
    isFullPageForm() {
      const t = this.form.eduType
      return isStructuredEduType(t) || t === 'edu' || t === 'exercise'
    },
    exerciseCatalog() {
      return searchExerciseLib({ typeId: this.exerciseTypeId || '' })
    },
    exerciseTotalKcalDisplay() {
      return exerciseTotalKcal(this.exerciseItems)
    },
    detailEduHtml() {
      if (!this.current) return ''
      const s = this.detailStruct
      if (s.html) return s.html
      const raw = String(this.current.content || '').trim()
      if (s.kind === 'edu' && s.text && !s.html) {
        return this.plainTextToDetailHtml(s.text)
      }
      if ((s.kind === 'plain' || !s.html) && (this.current.eduType === 'edu' || !this.current.eduType)) {
        if (raw.charAt(0) === '{') return this.plainTextToDetailHtml(s.text || '')
        return this.plainTextToDetailHtml(raw)
      }
      return s.html || this.plainTextToDetailHtml(s.text || raw)
    },
    detailExerciseItems() {
      const s = this.detailStruct
      if (s.kind === 'exercise' && s.items && s.items.length) {
        return recomputeExerciseKcals(s.items, s.weightKg)
      }
      return []
    },
    detailExerciseTotal() {
      const items = this.detailExerciseItems
      return exerciseTotalKcal(items)
    },
    formPageTitle() {
      const t = this.form.eduType
      if (t === 'edu') return '新建营养宣教'
      if (t === 'exercise') return '新建运动指导'
      if (t === 'recipe') return '新建食谱推荐'
      if (t === 'exchange') return '新建食谱 · 食物交换份法'
      if (t === 'pagoda') return '新建膳食宝塔方案'
      return '新建' + this.currentTypeLabel
    },
    operatorName() {
      const u = getUser()
      return (u && u.displayName) || '李营养（demo）'
    },
    currentTypeLabel() {
      const hit = this.eduTypes.find((t) => t.type === this.form.eduType)
      return hit ? hit.label : '营养宣教'
    },
    contentPlaceholder() {
      if (this.form.eduType === 'exercise') return '填写运动项目、频次、时长与注意事项，或从资料模板带入'
      return '可手工填写，或从资料模板带入'
    },
    mergedTemplates() {
      return [].concat(this.personalTemplates || [], this.templates || [])
    },
    activeRecipeItems() {
      const day = this.recipePlan[this.recipeActiveDay]
      return (day && day.items) || []
    },
    recipeItemTotal() {
      return recipeItemCount(this.recipePlan)
    },
    recipeNutri() {
      return sumPlanNutrients(this.recipePlan)
    },
    hasExchPlan() {
      return hasExchangePlan(this.exchMeals)
    },
    exchDraftTargetRatio() {
      const p = this.exchPortionsDraft
      const r = p && p.ratios
      if (r && r.protein != null && r.fat != null && r.carb != null) {
        return r.protein + '/' + r.fat + '/' + r.carb
      }
      return this.exchPDraft + '/' + this.exchFDraft + '/' + this.exchCDraft
    },
    exchDraftActualRatio() {
      const p = this.exchPortionsDraft
      const a = p && p.actualRatios
      if (!a) return '0/0/0'
      return a.protein + '/' + a.fat + '/' + a.carb
    },
    pagodaCrowdLabel() {
      return formatPagodaCrowd(getPagodaPresetById(this.pagodaId))
    },
    pagodaItemCount() {
      return countPagodaItems(this.pagodaLevels)
    },
    detailPagodaLevels() {
      const s = this.detailStruct
      if (s.levels && s.levels.length) return s.levels
      return []
    },
    recipeDayNutri() {
      const day = this.recipePlan[this.recipeActiveDay]
      return sumPlanNutrients(day ? [day] : [])
    },
    dietAdvFilterDefs() {
      return buildDietAdvFilterDefs(this.recipeCatalogRaw)
    },
    recipeDietDaysForAnalysis() {
      return recipePlanToDietDays(this.recipePlan)
    },
    displayRecipeCatalog() {
      return (this.recipeCatalogRaw || []).filter((p) => dietProductMatchesAdv(p, this.recipeAdv))
    },
    recipeTargets() {
      const t = this.recipeSettingTargets
      if (t && Number(t.energy) > 0) {
        return {
          energy: Number(t.energy) || 1800,
          protein: Number(t.protein) || 70,
          fat: Number(t.fat) || 60,
          carb: Number(t.carb) || 250
        }
      }
      return { energy: 1800, protein: 70, fat: 60, carb: 250 }
    },
    recipeNutriCards() {
      const cur = this.recipeDayNutri
      const tgt = this.recipeTargets
      return [
        { label: '能量', current: cur.energy, target: tgt.energy, unit: 'kcal' },
        { label: '蛋白质', current: cur.protein, target: tgt.protein, unit: 'g' },
        { label: '脂肪', current: cur.fat, target: tgt.fat, unit: 'g' },
        { label: '碳水', current: cur.carb, target: tgt.carb, unit: 'g' }
      ]
    },
    recipeMealEnergyList() {
      const day = this.recipePlan[this.recipeActiveDay]
      const map = {}
      ;(this.recipeMeals || []).forEach((m) => { map[m] = 0 })
      ;((day && day.items) || []).forEach((line) => {
        const m = line.meal || '午餐'
        map[m] = (map[m] || 0) + this.recipeLineEnergy(line)
      })
      return Object.keys(map)
        .filter((k) => map[k] > 0)
        .map((meal) => ({ meal, kcal: map[meal] }))
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) this.reload()
      }
    },
    'form.eduType'(type, prev) {
      if (this.mode !== 'form') return
      if (isStructuredEduType(type) && type !== prev) {
        this.initStructuredDraft(type)
      }
      if (type === 'exercise' && type !== prev) {
        this.initExerciseDraft()
      }
      if (type === 'edu' && type !== prev) {
        this.form.content = ''
      }
      this.recommendList = []
      if (this.recommendOpen) this.loadRecommend()
    }
  },
  methods: {
    freqPeriodLabel,
    plainTextToDetailHtml(text) {
      const s = String(text || '')
      if (!s) return ''
      if (/<[a-z][\s\S]*>/i.test(s)) return s
      return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>')
    },
    typeShort(eduType) {
      const m = { edu: '宣教', exercise: '运动', recipe: '食谱', exchange: '交换份', pagoda: '宝塔' }
      return m[eduType] || '宣教'
    },
    initExerciseDraft() {
      this.exerciseItems = []
      this.exerciseWeightKg = 60
      this.exerciseTypeId = ''
    },
    addExerciseItem(row) {
      if (!row || !row.id) return
      const it = normalizeExerciseItem({ exerciseId: row.id })
      it.kcal = this.exerciseSessionKcal(it)
      this.exerciseItems.push(it)
    },
    removeExerciseItem(idx) {
      this.exerciseItems.splice(idx, 1)
    },
    exerciseSessionKcal(it) {
      return calcExerciseKcal(it.met, it.durationMin, this.exerciseWeightKg)
    },
    recomputeExerciseRow(idx) {
      const it = this.exerciseItems[idx]
      if (!it) return
      it.kcal = this.exerciseSessionKcal(it)
      this.$set(this.exerciseItems, idx, Object.assign({}, it))
    },
    recomputeAllExercise() {
      this.exerciseItems = recomputeExerciseKcals(this.exerciseItems, this.exerciseWeightKg)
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
    nowStr() {
      const d = new Date()
      const p = (n) => (n < 10 ? '0' + n : '' + n)
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
    },
    defaultTitle(type) {
      if (type === 'exercise') return '运动指导方案'
      if (type === 'recipe') return '食谱推荐'
      if (type === 'exchange') return '食物交换份食谱'
      if (type === 'pagoda') return '膳食宝塔方案'
      return '营养宣教'
    },
    async reload() {
      this.loading = true
      try {
        const res = await listEduRecordsApi(this.encounterId)
        this.list = res.data || []
        if (this.selectedId) {
          this.current = this.list.find((x) => x.id === this.selectedId) || null
          if (!this.current) {
            this.mode = 'empty'
            this.selectedId = null
          }
        }
      } finally {
        this.loading = false
      }
    },
    initStructuredDraft(type) {
      if (type === 'recipe') {
        this.recipePlan = emptyRecipeDays(3)
        this.recipeActiveDay = 0
        this.recipeCatalogTab = '膳食'
        this.recipeKw = ''
        this.recipeFilterMore = false
        this.recipeAdv = emptyDietAdvFilters()
        this.loadRecipeSettingTargets()
        this.searchRecipeCatalog()
      } else if (type === 'exchange') {
        this.exchKcal = 1800
        this.exchP = 15
        this.exchF = 25
        this.exchC = 60
        this.exchPortions = null
        this.exchMeals = null
      } else if (type === 'pagoda') {
        const pg = matchPagodaPatient(this.patientProfile) || getPagodaPresetById('pg-resident')
        this.pagodaId = (pg && pg.id) || 'pg-resident'
        this.pagodaLevels = clonePagodaLevels((pg && pg.levels) || [])
        this.pagodaActiveLevel = 0
        if (pg && pg.name) {
          this.form.title = pg.name
        }
      }
    },
    startNew(type) {
      const eduType = type || 'exercise'
      this.mode = 'form'
      this.selectedId = null
      this.current = null
      this.recommendOpen = true
      this.recommendKeyword = ''
      this.form = {
        eduType,
        eduTime: this.nowStr(),
        title: this.defaultTitle(eduType),
        description: '',
        content: '',
        deptName: '营养科'
      }
      if (isStructuredEduType(eduType)) {
        this.initStructuredDraft(eduType)
      } else if (eduType === 'exercise') {
        this.initExerciseDraft()
        const w = this.patientProfile && this.patientProfile.weightKg
        if (w) this.exerciseWeightKg = Number(w) || 60
      }
      this.recommendList = []
      this.loadRecommend()
    },
    toggleRecommend() {
      this.recommendOpen = !this.recommendOpen
      if (this.recommendOpen && !this.recommendList.length) this.loadRecommend()
    },
    async loadRecommend() {
      this.recommendLoading = true
      try {
        const eduType = this.form.eduType || 'edu'
        const res = await listEduTemplatesApi({
          scope: 'public',
          eduType,
          keyword: this.recommendKeyword || undefined
        })
        let pool = res.data || []
        if (eduType === 'pagoda') {
          pool = mergePagodaTemplateSources(pool)
        }
        this.recommendList = rankEduRecommendations(pool, {
          eduType,
          patient: this.patientProfile,
          keyword: this.recommendKeyword
        }).slice(0, 12)
      } finally {
        this.recommendLoading = false
      }
    },
    applyRecommend(t) {
      this.applyTpl(t, false)
    },
    openDetail(row) {
      this.mode = 'detail'
      this.selectedId = row.id
      this.current = row
      this.detailRecipeDay = 0
      this.detailPagodaActiveLevel = 0
    },
    cancelForm() {
      const t = this.form.eduType
      const titleDirty = this.form.title && this.form.title.trim() && this.form.title !== this.defaultTitle(t)
      let dirty = false
      if (t === 'recipe') {
        dirty = this.recipeItemTotal > 0 || titleDirty
      } else if (t === 'exchange') {
        dirty = this.hasExchPlan || titleDirty
      } else if (t === 'pagoda') {
        dirty = titleDirty || (this.pagodaLevels && this.pagodaLevels.length > 0)
      } else if (t === 'edu') {
        const plain = String(this.form.content || '').replace(/<[^>]+>/g, '').trim()
        dirty = titleDirty || !!plain || !!(this.form.description && this.form.description.trim())
      } else if (t === 'exercise') {
        dirty = titleDirty || this.exerciseItems.length > 0
      } else {
        dirty = titleDirty || !!(this.form.content && this.form.content.trim())
      }
      if (dirty) {
        this.$confirm('当前有未提交内容，确认离开？', '提示', { type: 'warning' })
          .then(() => { this.mode = 'empty' })
          .catch(() => {})
        return
      }
      this.mode = 'empty'
    },
    openTemplates() {
      const modal = this.$refs.eduTplModal
      if (modal) modal.open()
    },
    onTplImport({ tpl, mode }) {
      this.applyTpl(tpl, mode === 'merge')
    },
    async loadTemplates() {
      this.tplLoading = true
      try {
        const res = await listEduTemplatesApi({ keyword: this.tplKeyword || undefined })
        this.templates = res.data || []
        this.personalTemplates = listPersonalTemplates('edu')
      } finally {
        this.tplLoading = false
      }
    },
    buildContentForSave() {
      if (this.form.eduType === 'recipe') {
        return packEduContent('recipe', { plan: this.recipePlan })
      }
      if (this.form.eduType === 'exchange') {
        return packEduContent('exchange', {
          meals: this.exchMeals,
          portions: this.exchPortions,
          exchKcal: this.exchKcal
        })
      }
      if (this.form.eduType === 'pagoda') {
        const preset = getPagodaPresetById(this.pagodaId)
        return packEduContent('pagoda', {
          pagodaId: this.pagodaId,
          levels: this.pagodaLevels,
          name: this.form.title || (preset && preset.name),
          crowd: preset && preset.crowd
        })
      }
      if (this.form.eduType === 'edu') {
        return packEduContent('edu', { html: this.form.content })
      }
      if (this.form.eduType === 'exercise') {
        this.recomputeAllExercise()
        return packEduContent('exercise', {
          items: this.exerciseItems,
          weightKg: this.exerciseWeightKg
        })
      }
      return this.form.content || ''
    },
    buildTplText() {
      if (this.form.eduType === 'recipe') return serializeRecipeContent(this.recipePlan)
      if (this.form.eduType === 'exchange') {
        return serializeExchangeTemplate(this.exchMeals, this.exchPortions, {
          kcal: this.exchKcal,
          proteinPct: this.exchP,
          fatPct: this.exchF,
          carbPct: this.exchC
        })
      }
      if (this.form.eduType === 'pagoda') {
        const preset = getPagodaPresetById(this.pagodaId)
        return serializePagodaContent({
          name: this.form.title || (preset && preset.name),
          crowd: preset && preset.crowd,
          levels: this.pagodaLevels
        })
      }
      return this.form.content || ''
    },
    saveTpl() {
      const eduType = this.form.eduType || 'edu'
      let content = ''
      if (eduType === 'exercise') {
        if (!String(this.form.title || '').trim()) {
          this.$message.warning('请先填写方案名称')
          return
        }
        if (!this.exerciseItems.length) {
          this.$message.warning('请先添加运动项目')
          return
        }
        this.recomputeAllExercise()
        content = serializeExerciseTemplate(this.exerciseItems, '')
      } else if (eduType === 'exchange') {
        if (!this.exchPortions) {
          this.$message.warning('请先计算每日建议份数')
          return
        }
        content = serializeExchangeTemplate(this.exchMeals, this.exchPortions, {
          kcal: this.exchKcal,
          proteinPct: this.exchP,
          fatPct: this.exchF,
          carbPct: this.exchC
        })
      } else if (eduType === 'recipe') {
        if (!String(this.form.title || '').trim()) {
          this.$message.warning('请先填写食谱名称')
          return
        }
        if (!this.recipeItemTotal) {
          this.$message.warning('请添加菜品或快捷生成食谱')
          return
        }
        content = JSON.stringify({ crowd: '', plan: this.recipePlan })
      } else if (eduType === 'pagoda') {
        if (!this.pagodaLevels || !this.pagodaLevels.length) {
          this.$message.warning('请先配置膳食宝塔')
          return
        }
        const preset = getPagodaPresetById(this.pagodaId)
        content = serializePagodaTemplate(this.pagodaLevels, {
          pagodaId: this.pagodaId,
          name: this.form.title || (preset && preset.name),
          crowd: (preset && preset.crowd) || ''
        })
      } else if (eduType === 'edu') {
        const plain = String(this.form.content || '').replace(/<[^>]+>/g, '').trim()
        if (!String(this.form.title || '').trim() && !plain) {
          this.$message.warning('请先填写宣教内容')
          return
        }
        content = this.form.content || ''
      } else {
        content = this.isStructured ? this.buildTplText() : this.form.content
      }
      if (!content || !String(content).trim()) {
        this.$message.warning('请先填写宣教内容')
        return
      }
      const biz = personalTplBiz(eduType)
      const meta = eduSaveTplMeta(eduType)
      const modal = this.$refs.eduTplSaveModal
      if (!modal) return
      const payloadContent = content
      modal.open({
        title: meta.title,
        categories: meta.categories,
        defaultCategory: meta.defaultCategory,
        defaultName: this.form.title || '',
        defaultDesc: this.form.description || '',
        nameMax: meta.nameMax,
        descMax: meta.descMax,
        onSave: (form) => {
          if (hasPersonalTemplateName(biz, form.name)) {
            this.$message.warning('模板名称已存在，请更换名称')
            return false
          }
          savePersonalTemplate(biz, {
            name: form.name,
            category: form.category,
            description: form.desc,
            desc: form.desc,
            content: payloadContent
          })
          this.$message.success('已存为个人模板：' + form.name)
          return true
        }
      })
    },
    applyTpl(t, append) {
      if (this.form.eduType === 'edu') {
        const replace = !append
        if (replace || !String(this.form.title || '').trim()) this.form.title = t.name
        if (replace || !String(this.form.description || '').trim()) {
          this.form.description = t.description || t.desc || t.name || ''
        }
        const emptyContent = !String(this.form.content || '').replace(/<[^>]+>/g, '').trim()
        if (replace || emptyContent) {
          this.form.content = t.content || ''
        } else {
          this.form.content = (this.form.content || '') + (t.content || '')
        }
        this.$message.success(append ? '已追加引入' : '已覆盖引入')
        return
      }
      if (this.form.eduType === 'recipe') {
        const replace = !append
        const { plan } = parseRecipeTemplate(t)
        if (!plan.length) {
          this.$message.warning('模板暂无食谱明细')
          return
        }
        const days = plan.map((d, i) => ({
          day: d.day || i + 1,
          label: d.label || '方案' + (d.day || i + 1),
          dateKey: d.dateKey,
          dateLabel: d.dateLabel,
          items: JSON.parse(JSON.stringify(d.items || []))
        }))
        if (replace || !this.recipeItemTotal) {
          this.recipePlan = resizeRecipePlan(days, days.length)
        } else {
          days.forEach((d) => {
            const exist = this.recipePlan.find((x) => x.day === d.day)
            if (exist) exist.items = (exist.items || []).concat(d.items || [])
            else this.recipePlan.push(d)
          })
          this.recipePlan.sort((a, b) => a.day - b.day)
          this.recipePlan = resizeRecipePlan(this.recipePlan, this.recipePlan.length)
        }
        if (replace || !String(this.form.title || '').trim()) this.form.title = t.name
        this.recipeActiveDay = 0
        this.$message.success(append ? '已追加引入' : '已覆盖引入')
        return
      }
      if (this.form.eduType === 'exercise') {
        const replace = !append
        const { items } = parseExerciseTemplate(t)
        if (!items.length) {
          this.$message.warning('模板暂无运动项目')
          return
        }
        const rows = recomputeExerciseKcals(items, this.exerciseWeightKg)
        if (replace || !this.exerciseItems.length) {
          this.exerciseItems = rows
        } else {
          this.exerciseItems = this.exerciseItems.concat(rows)
        }
        if (replace || !String(this.form.title || '').trim()) {
          this.form.title = t.name
        }
        if (replace || !String(this.form.description || '').trim()) {
          this.form.description = t.description || t.desc || ''
        }
        this.$message.success(append ? '已追加引入' : '已覆盖引入')
        return
      }
      if (this.form.eduType === 'exchange') {
        if (append) {
          this.$message.info('交换份方案暂不支持追加合并，已按覆盖引入')
        }
        this.applyExchangeTemplate(t)
        return
      }
      if (this.form.eduType === 'pagoda') {
        if (append) {
          this.$message.info('膳食宝塔暂不支持追加合并，已按覆盖引入')
        }
        this.applyPagodaFromTemplate(t)
        return
      }
      if (this.isStructured) {
        if (!append && t.name) this.form.title = t.name
        if (!append && t.description) this.form.description = t.description
        // 结构化类型：模板文本写入 description 备注，或覆盖标题后提示
        if (t.content) {
          if (this.form.eduType === 'recipe' && !this.recipeItemTotal) {
            this.$message.info('已引入模板说明；请继续用左侧目录或快捷生成完善食谱')
          }
          this.form.description = append && this.form.description
            ? this.form.description + '\n' + (t.description || t.name || '')
            : (t.description || this.form.description || '')
        }
      } else if (!append) {
        if (t.name) this.form.title = t.name
        if (t.description) this.form.description = t.description
        this.form.content = t.content || ''
      } else if (this.form.content && this.form.content.trim()) {
        this.form.content = this.form.content.replace(/\s*$/, '') + '\n' + (t.content || '')
      } else {
        this.form.content = t.content || ''
        if (!this.form.title && t.name) this.form.title = t.name
      }
      this.$message.success(append ? '已追加引入' : '已覆盖引入')
    },
    applySnippets(texts) {
      const esc = (s) => String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
      if (this.form.eduType === 'edu') {
        const rte = this.$refs.eduRte
        ;(texts || []).forEach((t) => {
          if (rte) rte.appendHtml('<p>' + esc(t) + '</p>')
          else this.form.content = (this.form.content || '') + '<p>' + esc(t) + '</p>'
        })
      } else {
        let content = this.form.content || ''
        ;(texts || []).forEach((t) => {
          if (content.indexOf(t) === -1) {
            content = (content ? content.replace(/\s*$/, '') + '\n' : '') + t
          }
        })
        this.form.content = content
      }
      this.$message.success('已插入')
    },
    async setRecipeCatalogTab(tab) {
      this.recipeCatalogTab = tab
      await this.searchRecipeCatalog()
    },
    onRecipeAdvChange() {
      /* 客户端筛选 displayRecipeCatalog */
    },
    async loadRecipeSettingTargets() {
      if (!this.encounterId) return
      try {
        const res = await activeSettingApi(this.encounterId)
        const row = res.data
        const t = row && row.targets ? row.targets : row
        if (t && Number(t.energy) > 0) {
          this.recipeSettingTargets = {
            energy: t.energy,
            protein: t.protein,
            fat: t.fat,
            carb: t.carb
          }
        }
      } catch (e) {
        this.recipeSettingTargets = null
      }
    },
    async searchRecipeCatalog() {
      const res = await listProductsApi({
        category: this.recipeCatalogTab,
        keyword: this.recipeKw || undefined
      })
      this.recipeCatalogRaw = enrichDietProducts(res.data || [])
    },
    addRecipeItem(row) {
      if (!row || !row.id) return
      const day = this.recipePlan[this.recipeActiveDay]
      if (!day) return
      if (!day.items) this.$set(day, 'items', [])
      day.items.push({
        _key: 'r-' + (++this.recipeLineSeq),
        productId: row.id,
        productName: row.name,
        meal: '早餐',
        kind: row.category || this.recipeCatalogTab,
        unit: row.unit || row.doseUnit || '份',
        qty: 1,
        energy: Number(row.energyKcal) || 0,
        protein: Number(row.proteinG) || 0,
        fat: Number(row.fatG) || 0,
        carb: Number(row.carbG) || 0,
        food: row.spec || row.remark || row.amount || '-',
        amount: row.spec || row.dose || ''
      })
    },
    removeRecipeItem(idx) {
      const day = this.recipePlan[this.recipeActiveDay]
      if (!day || !day.items) return
      day.items.splice(idx, 1)
    },
    recipeLineEnergy(line) {
      return Math.round((Number(line.energy) || 0) * (Number(line.qty) || 1))
    },
    confirmPlanDays() {
      const n = Math.max(1, Math.min(30, Number(this.planDaysDraft) || 1))
      this.recipePlan = resizeRecipePlan(this.recipePlan, n)
      this.recipeActiveDay = Math.min(this.recipeActiveDay, this.recipePlan.length - 1)
      this.planDaysVisible = false
      this.$message.success('已调整为 ' + n + ' 天方案')
    },
    onSmartRecipeGenerate(payload) {
      this.smart = Object.assign({}, this.smart, payload)
      const gen = generateSmartRecipe(this.smart)
      this.recipePlan = gen.plan
      this.recipeActiveDay = 0
      if (!this.form.title || this.form.title === this.defaultTitle('recipe')) {
        this.form.title = gen.title
      }
      this.$message.success('已生成智能食谱')
    },
    applyExchangeTemplate(t) {
      if (!t) return
      const parsed = parseExchangeTemplate(t)
      const kcal = parsed.kcal != null ? parsed.kcal : this.exchKcal
      const p = parsed.proteinPct != null ? parsed.proteinPct : this.exchP
      const f = parsed.fatPct != null ? parsed.fatPct : this.exchF
      const c = parsed.carbPct != null ? parsed.carbPct : this.exchC
      this.form.title = t.name || this.form.title
      if (t.description || t.desc) this.form.description = t.description || t.desc
      this.exchKcal = kcal
      this.exchP = p
      this.exchF = f
      this.exchC = c
      if (parsed.portions && parsed.portions.rows && parsed.portions.rows.length) {
        this.exchPortions = JSON.parse(JSON.stringify(parsed.portions))
      } else {
        const v = validateExchangeRatios(p, f, c)
        if (!v.ok) {
          this.$message.warning(v.message)
          return
        }
        this.exchPortions = calcExchangePortions(kcal, p, f, c)
      }
      const plan = parsed.meals
        ? normalizeExchangeMeals(JSON.parse(JSON.stringify(parsed.meals)))
        : null
      this.exchMeals = plan || buildExchangeMealList(this.exchPortions.rows)
      this.$message.success('已应用「' + (t.name || '模板') + '」')
    },
    syncExchDraftRatios() {
      const n = normalizeExchangeRatios(this.exchPDraft, this.exchFDraft, this.exchCDraft)
      this.exchPDraft = n.protein
      this.exchFDraft = n.fat
      this.exchCDraft = n.carb
    },
    openExchangeParams() {
      this.exchKcalDraft = this.exchKcal
      this.exchPDraft = this.exchP
      this.exchFDraft = this.exchF
      this.exchCDraft = this.exchC
      this.syncExchDraftRatios()
      if (this.exchPortions && this.exchPortions.rows && this.exchPortions.rows.length) {
        this.setExchPortionsDraft(JSON.parse(JSON.stringify(this.exchPortions)))
      } else {
        this.applyExchPortionsDraft(true)
      }
      this.exchParamsVisible = true
    },
    setExchPortionsDraft(next) {
      this.exchPortionsRev += 1
      this.$set(this, 'exchPortionsDraft', next)
    },
    applyExchPortionsDraft(silent) {
      if (!(Number(this.exchKcalDraft) > 0)) {
        if (!silent) this.$message.warning('请填写有效的目标热量')
        return false
      }
      this.syncExchDraftRatios()
      const v = validateExchangeRatios(this.exchPDraft, this.exchFDraft, this.exchCDraft)
      if (!v.ok) {
        if (!silent) this.$message.warning(v.message)
        return false
      }
      const next = calcExchangePortions(
        this.exchKcalDraft,
        this.exchPDraft,
        this.exchFDraft,
        this.exchCDraft
      )
      this.setExchPortionsDraft(JSON.parse(JSON.stringify(next)))
      if (!silent) this.$message.success('已计算每日建议份数')
      return true
    },
    onRecalcExchDraftClick() {
      this.applyExchPortionsDraft(false)
    },
    async importExchFromNutritionSetting() {
      try {
        const res = await activeSettingApi(this.encounterId)
        const row = res.data
        if (!row) {
          this.$message.warning('暂无生效中的营养设定')
          return
        }
        const prof = this.patientProfile || {}
        const age = Number(prof.ageYears) || 40
        const sex = prof.sex || '男'
        const draft = draftFromStoredRow(row, defaultMicros, sex, age)
        const energyRaw = draft.energy != null ? draft.energy : row.energyKcal
        const energy = Math.round(Number(energyRaw) || 0)
        if (energy > 0) this.exchKcalDraft = energy
        if (draft.proteinRatio != null && draft.proteinRatio !== '') {
          this.exchPDraft = Number(draft.proteinRatio)
        }
        if (draft.fatRatio != null && draft.fatRatio !== '') {
          this.exchFDraft = Number(draft.fatRatio)
        }
        if (draft.carbRatio != null && draft.carbRatio !== '') {
          this.exchCDraft = Number(draft.carbRatio)
        }
        this.syncExchDraftRatios()
        if (!this.applyExchPortionsDraft(true)) return
        this.$message.success('已从营养设定带入并计算')
      } catch (e) {
        this.$message.warning('读取营养设定失败')
      }
    },
    onExchServChange(idx, v) {
      const next = updateExchangePortionServings(this.exchPortionsDraft, idx, v)
      this.$set(this, 'exchPortionsDraft', next)
    },
    confirmExchangeParams() {
      const v = validateExchangeRatios(this.exchPDraft, this.exchFDraft, this.exchCDraft)
      if (!v.ok) {
        this.$message.warning(v.message)
        return
      }
      if (!this.exchPortionsDraft || !(this.exchPortionsDraft.rows && this.exchPortionsDraft.rows.length)) {
        this.$message.warning('请先计算每日建议份数')
        return
      }
      this.exchKcal = this.exchKcalDraft
      this.exchP = this.exchPDraft
      this.exchF = this.exchFDraft
      this.exchC = this.exchCDraft
      this.exchPortions = this.exchPortionsDraft
      this.exchMeals = buildExchangeMealList(this.exchPortions.rows)
      this.exchParamsVisible = false
      this.$message.success('已生成食谱清单')
    },
    guideMeta(g) {
      const meta = []
      if (g.gPerServing != null) meta.push(g.gPerServing + 'g/份')
      if (g.energy != null) meta.push(g.energy + ' kcal')
      if (g.protein != null) meta.push('蛋白 ' + g.protein + 'g')
      if (g.fat != null && Number(g.fat) > 0) meta.push('脂肪 ' + g.fat + 'g')
      if (g.carb != null && Number(g.carb) > 0) meta.push('碳水 ' + g.carb + 'g')
      return meta.join(' · ')
    },
    applyPagodaFromTemplate(t) {
      if (!t) return
      const parsed = parsePagodaTemplate(t)
      let pg = parsed.pagodaId ? getPagodaPresetById(parsed.pagodaId) : null
      if (!pg && t.id && String(t.id).indexOf('pg-') === 0) {
        pg = getPagodaPresetById(t.id)
      }
      const levels =
        parsed.levels && parsed.levels.length
          ? parsed.levels
          : (pg && pg.levels) || []
      if (!levels.length) {
        this.$message.warning('模板暂无宝塔层级')
        return
      }
      this.pagodaId = (pg && pg.id) || parsed.pagodaId || this.pagodaId
      this.pagodaLevels = clonePagodaLevels(levels)
      this.pagodaActiveLevel = 0
      const nm = t.name || (pg && pg.name)
      if (nm) this.form.title = nm
      const d = t.description || t.desc || parsed.crowd || (pg && pg.crowd)
      if (d) this.form.description = d
      this.$message.success('已应用「' + (nm || '模板') + '」')
    },
    applyPagodaPreset(id) {
      const pid = id || this.pagodaId
      const pg = getPagodaPresetById(pid)
      if (!pg) return
      this.pagodaId = pg.id
      this.pagodaLevels = clonePagodaLevels(pg.levels)
      this.pagodaActiveLevel = 0
      if (!this.form.title || this.form.title === this.defaultTitle('pagoda')) {
        this.form.title = pg.name
      }
    },
    onPagodaLevelsChange(levels) {
      this.pagodaLevels = levels || []
    },
    recipeDishName(line) {
      return (line && (line.dish || line.productName)) || '-'
    },
    recipeFoodDesc(line) {
      if (!line) return '-'
      return line.food || line.amount || '-'
    },
    recipeLineMacro(line, key) {
      const q = Number(line && line.qty) || 1
      const v = Number(line && line[key]) || 0
      return key === 'energy' ? Math.round(v * q) : +(v * q).toFixed(1)
    },
    dupRecipeItem(idx) {
      const day = this.recipePlan[this.recipeActiveDay]
      if (!day || !day.items || !day.items[idx]) return
      const copy = Object.assign({}, day.items[idx], { _key: 'r-' + (++this.recipeLineSeq) })
      day.items.splice(idx + 1, 0, copy)
    },
    /** 对齐原型 data-recipe-swap：当前分类目录中随机换一道，保留餐次 */
    swapRecipeItem(idx) {
      const day = this.recipePlan[this.recipeActiveDay]
      if (!day || !day.items || !day.items[idx]) return
      let pool = (this.displayRecipeCatalog.length ? this.displayRecipeCatalog : this.recipeCatalogRaw || []).slice()
      if (!pool.length) {
        this.$message.warning('当前分类无可换菜品')
        return
      }
      const line = day.items[idx]
      const curId = line.productId
      const curName = line.dish || line.productName
      const alt = pool.filter((d) => d.id !== curId && d.name !== curName)
      if (alt.length) pool = alt
      const pick = pool[Math.floor(Math.random() * pool.length)]
      const meal = line.meal || '午餐'
      const swapped = {
        _key: line._key || 'r-' + (++this.recipeLineSeq),
        productId: pick.id,
        productName: pick.name,
        dish: pick.name,
        meal,
        kind: pick.category || line.kind || this.recipeCatalogTab,
        unit: pick.unit || pick.doseUnit || line.unit || '份',
        qty: line.qty != null ? line.qty : 1,
        energy: Number(pick.energyKcal) || 0,
        protein: Number(pick.proteinG) || 0,
        fat: Number(pick.fatG) || 0,
        carb: Number(pick.carbG) || 0,
        food: pick.spec || pick.remark || pick.amount || '-',
        amount: pick.spec || pick.dose || ''
      }
      this.$set(day.items, idx, swapped)
      this.$message.success('已快捷换菜为「' + this.recipeDishName(swapped) + '」')
    },
    async openRecipeAnalysis() {
      if (!this.recipeItemTotal) {
        this.$message.warning('请先添加菜品或快捷生成食谱')
        return
      }
      try {
        const [setRes, ordRes] = await Promise.all([
          activeSettingApi(this.encounterId),
          listOrdersApi(this.encounterId, { status: 'active' })
        ])
        this.recipeActiveSetting = setRes.data || null
        this.recipeAnalysisOrders = ordRes.data || []
      } catch (e) {
        this.recipeActiveSetting = null
        this.recipeAnalysisOrders = []
      }
      this.recipeAnalysisVisible = true
    },
    printRecipeDraft() {
      if (!this.recipeItemTotal) {
        this.$message.warning('暂无食谱内容可打印')
        return
      }
      const { nutri, sections } = recipePlanPrintSections(this.recipePlan)
      const ok = openPrintPreview({
        title: formatRecipePrintTitle(this.form.title || '未命名'),
        subtitle: (this.form.deptName || '-') + ' · ' + (this.operatorName || '-'),
        fields: [
          { label: '方案天数', value: String(this.recipePlan.length) },
          { label: '合计能量', value: nutri.energy + ' kcal' },
          { label: '蛋白/脂肪/碳水', value: nutri.protein + ' / ' + nutri.fat + ' / ' + nutri.carb + ' g' }
        ],
        sections
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    onPrint() {
      if (!this.current) return
      const s = parseEduContent(this.current.content, this.current.eduType)
      const baseFields = [
        { label: '类型', value: this.current.typeLabel },
        { label: '标题', value: this.current.title },
        { label: '科室', value: this.current.deptName || '-' }
      ]
      const sections = []
      if (s.kind === 'recipe') {
        const { nutri, sections: daySections } = recipePlanPrintSections(s.plan || [])
        baseFields.push(
          { label: '能量', value: nutri.energy + ' kcal' },
          { label: '蛋白/脂肪/碳水', value: nutri.protein + ' / ' + nutri.fat + ' / ' + nutri.carb + ' g' }
        )
        sections.push(...daySections)
      } else if (s.kind === 'exchange') {
        const ratios = (s.portions && s.portions.ratios) || {}
        baseFields.push(
          { label: '目标热量', value: ((s.portions && s.portions.targetKcal) || s.exchKcal || '-') + ' kcal' },
          { label: '供能比', value: 'P' + (ratios.protein || '-') + '% / F' + (ratios.fat || '-') + '% / C' + (ratios.carb || '-') + '%' }
        )
        const slots = (s.meals && s.meals.mealSlots) || EXCHANGE_MEAL_SLOTS
        const cols = [
          { key: 'typeName', label: '食物类型' },
          { key: 'daily', label: '每日份数' }
        ].concat(slots.map((m) => ({ key: 'm_' + m, label: m })))
        sections.push({
          title: '餐次分配',
          table: {
            columns: cols,
            rows: ((s.meals && s.meals.rows) || []).map((r) => {
              const row = { typeName: r.typeName, daily: r.daily }
              slots.forEach((m) => { row['m_' + m] = (r.meals && r.meals[m]) || '-' })
              return row
            })
          }
        })
      } else if (s.kind === 'pagoda') {
        baseFields.push({ label: '适用', value: s.crowd || (s.pagoda && s.pagoda.crowd) || '-' })
        const rows = []
        if (s.levels && s.levels.length) {
          s.levels.forEach((lv) => {
            ;(lv.items || []).forEach((it) => {
              rows.push({
                name: (lv.label || '') + ' / ' + (it.name || ''),
                suggest: (it.suggest != null ? it.suggest : '-') + (it.unit || '克'),
                range: it.rangeLabel || '-',
                exchange: it.exchange != null ? it.exchange : '-',
                note: it.note || '-'
              })
            })
          })
          sections.push({
            title: '宝塔食物建议',
            table: {
              columns: [
                { key: 'name', label: '食物类型' },
                { key: 'suggest', label: '建议用量' },
                { key: 'range', label: '参考范围' },
                { key: 'exchange', label: '交换份' },
                { key: 'note', label: '说明' }
              ],
              rows
            }
          })
        } else if (s.pagoda && s.pagoda.layers) {
          sections.push({
            title: '宝塔层级',
            table: {
              columns: [
                { key: 'name', label: '层级' },
                { key: 'detail', label: '明细' },
                { key: 'def', label: '默认值' },
                { key: 'range', label: '建议范围' }
              ],
              rows: (s.pagoda.layers || []).map((l) => ({
                name: l.name,
                detail: l.detail || '-',
                def: String(l.defValue) + (l.unit || ''),
                range: l.rangeMin + ' ~ ' + l.rangeMax + (l.unit || '')
              }))
            }
          })
        }
      } else if (s.kind === 'exercise' || this.current.eduType === 'exercise') {
        baseFields.push(
          { label: '体重', value: (s.weightKg != null ? s.weightKg : '-') + ' kg' },
          { label: '运动消耗总量', value: this.detailExerciseTotal + ' kcal' }
        )
        const items = this.detailExerciseItems
        if (items.length) {
          sections.push({
            title: '运动方案',
            table: {
              columns: [
                { key: 'name', label: '运动项目' },
                { key: 'met', label: 'MET' },
                { key: 'freq', label: '频次' },
                { key: 'freqCount', label: '次数' },
                { key: 'duration', label: 'min/次' },
                { key: 'kcal', label: '单次消耗' }
              ],
              rows: items.map((it) => ({
                name: it.name,
                met: it.met,
                freq: this.freqPeriodLabel(it.freqPeriod),
                freqCount: it.freqCount || '-',
                duration: it.durationMin != null ? it.durationMin : it.duration,
                kcal: it.kcal
              }))
            }
          })
        } else {
          baseFields.push({ label: '内容', value: s.text || displayEduText(this.current.content, this.current.eduType), pre: true })
        }
      } else if (s.kind === 'edu' || this.current.eduType === 'edu') {
        baseFields.push({ label: '宣教描述', value: this.current.description || '-' })
        baseFields.push({ label: '宣教内容', value: displayEduText(this.current.content, this.current.eduType), pre: true })
      } else {
        baseFields.push({ label: '宣教内容', value: displayEduText(this.current.content, this.current.eduType), pre: true })
      }
      const ok = openPrintPreview({
        title: '营养宣教 · ' + (this.current.typeLabel || ''),
        subtitle: (this.current.eduTime || '') + ' · ' + (this.current.operatorName || '-'),
        fields: baseFields,
        sections
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async submit() {
      if (!this.form.title || !this.form.title.trim()) {
        this.$message.warning('请填写标题')
        return
      }
      let content = this.form.content
      if (this.form.eduType === 'recipe') {
        if (!this.recipeItemTotal) {
          this.$message.warning('请添加菜品或快捷生成食谱')
          return
        }
        content = this.buildContentForSave()
      } else if (this.form.eduType === 'exchange') {
        if (!this.hasExchPlan) {
          this.$message.warning('请先快捷生成交换份清单')
          return
        }
        content = this.buildContentForSave()
      } else if (this.form.eduType === 'pagoda') {
        if (!this.pagodaLevels || !this.pagodaLevels.length) {
          this.$message.warning('请配置膳食宝塔')
          return
        }
        content = this.buildContentForSave()
      } else if (this.form.eduType === 'edu') {
        const plain = String(this.form.content || '').replace(/<[^>]+>/g, '').trim()
        if (!plain) {
          this.$message.warning('请填写宣教内容')
          return
        }
        content = this.buildContentForSave()
      } else if (this.form.eduType === 'exercise') {
        if (!this.exerciseItems.length) {
          this.$message.warning('请从左侧添加运动项目')
          return
        }
        content = this.buildContentForSave()
      }
      if (!content || !String(content).trim()) {
        this.$message.warning('请填写宣教内容')
        return
      }
      this.submitting = true
      try {
        const res = await submitEduApi(this.encounterId, {
          eduType: this.form.eduType || 'exercise',
          title: this.form.title,
          description: this.form.description,
          content,
          deptName: this.form.deptName,
          eduTime: this.form.eduTime
        })
        this.$message.success('宣教已提交')
        await this.reload()
        this.openDetail(res.data)
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    onVoid() {
      this.$confirm('确认作废该宣教记录？', '提示', { type: 'warning' })
        .then(async () => {
          await voidEduApi(this.current.id)
          this.$message.success('已作废')
          this.mode = 'empty'
          this.selectedId = null
          await this.reload()
          this.$emit('changed')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.edu-panel-root {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.edu-panel-root > .edu-split,
.edu-panel-root > .screen-form-page {
  flex: 1;
  min-height: 0;
}
.diag-panel-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-fill);
}
.diag-panel-hd__ops .is-on,
.edu-form-toolbar__ops .is-on {
  border-color: var(--hy-color-primary);
  color: var(--hy-color-primary);
  background: var(--hy-color-primary-soft);
}
.edu-form-layout {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.edu-form-layout .diag-panel-body {
  flex: 1;
}
.edu-recommend {
  width: 280px;
  flex: none;
  border-left: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-fill);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}
.edu-recommend__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.edu-recommend__search {
  align-self: flex-start;
}
.edu-recommend__list {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.edu-recommend__item {
  width: 100%;
  text-align: left;
  border: 1px solid var(--hy-color-border-light);
  background: var(--hy-color-surface);
  border-radius: 4px;
  padding: 8px;
  margin-bottom: 6px;
  cursor: pointer;
}
.edu-recommend__item:hover {
  border-color: var(--hy-color-primary-border);
  background: var(--hy-color-primary-soft);
}
.diag-panel-body {
  padding: 12px;
  overflow: auto;
  flex: 1;
  min-height: 0;
}
.diag-field {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--hy-color-border-light);
  font-size: 13px;
}
.diag-field.is-block {
  flex-direction: column;
  gap: 6px;
}
.diag-field em {
  font-style: normal;
  color: var(--hy-color-text-secondary);
  min-width: 72px;
}
.basis-text {
  white-space: pre-wrap;
  line-height: 1.6;
}
.edu-detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  margin: 12px 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--hy-color-fill);
  font-size: 13px;
  color: var(--hy-color-text-secondary);
}
.edu-detail-meta__label {
  margin-right: 6px;
}
.edu-detail-meta b {
  color: var(--hy-color-text);
  font-weight: 600;
}
.edu-recipe-detail {
  margin-top: 4px;
  min-width: 0;
}
.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--hy-color-border-light);
}
.tpl-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.tpl-list {
  max-height: 420px;
  overflow: auto;
}
.tpl-item {
  padding: 10px;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  margin-bottom: 8px;
}
.tpl-item:hover {
  border-color: var(--hy-color-primary);
}
.tpl-title {
  font-weight: 600;
  font-size: 13px;
}
.tpl-title em {
  font-style: normal;
  font-weight: 400;
  margin-left: 8px;
  color: var(--hy-color-text-secondary);
  font-size: 12px;
}
.tpl-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  white-space: pre-wrap;
  max-height: 72px;
  overflow: hidden;
}
.tpl-ops {
  display: flex;
  gap: 12px;
  margin-top: 6px;
}
.screen-form-page {
  height: 100%;
  min-height: 0;
}
.is-required {
  color: var(--hy-color-danger, #d4380d);
  margin-right: 2px;
}
</style>
