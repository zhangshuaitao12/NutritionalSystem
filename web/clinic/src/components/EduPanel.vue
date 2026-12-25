<template>
  <div class="edu-panel-root">
  <!-- 结构化新建：整页（对齐原型 / 开嘱） -->
  <div
    v-if="mode === 'form' && isStructured"
    class="screen-form-page thr-order-page"
    :class="{
      'thr-diet-page edu-recipe-page': form.eduType === 'recipe',
      'edu-form-page edu-exch-page': form.eduType === 'exchange',
      'edu-form-page edu-pagoda-page': form.eduType === 'pagoda'
    }"
  >
    <div class="screen-toolbar edu-form-toolbar">
      <strong>新建{{ currentTypeLabel }}</strong>
      <div class="ops edu-form-toolbar__ops">
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openTemplates">选择资料模板</button>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="saveTpl">存为模板</button>
        <button
          v-if="form.eduType === 'recipe'"
          type="button"
          class="hy-btn hy-btn--secondary hy-btn--sm"
          @click="planDaysVisible = true"
        >调整方案</button>
        <button
          v-if="form.eduType === 'recipe'"
          type="button"
          class="hy-btn hy-btn--primary hy-btn--sm"
          @click="smartVisible = true"
        >快捷生成</button>
        <button
          v-if="form.eduType === 'exchange'"
          type="button"
          class="hy-btn hy-btn--primary hy-btn--sm"
          @click="openExchangeParams"
        >快捷生成</button>
        <button
          type="button"
          class="hy-btn hy-btn--ghost hy-btn--sm"
          :class="{ 'is-on': recommendOpen }"
          @click="toggleRecommend"
        >智能推荐</button>
      </div>
    </div>

    <!-- 食谱推荐 -->
    <div v-if="form.eduType === 'recipe'" class="screen-form-layout">
      <div class="thr-order__chrome">
        <div class="thr-order__tools">
          <el-input v-model="recipeKw" size="small" clearable placeholder="商品名称" style="width:200px" @keyup.enter.native="searchRecipeCatalog" />
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="searchRecipeCatalog">搜索</button>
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
                <div v-if="!recipeCatalog.length" class="thr-diet-catalog__empty">无匹配商品</div>
                <div v-for="d in recipeCatalog" :key="d.id" class="thr-diet-catalog__item">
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
                  >{{ day.dateLabel }}</button>
                </div>
              </div>
              <div v-if="!activeRecipeItems.length" class="thr-order-empty"><p>暂无菜品，请从左侧添加或快捷生成</p></div>
              <div v-else class="hy-table-wrap thr-diet-table-wrap">
                <table class="hy-table">
                  <thead>
                    <tr>
                      <th class="thr-diet-col-meal">餐次</th>
                      <th class="thr-diet-col-kind">分类</th>
                      <th class="thr-diet-col-name">品名</th>
                      <th class="thr-diet-col-qty">数量</th>
                      <th class="thr-diet-col-unit">规格</th>
                      <th class="thr-diet-col-num">热量</th>
                      <th class="thr-diet-col-ops">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(line, idx) in activeRecipeItems" :key="line._key || idx">
                      <td class="thr-diet-td-meal">
                        <el-select v-model="line.meal" size="mini" style="width:88px">
                          <el-option v-for="m in recipeMeals" :key="m" :label="m" :value="m" />
                        </el-select>
                      </td>
                      <td><span class="hy-tag">{{ line.kind || recipeCatalogTab }}</span></td>
                      <td class="thr-diet-td-name">{{ line.productName }}</td>
                      <td class="thr-diet-td-qty">
                        <el-input-number v-model="line.qty" :min="0.5" :step="0.5" size="mini" controls-position="right" class="thr-qty-input" />
                      </td>
                      <td>{{ line.unit || '份' }}</td>
                      <td class="thr-diet-num">{{ recipeLineEnergy(line) }}</td>
                      <td>
                        <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="removeRecipeItem(idx)">删除</button>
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
        <div class="screen-score-panel__label">食谱汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>食谱名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入食谱名称" />
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>菜品总数</em><span>{{ recipeItemTotal }} 种</span></div>
            <div class="thr-summary-row"><em>方案天数</em><span>{{ recipePlan.length }} 天</span></div>
            <div class="thr-summary-row"><em>合计热量</em><span>{{ recipeNutri.energy }} kcal</span></div>
            <div class="thr-summary-row"><em>蛋白 / 脂肪 / 碳水</em><span>{{ recipeNutri.protein }} / {{ recipeNutri.fat }} / {{ recipeNutri.carb }} g</span></div>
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
        <div class="edu-section-title"><span>食谱清单</span></div>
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
        <div class="edu-section-title"><span>宝塔层设置</span></div>
        <div class="edu-pagoda-main">
          <div class="edu-pagoda-visual">
            <div v-for="(l, i) in pagoda.layers" :key="i" class="edu-pagoda-visual__row">
              {{ l.name }} · {{ l.defValue }}{{ l.unit }}
            </div>
          </div>
          <div class="hy-table-wrap edu-pagoda-table-wrap">
            <table class="hy-table edu-pagoda-table">
              <thead>
                <tr>
                  <th class="edu-pagoda-col-name">层级</th>
                  <th class="edu-pagoda-col-detail">明细</th>
                  <th class="edu-pagoda-col-def">默认值</th>
                  <th class="edu-pagoda-col-range">建议范围</th>
                  <th class="edu-pagoda-col-energy">能量系数</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(l, idx) in pagoda.layers" :key="idx">
                  <td class="edu-pagoda-td-name">{{ l.name }}</td>
                  <td><el-input v-model="l.detail" size="mini" /></td>
                  <td>
                    <el-input-number v-model="l.defValue" size="mini" :controls="false" style="width:70px" />
                    <span class="edu-pagoda-range__sep">{{ l.unit }}</span>
                  </td>
                  <td>
                    <div class="edu-pagoda-range">
                      <el-input-number v-model="l.rangeMin" size="mini" :controls="false" style="width:64px" />
                      <span class="edu-pagoda-range__sep">~</span>
                      <el-input-number v-model="l.rangeMax" size="mini" :controls="false" style="width:64px" />
                    </div>
                  </td>
                  <td>
                    <el-input-number v-model="l.energyPer" :step="0.1" size="mini" :controls="false" style="width:70px" />
                    <span class="edu-pagoda-range__sep">kcal</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <aside class="screen-score-panel thr-side-panel">
        <div class="screen-score-panel__label">宝塔汇总</div>
        <div class="screen-score-panel__body">
          <div class="thr-summary-row thr-summary-row--stack">
            <em><span class="is-required">*</span>方案名称</em>
            <el-input v-model="form.title" maxlength="50" size="small" placeholder="请输入方案名称" />
          </div>
          <div class="thr-summary-row thr-summary-row--stack">
            <em>宝塔方案</em>
            <el-select v-model="pagodaId" size="small" style="width:100%" @change="onPagodaPresetChange">
              <el-option v-for="p in pagodaPresets" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </div>
          <div class="thr-summary-rows">
            <div class="thr-summary-row"><em>适用人群</em><span>{{ pagodaCrowdLabel }}</span></div>
            <div class="thr-summary-row"><em>层级数</em><span>{{ (pagoda.layers || []).length }} 层</span></div>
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

    <aside v-if="recommendOpen" class="thr-recommend-float is-open">
      <div class="thr-recommend-float__panel">
        <div class="thr-recommend-float__head">
          <strong>智能推荐</strong>
          <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="recommendOpen = false">收起</button>
        </div>
        <el-input v-model="recommendKeyword" size="small" clearable placeholder="搜索推荐模板" @keyup.enter.native="loadRecommend" />
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" style="margin-top:8px" @click="loadRecommend">查询</button>
        <div v-loading="recommendLoading" class="edu-rec-list">
          <button v-for="t in recommendList" :key="t.id" type="button" class="edu-recommend__item" @click="applyRecommend(t)">
            <div class="tpl-title">{{ t.name }} <em>{{ t.category }}</em></div>
            <div class="tpl-desc">{{ t.description }}</div>
          </button>
          <div v-if="!recommendLoading && !recommendList.length" class="diag-list-empty">暂无推荐</div>
        </div>
      </div>
    </aside>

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

    <el-dialog title="快捷生成食谱" :visible.sync="smartVisible" width="640px" append-to-body custom-class="edu-smart-dialog">
      <div class="edu-smart-filters edu-smart-filters--modal">
        <el-form-item label="天数"><el-input-number v-model="smart.days" :min="1" :max="7" size="small" /></el-form-item>
        <el-form-item label="人群"><el-input v-model="smart.crowd" size="small" /></el-form-item>
        <el-form-item label="忌口"><el-input v-model="smart.avoid" size="small" placeholder="如：鱼" /></el-form-item>
        <el-form-item label="口味"><el-input v-model="smart.taste" size="small" /></el-form-item>
      </div>
      <span slot="footer" class="dialog-footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="smartVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="applySmartRecipe">生成</button>
      </span>
    </el-dialog>

    <el-dialog title="快捷生成 · 食物交换份" :visible.sync="exchParamsVisible" width="720px" append-to-body>
      <div class="edu-cond-grid">
        <el-form-item label="目标热量 (kcal)">
          <el-input-number v-model="exchKcalDraft" :min="800" :max="4000" :step="50" size="small" />
        </el-form-item>
        <el-form-item label="蛋白供能比 (%)">
          <el-input-number v-model="exchPDraft" :min="0" :max="100" :step="1" size="small" />
        </el-form-item>
        <el-form-item label="脂肪供能比 (%)">
          <el-input-number v-model="exchFDraft" :min="0" :max="100" :step="1" size="small" />
        </el-form-item>
        <el-form-item label="碳水供能比 (%)">
          <el-input-number v-model="exchCDraft" :min="0" :max="100" :step="1" size="small" />
        </el-form-item>
      </div>
      <div v-if="exchPortionsDraft" class="edu-exch-params__foot">
        建议总份数 <b>{{ exchPortionsDraft.totalServings }}</b>，
        合计能量 <b>{{ exchPortionsDraft.totals.energy }}</b> kcal
        （实际供能比 P{{ exchPortionsDraft.actualRatios.protein }}% / F{{ exchPortionsDraft.actualRatios.fat }}% / C{{ exchPortionsDraft.actualRatios.carb }}%）
      </div>
      <div v-if="exchPortionsDraft" class="hy-table-wrap" style="max-height:280px;overflow:auto;margin-top:8px">
        <table class="hy-table">
          <thead>
            <tr><th>类型</th><th class="is-num">份数</th><th class="is-num">能量</th><th class="is-num">蛋白</th><th class="is-num">脂肪</th><th class="is-num">碳水</th></tr>
          </thead>
          <tbody>
            <tr v-for="(r, idx) in exchPortionsDraft.rows" :key="r.key">
              <td>{{ r.name }}</td>
              <td class="is-num">
                <el-input-number
                  v-model="r.servings"
                  :min="0"
                  size="mini"
                  :controls="false"
                  style="width:64px"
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
      <span slot="footer" class="dialog-footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="exchParamsVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--secondary" @click="recalcExchDraft">重新计算</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmExchangeParams">生成清单</button>
      </span>
    </el-dialog>

    <el-dialog title="宣教资料模板" :visible.sync="tplVisible" width="720px" append-to-body>
      <div class="tpl-toolbar">
        <el-input v-model="tplKeyword" clearable placeholder="搜索名称 / 分类" size="small" style="width:240px" @keyup.enter.native="loadTemplates" />
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="loadTemplates">查询</button>
      </div>
      <div v-loading="tplLoading" class="tpl-list">
        <div v-for="t in mergedTemplates" :key="t.id" class="tpl-item">
          <div class="tpl-title">{{ t.name }} <em>{{ t.scope === 'personal' ? '个人' : '公共' }} · {{ t.category || '-' }}</em></div>
          <div class="tpl-desc">{{ t.description || t.content }}</div>
          <div class="tpl-ops">
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, true)">追加引入</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, false)">覆盖引入</button>
          </div>
        </div>
        <div v-if="!tplLoading && !mergedTemplates.length" class="diag-list-empty">暂无模板</div>
      </div>
    </el-dialog>
  </div>

  <!-- 列表 / 详情 / 运动指导等 -->
  <div v-else class="diag-split">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">宣教记录</span>
        <el-dropdown trigger="click" @command="startNew">
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm">
            新增 <span style="opacity:.75">▾</span>
          </button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="t in eduTypes" :key="t.type" :command="t.type">{{ t.label }}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!list.length" class="diag-list-empty">暂无宣教记录</div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="diag-list-item"
          :class="{ 'is-active': selectedId === row.id }"
          @click="openDetail(row)"
        >
          <div class="diag-list-item__top">
            <span class="diag-list-item__name">{{ row.title }}</span>
            <span class="diag-list-status is-done">{{ row.typeLabel || '宣教' }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span>{{ row.operatorName || '-' }}</span>
            <span>{{ row.deptName || '-' }}</span>
          </div>
          <div class="diag-list-item__time">{{ row.eduTime }}</div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="mode === 'empty'" class="diag-split__empty">
        <p>请选择左侧记录，或新增营养宣教</p>
        <el-dropdown trigger="click" @command="startNew">
          <button type="button" class="hy-btn hy-btn--primary">
            新增 <span style="opacity:.75">▾</span>
          </button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="t in eduTypes" :key="t.type" :command="t.type">{{ t.label }}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>

      <template v-else-if="mode === 'detail' && current">
        <div class="diag-panel-hd">
          <strong>宣教详情</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="mode = 'empty'; selectedId = null">返回</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="onPrint">打印</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" @click="onVoid">作废</button>
          </div>
        </div>
        <div class="diag-panel-body">
          <div class="diag-field"><em>类型</em><span>{{ current.typeLabel }}</span></div>
          <div class="diag-field"><em>标题</em><span>{{ current.title }}</span></div>
          <div class="diag-field"><em>科室</em><span>{{ current.deptName || '-' }}</span></div>
          <div class="diag-field"><em>宣教人</em><span>{{ current.operatorName || '-' }}</span></div>
          <div class="diag-field"><em>时间</em><span>{{ current.eduTime }}</span></div>

          <!-- 食谱详情 -->
          <template v-if="detailStruct.kind === 'recipe'">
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
                  >{{ day.dateLabel || ('第' + day.day + '天') }}</button>
                </div>
              </div>
              <div v-if="!detailRecipeDayItems.length" class="thr-order-empty"><p>该日暂无菜品</p></div>
              <div v-else class="hy-table-wrap">
                <table class="hy-table">
                  <thead>
                    <tr>
                      <th>餐次</th><th>分类</th><th>品名</th><th class="is-num">数量</th><th>规格</th><th class="is-num">热量</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(line, idx) in detailRecipeDayItems" :key="idx">
                      <td>{{ line.meal || '-' }}</td>
                      <td>{{ line.kind || '-' }}</td>
                      <td>{{ line.productName || line.dish || '-' }}</td>
                      <td class="is-num">{{ line.qty != null ? line.qty : 1 }}</td>
                      <td>{{ line.unit || '份' }}</td>
                      <td class="is-num">{{ recipeLineEnergy(line) }}</td>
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
          <template v-else-if="detailStruct.kind === 'pagoda' && detailStruct.pagoda">
            <div class="edu-pagoda-main" style="overflow:visible;max-height:none">
              <div class="edu-pagoda-visual">
                <div v-for="(l, i) in detailStruct.pagoda.layers" :key="i" class="edu-pagoda-visual__row">
                  {{ l.name }} · {{ l.defValue }}{{ l.unit }}
                </div>
              </div>
              <div class="hy-table-wrap edu-pagoda-table-wrap">
                <table class="hy-table edu-pagoda-table">
                  <thead>
                    <tr>
                      <th class="edu-pagoda-col-name">层级</th>
                      <th class="edu-pagoda-col-detail">明细</th>
                      <th class="edu-pagoda-col-def">默认值</th>
                      <th class="edu-pagoda-col-range">建议范围</th>
                      <th class="edu-pagoda-col-energy">能量系数</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(l, idx) in detailStruct.pagoda.layers" :key="idx">
                      <td class="edu-pagoda-td-name">{{ l.name }}</td>
                      <td>{{ l.detail || '-' }}</td>
                      <td>{{ l.defValue }}{{ l.unit }}</td>
                      <td>{{ l.rangeMin }} ~ {{ l.rangeMax }}{{ l.unit }}</td>
                      <td>{{ l.energyPer != null ? l.energyPer + ' kcal' : '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>

          <!-- 纯文本 / 旧数据 -->
          <div v-else class="diag-field is-block">
            <em>内容</em>
            <div class="basis-text">{{ detailStruct.text || current.content || '-' }}</div>
          </div>
        </div>
      </template>

      <template v-else-if="mode === 'form'">
        <div class="diag-panel-hd">
          <strong>新建{{ currentTypeLabel }}</strong>
          <div class="diag-panel-hd__ops">
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="cancelForm">返回</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="openTemplates">选择资料模板</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="saveTpl">存为模板</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="snippetVisible = true">插入诊疗数据</button>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :class="{ 'is-on': recommendOpen }" @click="toggleRecommend">智能推荐</button>
          </div>
        </div>
        <div class="edu-form-layout" :class="{ 'has-recommend': recommendOpen }">
          <div class="diag-panel-body">
            <el-form label-position="top" size="small">
              <el-form-item label="宣教类型">
                <el-select v-model="form.eduType" style="width:100%">
                  <el-option v-for="t in eduTypes" :key="t.type" :label="t.label" :value="t.type" />
                </el-select>
              </el-form-item>
              <el-form-item label="宣教时间">
                <el-date-picker
                  v-model="form.eduTime"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm"
                  format="yyyy-MM-dd HH:mm"
                  style="width:100%"
                />
              </el-form-item>
              <el-form-item required label="标题">
                <el-input v-model="form.title" :placeholder="currentTypeLabel + '标题'" />
              </el-form-item>
              <el-form-item label="简介">
                <el-input v-model="form.description" placeholder="可选" />
              </el-form-item>
              <el-form-item label="科室">
                <el-input v-model="form.deptName" />
              </el-form-item>
              <el-form-item required label="宣教内容">
                <el-input
                  v-model="form.content"
                  type="textarea"
                  :rows="12"
                  :placeholder="contentPlaceholder"
                />
              </el-form-item>
            </el-form>
            <div class="form-footer">
              <button type="button" class="hy-btn hy-btn--ghost" @click="cancelForm">取消</button>
              <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submit">提交</button>
            </div>
          </div>
          <aside v-if="recommendOpen" class="edu-recommend">
            <div class="edu-recommend__hd">
              <strong>智能推荐</strong>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="recommendOpen = false">收起</button>
            </div>
            <el-input
              v-model="recommendKeyword"
              size="small"
              clearable
              placeholder="搜索推荐模板"
              @keyup.enter.native="loadRecommend"
            />
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm edu-recommend__search" @click="loadRecommend">查询</button>
            <div v-loading="recommendLoading" class="edu-recommend__list">
              <button
                v-for="t in recommendList"
                :key="t.id"
                type="button"
                class="edu-recommend__item"
                @click="applyRecommend(t)"
              >
                <div class="tpl-title">{{ t.name }} <em>{{ t.category }}</em></div>
                <div class="tpl-desc">{{ t.description }}</div>
              </button>
              <div v-if="!recommendLoading && !recommendList.length" class="diag-list-empty">暂无推荐</div>
            </div>
          </aside>
        </div>
      </template>
    </div>

    <el-dialog title="宣教资料模板" :visible.sync="tplVisible" width="720px" append-to-body>
      <div class="tpl-toolbar">
        <el-input v-model="tplKeyword" clearable placeholder="搜索名称 / 分类" size="small" style="width:240px" @keyup.enter.native="loadTemplates" />
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="loadTemplates">查询</button>
      </div>
      <div v-loading="tplLoading" class="tpl-list">
        <div v-for="t in mergedTemplates" :key="t.id" class="tpl-item">
          <div class="tpl-title">{{ t.name }} <em>{{ t.scope === 'personal' ? '个人' : '公共' }} · {{ t.category || '-' }}</em></div>
          <div class="tpl-desc">{{ t.description || t.content }}</div>
          <div class="tpl-ops">
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, true)">追加引入</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="applyTpl(t, false)">覆盖引入</button>
          </div>
        </div>
        <div v-if="!tplLoading && !mergedTemplates.length" class="diag-list-empty">暂无模板</div>
      </div>
    </el-dialog>

    <clinical-insert-dialog
      :visible.sync="snippetVisible"
      :encounter-id="encounterId"
      @insert="applySnippets"
    />
  </div>
  </div>
</template>

<script>
import { listEduRecordsApi, listEduTemplatesApi, submitEduApi, voidEduApi, listProductsApi } from '@/api'
import ClinicalInsertDialog from '@/components/ClinicalInsertDialog.vue'
import { listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'
import { openPrintPreview } from '@/utils/printPreview'
import {
  isStructuredEduType,
  emptyRecipeDays,
  resizeRecipePlan,
  recipeItemCount,
  sumPlanNutrients,
  generateSmartRecipe,
  RECIPE_MEALS,
  PAGODA_PRESETS,
  clonePagoda,
  calcExchangePortions,
  updateExchangePortionServings,
  buildExchangeMealList,
  hasExchangePlan,
  validateExchangeRatios,
  EXCHANGE_MEAL_SLOTS,
  serializeRecipeContent,
  serializeExchangeContent,
  serializePagodaContent,
  packEduContent,
  parseEduContent,
  displayEduText
} from '@/utils/eduBuilders'

export default {
  name: 'EduPanel',
  components: { ClinicalInsertDialog },
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      list: [],
      mode: 'empty',
      selectedId: null,
      current: null,
      eduTypes: [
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
      recipeCatalog: [],
      recipeKw: '',
      recipeLineSeq: 0,
      planDaysVisible: false,
      planDaysDraft: 3,
      smartVisible: false,
      smart: { days: 3, crowd: '糖尿病', avoid: '', taste: '清淡' },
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
      exchMealSlots: EXCHANGE_MEAL_SLOTS,
      // pagoda
      pagodaPresets: PAGODA_PRESETS,
      pagodaId: 'pg-adult',
      pagoda: clonePagoda('pg-adult'),
      detailRecipeDay: 0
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
    pagodaCrowdLabel() {
      const p = this.pagoda
      if (!p) return '-'
      let s = p.crowd || ''
      if (p.ageMin != null) {
        s += ' · ' + p.ageMin + (p.ageMax != null ? '–' + p.ageMax : '+') + ' 岁'
      }
      return s || '-'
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
      if (this.recommendOpen) this.loadRecommend()
    }
  },
  methods: {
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
        this.searchRecipeCatalog()
      } else if (type === 'exchange') {
        this.exchKcal = 1800
        this.exchP = 15
        this.exchF = 25
        this.exchC = 60
        this.exchPortions = null
        this.exchMeals = null
      } else if (type === 'pagoda') {
        this.pagodaId = 'pg-adult'
        this.pagoda = clonePagoda('pg-adult')
      }
    },
    startNew(type) {
      const eduType = type || 'exercise'
      this.mode = 'form'
      this.selectedId = null
      this.current = null
      this.recommendOpen = false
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
      }
    },
    toggleRecommend() {
      this.recommendOpen = !this.recommendOpen
      if (this.recommendOpen) this.loadRecommend()
    },
    async loadRecommend() {
      this.recommendLoading = true
      try {
        const res = await listEduTemplatesApi({ keyword: this.recommendKeyword || undefined })
        this.recommendList = res.data || []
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
    },
    cancelForm() {
      const dirty = this.isStructured
        ? (this.form.eduType === 'recipe' && this.recipeItemTotal > 0)
          || (this.form.eduType === 'exchange' && this.hasExchPlan)
          || (this.form.eduType === 'pagoda')
          || (this.form.title && this.form.title.trim() && this.form.title !== this.defaultTitle(this.form.eduType))
        : ((this.form.title && this.form.title.trim()) || (this.form.content && this.form.content.trim()))
      if (dirty) {
        this.$confirm('当前有未提交内容，确认离开？', '提示', { type: 'warning' })
          .then(() => { this.mode = 'empty' })
          .catch(() => {})
        return
      }
      this.mode = 'empty'
    },
    async openTemplates() {
      this.tplVisible = true
      this.personalTemplates = listPersonalTemplates('edu')
      await this.loadTemplates()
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
        return packEduContent('pagoda', {
          pagoda: Object.assign({}, this.pagoda, { name: this.form.title || this.pagoda.name })
        })
      }
      return this.form.content || ''
    },
    buildTplText() {
      if (this.form.eduType === 'recipe') return serializeRecipeContent(this.recipePlan)
      if (this.form.eduType === 'exchange') return serializeExchangeContent(this.exchMeals, this.exchPortions)
      if (this.form.eduType === 'pagoda') {
        return serializePagodaContent(Object.assign({}, this.pagoda, { name: this.form.title || this.pagoda.name }))
      }
      return this.form.content || ''
    },
    saveTpl() {
      const content = this.isStructured ? this.buildTplText() : this.form.content
      if (!content || !String(content).trim()) {
        this.$message.warning('请先填写宣教内容')
        return
      }
      this.$prompt('模板名称', '存为模板', {
        inputValue: this.form.title || this.currentTypeLabel + '模板',
        confirmButtonText: '保存',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        savePersonalTemplate('edu', {
          name: value || this.form.title || '宣教模板',
          category: this.currentTypeLabel,
          description: this.form.description || '',
          content
        })
        this.personalTemplates = listPersonalTemplates('edu')
        this.$message.success('已存为个人模板')
      }).catch(() => {})
    },
    applyTpl(t, append) {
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
      this.tplVisible = false
      this.$message.success(append ? '已追加引入' : '已覆盖引入')
    },
    applySnippets(texts) {
      let content = this.form.content || ''
      ;(texts || []).forEach((t) => {
        if (content.indexOf(t) === -1) {
          content = (content ? content.replace(/\s*$/, '') + '\n' : '') + t
        }
      })
      this.form.content = content
      this.$message.success('已插入')
    },
    async setRecipeCatalogTab(tab) {
      this.recipeCatalogTab = tab
      await this.searchRecipeCatalog()
    },
    async searchRecipeCatalog() {
      const res = await listProductsApi({
        category: this.recipeCatalogTab,
        keyword: this.recipeKw || undefined
      })
      this.recipeCatalog = res.data || []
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
        carb: Number(row.carbG) || 0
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
    applySmartRecipe() {
      const gen = generateSmartRecipe(this.smart)
      this.recipePlan = gen.plan
      this.recipeActiveDay = 0
      if (!this.form.title || this.form.title === this.defaultTitle('recipe')) {
        this.form.title = gen.title
      }
      this.smartVisible = false
      this.$message.success('已生成智能食谱')
    },
    openExchangeParams() {
      this.exchKcalDraft = this.exchKcal
      this.exchPDraft = this.exchP
      this.exchFDraft = this.exchF
      this.exchCDraft = this.exchC
      this.recalcExchDraft()
      this.exchParamsVisible = true
    },
    recalcExchDraft() {
      const v = validateExchangeRatios(this.exchPDraft, this.exchFDraft, this.exchCDraft)
      if (!v.ok) {
        this.$message.warning(v.message)
        return
      }
      this.exchPortionsDraft = calcExchangePortions(this.exchKcalDraft, this.exchPDraft, this.exchFDraft, this.exchCDraft)
    },
    onExchServChange(idx, v) {
      this.exchPortionsDraft = updateExchangePortionServings(this.exchPortionsDraft, idx, v)
    },
    confirmExchangeParams() {
      const v = validateExchangeRatios(this.exchPDraft, this.exchFDraft, this.exchCDraft)
      if (!v.ok) {
        this.$message.warning(v.message)
        return
      }
      if (!this.exchPortionsDraft) this.recalcExchDraft()
      this.exchKcal = this.exchKcalDraft
      this.exchP = this.exchPDraft
      this.exchF = this.exchFDraft
      this.exchC = this.exchCDraft
      this.exchPortions = this.exchPortionsDraft
      this.exchMeals = buildExchangeMealList(this.exchPortions.rows)
      this.exchParamsVisible = false
      this.$message.success('已生成交换份清单')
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
    onPagodaPresetChange(id) {
      this.pagoda = clonePagoda(id)
      if (!this.form.title || this.form.title === this.defaultTitle('pagoda')) {
        this.form.title = this.pagoda.name
      }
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
        const nutri = sumPlanNutrients(s.plan || [])
        baseFields.push(
          { label: '能量', value: nutri.energy + ' kcal' },
          { label: '蛋白/脂肪/碳水', value: nutri.protein + ' / ' + nutri.fat + ' / ' + nutri.carb + ' g' }
        )
        ;(s.plan || []).forEach((day) => {
          sections.push({
            title: '第' + day.day + '天 ' + (day.dateKey || day.dateLabel || ''),
            table: {
              columns: [
                { key: 'meal', label: '餐次' },
                { key: 'productName', label: '品名' },
                { key: 'qty', label: '数量' },
                { key: 'unit', label: '规格' },
                { key: 'energy', label: '热量' }
              ],
              rows: (day.items || []).map((it) => ({
                meal: it.meal || '-',
                productName: it.productName || it.dish || '-',
                qty: it.qty != null ? it.qty : 1,
                unit: it.unit || '份',
                energy: this.recipeLineEnergy(it)
              }))
            }
          })
        })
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
      } else if (s.kind === 'pagoda' && s.pagoda) {
        baseFields.push({ label: '适用', value: s.pagoda.crowd || '-' })
        sections.push({
          title: '宝塔层级',
          table: {
            columns: [
              { key: 'name', label: '层级' },
              { key: 'detail', label: '明细' },
              { key: 'def', label: '默认值' },
              { key: 'range', label: '建议范围' },
              { key: 'energy', label: '能量系数' }
            ],
            rows: (s.pagoda.layers || []).map((l) => ({
              name: l.name,
              detail: l.detail || '-',
              def: String(l.defValue) + (l.unit || ''),
              range: l.rangeMin + ' ~ ' + l.rangeMax + (l.unit || ''),
              energy: l.energyPer != null ? l.energyPer + ' kcal' : '-'
            }))
          }
        })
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
.edu-panel-root > .diag-split,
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
