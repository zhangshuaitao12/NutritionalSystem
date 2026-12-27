<template>
  <div class="thr">
    <!-- 列表态：对齐原型工具条 + 筛选 + 表格 -->
    <div v-if="view === 'list' && !settingsFormVisible">
      <div class="thr-list-toolbar">
        <div class="thr-ops">
          <el-dropdown trigger="click" @command="openTempCreate">
            <button type="button" class="hy-btn hy-btn--primary">
              开临嘱 <span style="opacity:.75">▾</span>
            </button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="肠内">肠内</el-dropdown-item>
              <el-dropdown-item command="肠外">肠外</el-dropdown-item>
              <el-dropdown-item command="膳食">膳食</el-dropdown-item>
              <el-dropdown-item command="服务项目">服务项目</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <el-dropdown trigger="click" @command="openLongCreate">
            <button type="button" class="hy-btn hy-btn--primary">
              开长嘱 <span style="opacity:.75">▾</span>
            </button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="肠内">肠内</el-dropdown-item>
              <el-dropdown-item command="肠外">肠外</el-dropdown-item>
              <el-dropdown-item command="服务项目">服务项目</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <button type="button" class="hy-btn hy-btn--ghost" @click="openSettings">营养设定</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onNutrientAnalyze">营养分析</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="openOrderRecords">查看订单记录</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onSync">同步数据</button>
        </div>
        <div class="thr-list-toolbar__filters">
          <div class="stats thr-filter">
            <button
              type="button"
              class="stat"
              :class="{ 'is-active': filters.scope === 'all' }"
              @click="setOrderScope('all')"
            >全部医嘱 <b>{{ orderScopeCounts.all }}</b></button>
            <button
              type="button"
              class="stat"
              :class="{ 'is-active': filters.scope === 'active' }"
              @click="setOrderScope('active')"
            >当日有效 <b>{{ orderScopeCounts.today }}</b></button>
          </div>
          <el-select v-model="filters.orderType" size="mini" style="width:110px" @change="reloadOrders">
            <el-option label="全部类型" value="all" />
            <el-option label="临嘱" value="临嘱" />
            <el-option label="长嘱" value="长嘱" />
          </el-select>
          <el-select v-model="filters.category" size="mini" style="width:120px" @change="reloadOrders">
            <el-option label="全部分类" value="all" />
            <el-option label="肠内" value="肠内" />
            <el-option label="肠外" value="肠外" />
            <el-option label="膳食" value="膳食" />
            <el-option label="服务项目" value="服务项目" />
          </el-select>
          <el-select v-model="filters.status" size="mini" style="width:110px" @change="reloadOrders">
            <el-option label="全部状态" value="all" />
            <el-option label="生效中" value="active" />
            <el-option label="暂存" value="draft" />
            <el-option label="已停止" value="stopped" />
            <el-option label="已作废" value="void" />
          </el-select>
        </div>
      </div>

      <div v-if="activeSetting" class="thr-active-setting">
        <span>当前营养设定{{ activeSetting.formula ? '（' + activeSetting.formula + '）' : '' }}：</span>
        <b>{{ activeSetting.energyKcal }}</b> kcal ·
        蛋白 <b>{{ activeSetting.proteinG }}</b> g ·
        脂肪 <b>{{ activeSetting.fatG }}</b> g ·
        碳水 <b>{{ activeSetting.carbG }}</b> g
      </div>
      <div v-else class="thr-active-setting is-empty">尚未营养设定，开嘱前建议先完成设定</div>

      <el-table :data="orders" v-loading="loading" stripe empty-text="暂无医嘱，可点击「开临嘱」开具" class="thr-order-table">
        <el-table-column prop="category" label="分类" width="70" />
        <el-table-column prop="orderType" label="类型" width="70" />
        <el-table-column prop="contentSummary" label="项目内容" min-width="140" show-overflow-tooltip />
        <el-table-column label="制剂" width="56">
          <template slot-scope="{ row }">{{ orderListPrep(row) }}</template>
        </el-table-column>
        <el-table-column prop="usageSummary" label="用法用量" min-width="160" show-overflow-tooltip />
        <el-table-column label="疗程(天)" width="72">
          <template slot-scope="{ row }">{{ orderListDays(row) }}</template>
        </el-table-column>
        <el-table-column label="餐次" width="100" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ orderListMeals(row) }}</template>
        </el-table-column>
        <el-table-column label="加急" width="72">
          <template slot-scope="{ row }">
            <span v-if="row.urgent" class="hy-tag hy-tag--risk-high">加急</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="金额(元)" width="80">
          <template slot-scope="{ row }">{{ formatOrderAmount(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="orderedAt" label="开嘱时间" width="160" />
        <el-table-column label="状态" width="80">
          <template slot-scope="{ row }">
            <span :class="orderStatusClass(row.status)">{{ orderStatusDisplay(row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="签名状态" width="88">
          <template slot-scope="{ row }">
            <span class="scr-sign" :class="{ 'is-on': row.signed }">{{ row.signed ? '已签名' : '未签名' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="停用时间" width="150" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ formatTherapyDateTime(row.stoppedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right" class-name="thr-order-ops-col">
          <template slot-scope="{ row }">
            <div class="thr-order-ops action-cell">
              <button v-if="row.status === 'draft'" type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="editDraftOrder(row)">编辑</button>
              <button
                v-if="row.status !== 'void' && row.status !== 'draft' && !row.signed"
                type="button"
                class="hy-btn hy-btn--link hy-btn--sm"
                @click="onSign(row)"
              >签名</button>
              <button v-if="row.status !== 'void'" type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="reopenOrder(row)">重开</button>
              <button v-if="row.status !== 'void'" type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="onVoid(row)">作废</button>
              <button
                v-if="orderListCanStop(row)"
                type="button"
                class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm"
                @click="onStop(row)"
              >停止</button>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onPrintDetailRow(row)">打印</button>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 开嘱页：肠内/肠外通用 + 膳食专页 + 智能推荐浮层 -->
    <div
      v-else-if="view === 'create'"
      :class="createForm.category === '膳食' ? 'thr-diet-page screen-form-page' : 'thr-create thr-order-page screen-form-page'"
    >
      <div class="thr-create__head screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="thr-create__title screen-title">
            {{ createPageTitle }}
          </div>
        </div>
      </div>

      <!-- 膳食开嘱 -->
      <div v-if="createForm.category === '膳食'" class="screen-form-layout">
        <div class="thr-order__chrome">
          <div class="thr-order__tools">
            <el-input
              v-model="productKeyword"
              size="small"
              clearable
              placeholder="商品名称"
              class="thr-search"
              style="width:200px"
              @keyup.enter.native="searchDietCatalog"
            />
            <button type="button" class="hy-btn hy-btn--primary" @click="searchDietCatalog">搜索</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="dietFilterMore = !dietFilterMore">
              {{ dietFilterMore ? '收起筛选' : '高级搜索' }}
            </button>
            <div class="thr-order__tools-right">
              <button type="button" class="hy-btn hy-btn--secondary" @click="openDietDateModal">调整日期</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="openSaveTemplate">存为模板</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="openHistory">历史医嘱</button>
              <button type="button" class="hy-btn hy-btn--primary" @click="openImportTemplate">引入模板</button>
            </div>
          </div>
          <div v-if="dietFilterMore" class="thr-diet-filters thr-diet-filters--top">
            <div v-for="f in dietAdvFilterDefs" :key="f.key" class="thr-diet-filter__item">
              <el-select
                v-model="dietAdv[f.key]"
                size="mini"
                clearable
                class="thr-diet-filter__select"
                :placeholder="'请选择' + f.label"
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
                  <button type="button" :class="{ 'is-active': dietCatalogTab === '膳食' }" @click="setDietCatalogTab('膳食')">膳食</button>
                  <button type="button" :class="{ 'is-active': dietCatalogTab === '食品' }" @click="setDietCatalogTab('食品')">食品</button>
                </div>
                <div class="thr-diet-catalog__list">
                  <div v-if="!displayDietCatalog.length" class="thr-diet-catalog__empty">无匹配商品</div>
                  <div v-for="d in displayDietCatalog" :key="d.id" class="thr-diet-catalog__item">
                    <span class="thr-diet-catalog__name" :title="d.name">{{ d.name }}</span>
                    <button type="button" class="hy-btn hy-btn--primary hy-btn--sm hy-btn--icon" @click="addDietDish(d)">+</button>
                  </div>
                </div>
              </aside>
              <div class="thr-diet-main">
                <div class="thr-diet-daybar">
                  <div class="hy-tabs thr-diet-daytabs hy-tabs--scroll">
                    <button
                      v-for="(day, i) in dietDays"
                      :key="day.dateKey"
                      type="button"
                      :class="{ 'is-active': dietActiveDay === i }"
                      @click="switchDietDay(i)"
                    >{{ day.dateLabel }}</button>
                  </div>
                </div>
                <div v-if="!dietDraftLines.length" class="thr-order-empty thr-diet-table-wrap"><p>暂无医嘱明细</p></div>
                <div v-else class="hy-table-wrap thr-diet-table-wrap">
                  <table class="hy-table hy-table--sticky-ends">
                    <thead>
                      <tr>
                        <th class="thr-diet-col-meal">餐次</th>
                        <th class="thr-diet-col-kind">分类</th>
                        <th class="thr-diet-col-name">品名</th>
                        <th class="thr-diet-col-qty">数量</th>
                        <th class="thr-diet-col-unit">规格</th>
                        <th class="thr-diet-col-ing">食材说明</th>
                        <th class="thr-diet-col-num">金额</th>
                        <th class="thr-diet-col-num">热量(kcal)</th>
                        <th class="thr-diet-col-num">蛋白质(g)</th>
                        <th class="thr-diet-col-num">脂肪(g)</th>
                        <th class="thr-diet-col-num">碳水化合物(g)</th>
                        <th class="thr-diet-col-ops">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(line, idx) in dietDraftLines" :key="line._key || idx">
                        <td class="thr-diet-td-meal">
                          <el-select v-model="line.meal" size="mini" style="width:88px">
                            <el-option v-for="m in dietMeals" :key="m" :label="m" :value="m" />
                          </el-select>
                        </td>
                        <td><span class="hy-tag">{{ line.kind || dietCatalogTab }}</span></td>
                        <td class="thr-diet-td-name">
                          <div class="thr-diet-namecell">
                            <span class="thr-diet-namecell__text">{{ line.productName }}</span>
                            <em
                              v-if="dietLineRiskTipText(line)"
                              class="thr-diet-risk-dot"
                              :title="dietLineRiskTipText(line)"
                            >!</em>
                          </div>
                        </td>
                        <td class="thr-diet-td-qty">
                          <el-input-number v-model="line.qty" :min="0.5" :step="0.5" size="mini" controls-position="right" class="thr-qty-input" />
                        </td>
                        <td class="tx-muted">{{ line.unit || '份' }}</td>
                        <td class="thr-diet-ing" :title="dietLineIngredients(line)">{{ dietLineIngredients(line) }}</td>
                        <td class="thr-diet-num">{{ dietLineAmount(line) }}</td>
                        <td class="thr-diet-num">{{ dietLineNutri(line).energyKcal }}</td>
                        <td class="thr-diet-num">{{ dietLineNutri(line).proteinG }}</td>
                        <td class="thr-diet-num">{{ dietLineNutri(line).fatG }}</td>
                        <td class="thr-diet-num">{{ dietLineNutri(line).carbG }}</td>
                        <td>
                          <div class="action-cell">
                            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="addDietDishById(line.productId)">添加</button>
                            <button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="removeDietLine(idx)">删除</button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="thr-nutri-block">
              <div class="thr-nutri-block__head">
                <div class="thr-energy__title">营养素对照</div>
                <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreateAnalysis">营养素分析</button>
              </div>
              <div class="thr-nutri-cards">
                <div
                  v-for="row in dietCreateNutrientCompare"
                  :key="row.label"
                  class="thr-nutri-card"
                  :class="nutriCardClass(row)"
                >
                  <div class="thr-nutri-card__name">{{ row.label }}</div>
                  <div class="thr-nutri-card__vals">
                    <b>{{ row.current }}{{ nutriCardArrow(row) }}</b>
                    <em>/ {{ row.target }}</em>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <aside class="screen-score-panel thr-side-panel">
          <div class="screen-score-panel__label">医嘱汇总</div>
          <div class="screen-score-panel__body">
            <div class="thr-summary-amount"><b>{{ createAmount }}</b> <span>元</span></div>
            <div class="thr-summary-rows">
              <div class="thr-summary-row"><em>菜品总数</em><span>{{ createForm.items.length }} 种</span></div>
              <div class="thr-summary-row"><em>方案天数</em><span>{{ dietDays.length }} 天</span></div>
              <div class="thr-summary-row"><em>开嘱人</em><span>{{ operatorName }}</span></div>
              <div class="thr-summary-row">
                <em>开嘱科室</em>
                <el-select v-model="createForm.orderDept" size="mini" style="width:100%">
                  <el-option label="营养科" value="营养科" />
                  <el-option label="内科" value="内科" />
                  <el-option label="外科" value="外科" />
                  <el-option label="ICU" value="ICU" />
                </el-select>
              </div>
            </div>
            <div v-if="dietRiskTips.length" class="thr-summary-risk">
              <strong>风险提示</strong>
              <ul class="thr-summary-risk__list">
                <li v-for="(tip, idx) in dietRiskTips" :key="'rk-' + idx">{{ tip }}</li>
              </ul>
            </div>
          </div>
          <div class="screen-form-actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="backList">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submitOrder(false)">暂存</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submitOrder(true)">签名并提交</button>
          </div>
        </aside>
      </div>

      <!-- 肠内 / 肠外：工具行在左栏内右对齐（对齐原型视觉：不压在汇总栏上方） -->
      <template v-else>
      <div class="screen-form-layout thr-order-layout">
        <div class="thr-order__chrome">
          <div class="thr-order__tools">
            <el-input
              ref="prodKwInput"
              v-model="productKeyword"
              size="small"
              clearable
              placeholder="商品名称"
              class="thr-search"
              style="width:240px"
              @keyup.enter.native="searchProducts(true)"
              @clear="closeProdSearchPanel"
            />
            <button type="button" class="hy-btn hy-btn--primary" @click="searchProducts(true)">搜索</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onProdAdvToggle">高级搜索</button>
            <div class="thr-order__tools-right">
              <button type="button" class="hy-btn hy-btn--secondary" @click="openSaveTemplate">存为模板</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="openHistory">历史医嘱</button>
              <button type="button" class="hy-btn hy-btn--primary" @click="openImportTemplate">引入模板</button>
            </div>
          </div>
        </div>
        <div class="screen-form-main thr-create__main thr-order__main">
          <div v-if="!createForm.items.length" class="thr-order-empty"><p>暂无医嘱明细</p></div>
          <div
            v-for="(line, idx) in createForm.items"
            :key="line._key || line.productId + '-' + idx"
            class="thr-line"
          >
            <div class="thr-line__head">
              <strong>{{ line.productName }}</strong>
              <span>单价 {{ Number(line.price || 0).toFixed(2) }} 元 · 合计 <b>{{ lineAmount(line) }}</b> 元</span>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="removeCreateLine(idx)">移除</button>
            </div>
            <div class="hy-field-grid hy-field-grid--7">
              <label class="hy-field">
                <span class="hy-field__label">数量</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input-number v-model="line.qty" :min="1" :step="1" size="mini" controls-position="right" class="thr-qty-input" />
                  <em>{{ line.unit || '份' }}</em>
                </span>
              </label>
              <label class="hy-field">
                <span class="hy-field__label">用法</span>
                <el-select v-model="line.usageText" size="mini" style="width:100%">
                  <el-option v-for="u in createUsageOptions" :key="u" :label="u" :value="u" />
                </el-select>
              </label>
              <label class="hy-field">
                <span class="hy-field__label">每次剂量</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input v-model="line.dose" size="mini" />
                  <em>{{ line.doseUnit }}</em>
                </span>
              </label>
              <label class="hy-field">
                <span class="hy-field__label">频次</span>
                <el-select v-model="line.freq" size="mini" style="width:100%" allow-create filterable>
                  <el-option label="一日一次" value="一日一次" />
                  <el-option label="一日两次" value="一日两次" />
                  <el-option label="一日三次" value="一日三次" />
                </el-select>
              </label>
              <label v-if="!isCreateEnteral" class="hy-field">
                <span class="hy-field__label">疗程(天)</span>
                <el-input-number v-model="line.days" :min="1" :step="1" size="mini" controls-position="right" class="thr-qty-input" />
              </label>
              <label v-if="isCreateEnteral" class="hy-field">
                <span class="hy-field__label">可用天数</span>
                <span class="hy-input hy-input--block">
                  <el-input :value="line.availableDays != null ? line.availableDays : 0" size="mini" readonly />
                </span>
              </label>
              <label v-if="isCreateEnteral || createForm.category === '肠外'" class="hy-field">
                <span class="hy-field__label">单次液量</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input v-model="line.liquid" size="mini" />
                  <em>ml</em>
                </span>
              </label>
              <label v-if="isCreateEnteral || createForm.category === '肠外'" class="hy-field">
                <span class="hy-field__label">能量密度</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input :value="line.density != null && line.density !== '' ? line.density : '-'" size="mini" readonly />
                  <em>kcal/ml</em>
                </span>
              </label>
            </div>
            <div class="thr-line__extra">
              <div class="thr-inline-field thr-meals-field">
                <span class="hy-field__label">执行餐次</span>
                <div class="thr-meals">
                  <el-checkbox-group v-model="line.meals" size="mini">
                    <el-checkbox v-for="m in orderMeals" :key="m" :label="m">{{ m }}</el-checkbox>
                  </el-checkbox-group>
                </div>
              </div>
              <label class="thr-inline-field thr-label-block">
                <span class="hy-field__label">标签说明</span>
                <el-input v-model="line.label" size="mini" placeholder="请输入标签说明" />
              </label>
            </div>
          </div>

          <div class="thr-nutri-block">
            <div class="thr-nutri-block__head">
              <div class="thr-energy__title">营养素对照<span class="thr-nutri-block__hint">（合计摄入/营养设定）</span></div>
              <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreateAnalysis">营养素分析</button>
            </div>
            <div class="thr-nutri-cards">
              <div
                v-for="row in createNutriCards"
                :key="row.label"
                class="thr-nutri-card"
                :class="nutriCardClass(row)"
              >
                <div class="thr-nutri-card__name">{{ row.label }}</div>
                <div class="thr-nutri-card__vals">
                  <b>{{ row.current }}{{ nutriCardArrow(row) }}</b>
                  <em>/ {{ row.target }}</em>
                  <i>{{ row.unit }}</i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <aside class="screen-score-panel thr-side-panel thr-create__side">
          <div class="screen-score-panel__label">医嘱汇总</div>
          <div class="screen-score-panel__body">
            <div class="thr-summary-amount"><b>{{ createAmount }}</b> <span>元</span></div>
            <div class="thr-summary-rows">
              <div class="thr-summary-row"><em>药品总数</em><span>{{ createForm.items.length }} 种</span></div>
              <div class="thr-summary-row"><em>开嘱人</em><span>{{ operatorName }}</span></div>
              <div class="thr-summary-row">
                <em>开嘱科室</em>
                <el-select v-model="createForm.orderDept" size="mini" style="width:100%">
                  <el-option label="营养科" value="营养科" />
                  <el-option label="内科" value="内科" />
                  <el-option label="外科" value="外科" />
                  <el-option label="ICU" value="ICU" />
                </el-select>
              </div>
              <div class="thr-summary-row">
                <em>配送时间</em>
                <el-select v-model="createForm.deliverMeal" size="mini" style="width:100%">
                  <el-option label="早餐" value="早餐" />
                  <el-option label="午餐" value="午餐" />
                  <el-option label="晚餐" value="晚餐" />
                  <el-option label="随医嘱" value="随医嘱" />
                </el-select>
              </div>
              <div class="thr-summary-row">
                <em>加急</em>
                <el-switch v-model="createForm.urgent" />
              </div>
              <div v-if="isCreateEnteral" class="thr-summary-row">
                <em>剂型</em>
                <el-select v-model="createForm.prepForm" size="mini" style="width:100%">
                  <el-option label="液" value="液" />
                  <el-option label="粉" value="粉" />
                </el-select>
              </div>
              <div v-if="createForm.category === '肠外'" class="thr-summary-row">
                <em>NPC:N</em>
                <span>{{ createParenteralNpc != null ? createParenteralNpc : '-' }}</span>
              </div>
            </div>
          </div>
          <div class="screen-form-actions">
            <button type="button" class="hy-btn hy-btn--ghost" @click="backList">返回</button>
            <button type="button" class="hy-btn hy-btn--secondary" :disabled="submitting" @click="submitOrder(false)">暂存</button>
            <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submitOrder(true)">签名并提交</button>
          </div>
        </aside>
      </div>
      </template>

      <!-- 智能推荐浮层 -->
      <div class="thr-recommend-float" :class="{ 'is-open': recommendOpen }">
        <button type="button" class="thr-recommend-float__tab" @click="toggleRecommend">智能推荐</button>
        <div class="thr-recommend-float__panel">
          <div class="thr-recommend-float__head">
            <strong>智能推荐</strong>
            <button type="button" class="hy-modal__close" @click="toggleRecommend">×</button>
          </div>
          <el-input
            v-if="createForm.category !== '膳食'"
            v-model="recommendKeyword"
            size="small"
            clearable
            placeholder="搜索推荐商品"
            class="thr-recommend__search"
          />
          <div v-if="!recommendList.length" class="thr-diet-catalog__empty">暂无推荐</div>
          <div
            v-for="r in recommendList"
            :key="r.id"
            class="thr-rec-card"
            :class="{ 'thr-diet-rec-list': createForm.category === '膳食' }"
          >
            <strong>{{ r.name }}</strong>
            <p>{{ r.reason }}</p>
            <div class="thr-rec-card__ops">
              <button
                v-if="r.showManual"
                type="button"
                class="hy-btn hy-btn--link hy-btn--sm"
                @click="$message.info('说明书（原型演示）')"
              >
                说明书
              </button>
              <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="addRecommend(r)">+ 添加</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详情：对齐原型 order-detail + 三 Tab -->
    <div v-else-if="view === 'detail' && detail" class="thr-detail thr-order-detail-page thr-energy-page--readonly">
      <div class="screen-toolbar">
        <div class="screen-toolbar__main">
          <div class="screen-title">医嘱详情</div>
          <div class="screen-hint">
            {{ detail.category }} · {{ detail.orderType }} · {{ detail.orderedAt }} ·
            {{ orderStatusDisplay(detail.status) }} · {{ detail.signed ? '已签名' : '未签名' }}
            <span v-if="detail.urgent"> · 加急</span>
          </div>
        </div>
        <div class="ops detail-ops">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="backList">返回</button>
          <button
            v-if="detail.status === 'draft'"
            type="button"
            class="hy-btn hy-btn--secondary hy-btn--sm"
            @click="editDraftOrder(detail)"
          >编辑</button>
          <button
            v-if="detail.status !== 'void' && detail.status !== 'draft' && !detail.signed"
            type="button"
            class="hy-btn hy-btn--secondary hy-btn--sm"
            @click="onSign(detail)"
          >签名</button>
          <button
            v-if="detail.status !== 'void'"
            type="button"
            class="hy-btn hy-btn--secondary hy-btn--sm"
            @click="reopenOrder(detail)"
          >重开</button>
          <button
            v-if="detail.status !== 'void'"
            type="button"
            class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm"
            @click="onVoid(detail)"
          >作废</button>
          <button
            v-if="orderListCanStop(detail)"
            type="button"
            class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm"
            @click="onStop(detail)"
          >停止</button>
          <button
            v-if="detailCanCopy"
            type="button"
            class="hy-btn hy-btn--secondary hy-btn--sm"
            @click="copyOrderAsType(detail, '临嘱')"
          >复制为临嘱</button>
          <button
            v-if="detailCanCopy && detail.category !== '膳食'"
            type="button"
            class="hy-btn hy-btn--secondary hy-btn--sm"
            @click="copyOrderAsType(detail, '长嘱')"
          >复制为长嘱</button>
          <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onPrintDetail()">打印</button>
        </div>
      </div>
      <div class="thr-formula-tabs">
        <button type="button" :class="['thr-formula-tab', { 'is-active': detailTab === 'info' }]" @click="detailTab = 'info'">医嘱项目</button>
        <button type="button" :class="['thr-formula-tab', { 'is-active': detailTab === 'nutri' }]" @click="detailTab = 'nutri'">营养素数据</button>
        <button type="button" :class="['thr-formula-tab', { 'is-active': detailTab === 'exec' }]" @click="detailTab = 'exec'">执行单</button>
      </div>
      <div class="thr-order-detail-body">
        <!-- Tab：医嘱项目 -->
        <div v-if="detailTab === 'info'">
          <div class="thr-detail-meta">
            <div>
              <span class="thr-detail-meta__label">金额</span>
              <b class="thr-detail-meta__amount">{{ detailAmountText }}</b>
            </div>
            <div>
              <span class="thr-detail-meta__label">项目数</span>
              <span>{{ detailItemCount }}{{ detail.category === '膳食' ? ' 道' : ' 种' }}</span>
            </div>
            <div v-if="detailDayCount != null">
              <span class="thr-detail-meta__label">{{ detailDayLabel }}</span>
              <span>{{ detailDayCount }} 天</span>
            </div>
            <div>
              <span class="thr-detail-meta__label">开单科室</span>
              <span>{{ detail.orderDept || '营养科' }}</span>
            </div>
            <div v-if="detailShowPrep">
              <span class="thr-detail-meta__label">制剂</span>
              <span>{{ detail.prep || '-' }}</span>
            </div>
            <div v-if="detail.category !== '膳食'">
              <span class="thr-detail-meta__label">配送时间</span>
              <span>{{ detail.deliverMeal || '早餐' }}</span>
            </div>
            <div v-if="detail.stoppedAt">
              <span class="thr-detail-meta__label">停用时间</span>
              <span>{{ formatTherapyDateTime(detail.stoppedAt) }}</span>
            </div>
          </div>
          <div class="thr-detail-block">
            <h4>{{ detail.category === '膳食' ? '食谱明细' : '项目明细' }}</h4>
            <div v-if="detail.category === '膳食'" class="thr-diet-detail-wrap">
              <div v-if="!detailDietRows.length" class="screen-empty">暂无膳食明细</div>
              <table v-else class="hy-table thr-diet-detail-table">
                <thead>
                  <tr><th>使用时间</th><th>餐次</th><th>品名</th><th>数量</th><th>规格</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in detailDietRows" :key="'dd-' + idx">
                    <td v-if="row.showDate" class="thr-diet-detail-td--span" :rowspan="row.dateRowspan">{{ row.dateText }}</td>
                    <td v-if="row.showMeal" class="thr-diet-detail-td--span" :rowspan="row.mealRowspan">{{ row.meal }}</td>
                    <td>{{ row.name }}</td>
                    <td>{{ row.qty }}</td>
                    <td>{{ row.unit }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="hy-table-wrap">
              <table class="hy-table">
                <thead>
                  <tr>
                    <th>项目名称</th><th>开单数量</th><th>用法</th><th>用量</th><th>频次</th>
                    <th>{{ detailIsEnteral ? '可用天数' : '疗程(天)' }}</th><th>液量</th>
                    <th v-if="detailIsEnteral || detail.category === '肠外'">能量密度</th>
                    <th>餐次</th><th>标签说明</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(line, idx) in detailProjectLines" :key="'pl-' + idx">
                    <td>{{ line.name }}</td>
                    <td>{{ line.qtyText }}</td>
                    <td>{{ line.usage }}</td>
                    <td>{{ line.doseText }}</td>
                    <td>{{ line.freq }}</td>
                    <td>{{ line.days }}</td>
                    <td>{{ line.liquid }}</td>
                    <td v-if="detailIsEnteral || detail.category === '肠外'">{{ line.density }}</td>
                    <td>{{ line.meals }}</td>
                    <td>{{ line.label }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <!-- Tab：营养素数据（同分析弹框明细，无维度切换） -->
        <div v-else-if="detailTab === 'nutri'">
          <div v-if="!detailNutriRows.length" class="screen-empty">暂无营养素数据</div>
          <div v-else class="hy-table-wrap thr-ana-scroll">
            <table class="hy-table thr-ana-table">
              <thead>
                <tr>
                  <th>元素分类</th><th>元素名称</th><th>{{ detailNutriIntakeCol }}</th><th>{{ detailNutriTypeLabel }}设定值</th>
                  <th>参考范围</th><th>还需摄入量</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, idx) in detailNutriRows" :key="'dn-' + idx">
                  <td v-if="row.catRowspan" class="thr-ana-catcell" :rowspan="row.catRowspan">{{ row.cat }}</td>
                  <td>{{ row.name }}</td>
                  <td :class="row.gotMark.cls">{{ row.got }}<i v-if="row.gotMark.arrow" class="thr-ana-arrow">{{ row.gotMark.arrow }}</i></td>
                  <td>{{ row.set }}</td><td>{{ row.range }}</td><td :class="row.remainCls">{{ row.remain }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <!-- Tab：执行单 -->
        <div v-else-if="detailTab === 'exec'">
          <div v-if="!detailExecutions.length" class="screen-empty">暂无执行单数据</div>
          <div v-else class="hy-table-wrap">
            <table class="hy-table">
              <thead>
                <tr>
                  <th>执行单号</th><th>项目</th><th>执行时间</th><th>当前步骤</th>
                  <th>开单数量</th><th>已收费</th><th>已配制</th><th>已配送</th>
                  <th>退费申请中</th><th>已退费</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(ex, idx) in detailExecutions" :key="'ex-' + idx">
                  <td>{{ ex.execNo }}</td>
                  <td>{{ ex.name }}</td>
                  <td>{{ ex.execAt }}</td>
                  <td>{{ ex.step }}</td>
                  <td>{{ ex.orderedQty }}</td>
                  <td>{{ ex.chargedQty }}</td>
                  <td>{{ ex.preparedQty }}</td>
                  <td>{{ ex.deliveredQty }}</td>
                  <td>{{ ex.refundApplyQty }}</td>
                  <td>{{ ex.refundedQty }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <nutrition-setting-workbench
      ref="settingWorkbench"
      :encounter-id="encounterId"
      :patient-profile="patientProfile"
      @changed="onSettingsChanged"
      @mode-change="onSettingsModeChange"
      @form-visible="onSettingsFormVisible"
    />

    <el-dialog
      title="历史医嘱"
      :visible.sync="historyVisible"
      width="1080px"
      append-to-body
      custom-class="hy-scroll-dialog thr-hist-dialog"
    >
      <div class="thr-hist-section">
        <div class="thr-hist-section__title">分类：{{ createForm.category || '肠内' }}</div>
      </div>
      <el-table :data="filteredHistoryOrders" v-loading="historyLoading" size="small" empty-text="暂无历史医嘱" max-height="420" class="thr-hist-table-wrap">
        <el-table-column prop="contentSummary" label="项目内容" min-width="160" show-overflow-tooltip />
        <el-table-column label="制剂" width="56">
          <template slot-scope="{ row }">{{ orderListPrep(row) }}</template>
        </el-table-column>
        <el-table-column prop="usageSummary" label="用法用量" min-width="140" show-overflow-tooltip />
        <el-table-column label="疗程(天)" width="80">
          <template slot-scope="{ row }">{{ orderListDays(row) }}</template>
        </el-table-column>
        <el-table-column label="餐次" width="100" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ orderListMeals(row) }}</template>
        </el-table-column>
        <el-table-column label="金额(元)" width="80">
          <template slot-scope="{ row }">{{ formatOrderAmount(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="orderedAt" label="开嘱时间" width="160" />
        <el-table-column label="状态" width="80">
          <template slot-scope="{ row }">
            <span :class="orderStatusClass(row.status)">{{ orderStatusDisplay(row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="72" fixed="right">
          <template slot-scope="{ row }">
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="reuseOrder(row)">调用</button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 开嘱商品搜索下拉：对齐原型 thr-prod-search-panel -->
    <div
      v-show="productHitsVisible"
      ref="prodSearchPanel"
      class="hy-select-panel thr-prod-search-panel"
      :style="prodSearchPanelStyle"
      @mousedown.prevent
    >
      <div v-if="!productHits.length" class="hy-select-empty">未找到商品</div>
      <button
        v-for="p in productHits"
        :key="p.id"
        type="button"
        class="hy-select-option thr-prod-option"
        @click="pickProductFromSearch(p)"
      >
        <span class="thr-prod-option__name">{{ p.name }}</span>
        <span class="thr-prod-option__meta">{{ productHitMeta(p) }}</span>
      </button>
      <div class="thr-prod-picker__foot">
        <span>{{ productHitsFoot }}</span>
        <button
          v-if="productHitsHasMore"
          type="button"
          class="hy-btn hy-btn--link hy-btn--sm"
          :disabled="productHitsLoading"
          @click="loadMoreProducts"
        >加载更多</button>
      </div>
    </div>

    <!-- 营养素分析：对齐 1216 thr-ana-modal -->
    <el-dialog
      title="营养分析"
      :visible.sync="analysisVisible"
      width="1180px"
      append-to-body
      custom-class="thr-ana-dialog"
      top="5vh"
      @open="onAnalysisDialogOpen"
    >
      <div class="thr-ana-body">
        <div class="thr-ana-toolbar">
          <div class="thr-ana-tabs">
            <button type="button" :class="{ 'is-active': analysisTab === 'detail' }" @click="analysisTab = 'detail'">营养素明细分析</button>
            <button type="button" :class="{ 'is-active': analysisTab === 'macro' }" @click="analysisTab = 'macro'">三大营养素占比分析</button>
            <button type="button" :class="{ 'is-active': analysisTab === 'meal' }" @click="analysisTab = 'meal'">餐次供能比</button>
          </div>
          <div class="thr-ana-scope">
            <label
              v-if="analysisFromCreate"
              class="hy-radio hy-radio--inline"
              :class="{ 'is-checked': analysisScope === 'rx' }"
            >
              <input v-model="analysisScope" type="radio" name="thr-ana-scope" value="rx" />
              <span class="hy-radio__dot" /><span class="hy-radio__text">当前处方分析</span>
            </label>
            <label class="hy-radio hy-radio--inline" :class="{ 'is-checked': analysisScope === 'type' }">
              <input v-model="analysisScope" type="radio" name="thr-ana-scope" value="type" />
              <span class="hy-radio__dot" /><span class="hy-radio__text">{{ '当前' + analysisTypeLabel + '分析' }}</span>
            </label>
            <label class="hy-radio hy-radio--inline" :class="{ 'is-checked': analysisScope === 'overall' }">
              <input v-model="analysisScope" type="radio" name="thr-ana-scope" value="overall" />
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
            <div
              v-if="!analysisMealPanel.total"
              :key="'meal-empty-' + analysisScope"
              class="thr-ana-panel thr-ana-empty"
            >暂无餐次能量数据</div>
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
        <button type="button" class="hy-btn hy-btn--primary" @click="analysisVisible = false">关闭</button>
      </div>
    </el-dialog>

    <!-- 存为模板 -->
    <el-dialog title="存为模板" :visible.sync="tplSaveVisible" width="480px" append-to-body custom-class="hy-scroll-dialog">
      <div class="thr-save-tpl-body">
        <div class="hy-field">
          <span class="hy-field__label"><span class="is-required">*</span>模板分类</span>
          <el-select v-model="saveTplForm.category" size="small" style="width:100%">
            <el-option v-for="c in saveTplCategories" :key="c" :label="c" :value="c" />
          </el-select>
        </div>
        <div class="hy-field">
          <span class="hy-field__label"><span class="is-required">*</span>模板名称</span>
          <el-input v-model="saveTplForm.name" maxlength="40" show-word-limit size="small" />
        </div>
        <div class="hy-field">
          <span class="hy-field__label">模板描述</span>
          <el-input v-model="saveTplForm.desc" type="textarea" :rows="3" maxlength="120" show-word-limit size="small" />
        </div>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="tplSaveVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmSaveTemplate">确定</button>
      </div>
    </el-dialog>

    <!-- 引入医嘱模板 -->
    <el-dialog
      title="引入医嘱模板"
      :visible.sync="tplImportVisible"
      width="1040px"
      append-to-body
      custom-class="thr-tpl-dialog"
      top="5vh"
      @open="refreshTplImportList"
    >
      <div class="thr-tpl-body">
        <div class="thr-tpl-side">
          <el-radio-group v-model="tplScope" size="mini" @change="onTplScopeChange">
            <el-radio-button label="personal">个人</el-radio-button>
            <el-radio-button label="public">公共</el-radio-button>
          </el-radio-group>
          <el-input v-model="tplKeyword" size="small" clearable placeholder="搜索模板" class="thr-tpl-search" />
          <div v-if="!tplFilteredList.length" class="thr-tpl-side-empty">暂无模板</div>
          <div v-else class="thr-tpl-tree">
            <div v-for="grp in tplImportGroups" :key="grp.category" class="thr-tpl-node">
              <div class="thr-tpl-node__label" style="padding:6px 8px;font-weight:600">{{ grp.category }}</div>
              <div class="thr-tpl-tree-list">
                <button
                  v-for="t in grp.items"
                  :key="t.id"
                  type="button"
                  :class="['thr-tpl-item', { 'is-active': tplPickId === t.id }]"
                  @click="pickImportTemplate(t)"
                >{{ t.name }}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="thr-tpl-main">
          <div v-if="!tplPicked" class="thr-tpl-empty">暂未选择模板</div>
          <div v-else class="thr-tpl-detail">
            <h4 class="thr-tpl-detail__title">{{ tplPicked.name }}</h4>
            <div class="thr-tpl-detail__desc">模板描述：{{ tplPicked.desc || '-' }}</div>
            <div v-if="tplPickedIsDiet && tplPickedDietDays.length" class="thr-tpl-daytabs">
              <div
                v-for="(day, i) in tplPickedDietDays"
                :key="'td-' + i"
                :class="['thr-tpl-daytab', { 'is-active': tplDietPreviewDay === i }]"
              >
                <label class="hy-checkbox" title="勾选导入">
                  <el-checkbox :value="tplDietDayChecked[i] !== false" @change="(v) => setTplDietDayChecked(i, v)" />
                </label>
                <button type="button" class="thr-tpl-daytab__btn" @click="tplDietPreviewDay = i">第{{ i + 1 }}天</button>
              </div>
              <label class="thr-tpl-daytab thr-tpl-daytab--all">
                <el-checkbox v-model="tplDietDayCheckAll" @change="onTplDietCheckAll">全选</el-checkbox>
              </label>
            </div>
            <div class="hy-table-wrap thr-tpl-detail__table">
              <table class="hy-table">
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>医嘱/品名</th>
                    <th>开单数量</th>
                    <th>用法用量</th>
                    <th v-if="!tplPickedIsDiet">疗程(天)</th>
                    <th v-else>餐次</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in tplPreviewRows" :key="'tpr-' + idx">
                    <td>{{ idx + 1 }}</td>
                    <td>{{ row.name }}</td>
                    <td>{{ row.qtyText }}</td>
                    <td>{{ row.usageText }}</td>
                    <td>{{ tplPickedIsDiet ? row.meal : row.days }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="tplImportVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--secondary" @click="applyImportTemplate(false)">不要覆盖引入</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="applyImportTemplate(true)">确定</button>
      </div>
    </el-dialog>

    <!-- 签名提交成功：对齐原型 thr-ok-modal -->
    <el-dialog
      title="提示"
      :visible.sync="submitOkVisible"
      width="420px"
      append-to-body
      custom-class="thr-ok-el-dialog"
      :close-on-click-modal="false"
      @close="onSubmitOkDone"
    >
      <div class="thr-ok-body">
        <div class="thr-ok-icon">?</div>
        <h4>医嘱开立成功</h4>
      </div>
      <div slot="footer" class="hy-modal__footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="onSubmitOkContinue">继续开方</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="onSubmitOkDone">确定</button>
      </div>
    </el-dialog>

    <!-- 膳食 · 调整方案日期 -->
    <el-dialog title="调整日期" :visible.sync="dietDateVisible" width="420px" append-to-body>
      <el-form label-width="96px" size="small">
        <el-form-item label="开始日期" required>
          <el-date-picker v-model="dietDateForm.start" type="date" value-format="yyyy-MM-dd" style="width:100%" />
        </el-form-item>
        <el-form-item label="结束日期" required>
          <el-date-picker v-model="dietDateForm.end" type="date" value-format="yyyy-MM-dd" style="width:100%" />
        </el-form-item>
        <el-form-item label="食谱天数" required>
          <el-input-number v-model="dietDateForm.days" :min="1" :max="30" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="dietDateVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" @click="confirmDietDatePlan">确定</button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  activeSettingApi,
  listOrdersApi,
  getOrderApi,
  listProductsApi,
  searchProductsApi,
  listTherapyTemplatesApi,
  saveTherapyTemplateApi,
  signOrderApi,
  stopOrderApi,
  submitOrderApi,
  voidOrderApi
} from '@/api'
import NutritionSettingWorkbench from '@/components/NutritionSettingWorkbench.vue'
import { getUser } from '@/auth/session'
import { confirmDanger } from '@/utils/confirmDanger'
import { isOrderTodayEffective } from '@/utils/therapyDemo'
import { listTherapyRecommendations } from '@/utils/therapyRecommendations'
import { compareToSetting, lineNutrients, sumNutrients } from '@/utils/nutrientTotals'
import { buildOrderNutrientPayload, dietPlanAverageIntake, dietPlanAverageMealEnergy } from '@/utils/therapyOrderSnap'
import {
  buildDietDetailTableRows,
  countDietDetailDishes,
  countDietPlanDays
} from '@/utils/therapyDietDetail'
import {
  dietProductMatchesAdv,
  buildDietAdvFilterDefs,
  enrichDietProducts,
  productMatchesAdv,
  PROD_ADV_FILTER_DEFS_ENTERAL,
  PROD_ADV_FILTER_DEFS_PARENTERAL
} from '@/utils/therapyProductAdv'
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
  typeChannelLabel,
  typeTargets,
  fullTargets
} from '@/utils/nutrientAnalysis'
import {
  getTemplateCategories,
  matchOrderCategoryKey,
  normalizeDietTplDays
} from '@/utils/therapyTemplates'
import { calcCompoundMeta, calcParenteralNpcN } from '@/utils/therapyOrderCalc'

const DIET_MEALS = ['早餐', '午餐', '晚餐', '加餐']
const ORDER_MEALS = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱']
function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

function formatDietTabDate(d) {
  return String(d.getFullYear()).slice(2) + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
}

function formatDietIsoDate(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
}

export default {
  name: 'TherapyPanel',
  props: {
    encounterId: { type: String, required: true },
    patientProfile: { type: Object, default: () => ({}) }
  },
  components: { NutritionSettingWorkbench },
  data() {
    return {
      view: 'list',
      loading: false,
      submitting: false,
      orders: [],
      detail: null,
      filters: { scope: 'all', orderType: 'all', category: 'all', status: 'all' },
      orderScopeCounts: { all: 0, today: 0 },
      activeSetting: null,
      settingsEditing: false,
      settingsFormVisible: false,
      products: [],
      productKeyword: '',
      productHits: [],
      productHitsTotal: 0,
      productHitsOffset: 0,
      productHitsHasMore: false,
      productHitsLoading: false,
      productHitsVisible: false,
      prodFilterMore: false,
      prodAdv: { subCategory: '', formType: '' },
      prodSearchPanelStyle: {},
      createForm: {
        orderType: '临嘱',
        category: '肠内',
        urgent: false,
        orderDept: '营养科',
        deliverMeal: '早餐',
        prepForm: '液',
        items: []
      },
      historyVisible: false,
      historyLoading: false,
      historyOrders: [],
      submitOkVisible: false,
      submitOkSkipCloseBack: false,
      submitOkContext: { category: '肠内', orderType: '临嘱' },
      analysisVisible: false,
      analysisTab: 'detail',
      /** 与 1216 一致：rx | type | overall（整体） */
      analysisScope: 'overall',
      analysisFromCreate: false,
      analysisChannel: 'enteral',
      /** 营养分析专用医嘱池（不受列表「医嘱分类」筛选，对齐原型 aggregate 全患者医嘱） */
      analysisOrderPool: null,
      /** 占比 / 餐次：维度切换时显式重算，避免 computed + v-html 不刷新 */
      analysisMacroPanel: {
        colLabel: '总摄入',
        items: [],
        donutHtml: '',
        chartKey: 'macro-0',
        intakeEnergy: null,
        scopeHint: ''
      },
      analysisMealPanel: { total: 0, rows: [], scopeHint: '' },
      recommendOpen: true,
      recommendKeyword: '',
      dietCatalogTab: '膳食',
      dietCatalog: [],
      dietDays: [],
      dietActiveDay: 0,
      dietMeals: DIET_MEALS,
      orderMeals: ORDER_MEALS,
      dietLineSeq: 0,
      createLineSeq: 0,
      editingOrderId: '',
      detailTab: 'info',
      tplSaveVisible: false,
      tplImportVisible: false,
      tplScope: 'personal',
      tplKeyword: '',
      tplPickId: '',
      tplDietPreviewDay: 0,
      tplDietDayChecked: {},
      tplDietDayCheckAll: true,
      tplApiList: [],
      saveTplForm: { category: '', name: '', desc: '' },
      productCache: {},
      skipLeaveConfirm: false,
      dietFilterMore: false,
      dietAdv: {
        category: '',
        meal: '',
        dishType: '',
        nutritionTrait: '',
        dietCrowd: '',
        taste: '',
        cuisine: '',
        dietType: '',
        cookMethod: ''
      },
      dietCatalogRaw: [],
      dietDateVisible: false,
      dietDateForm: { start: '', end: '', days: 7 },
      prodSearchTimer: null
    }
  },
  computed: {
    isCreateEnteral() {
      return this.isEnteralOrderCat(this.createForm.category)
    },
    createUsageOptions() {
      if (this.createForm.category === '肠外') {
        return ['静脉滴注', '中心静脉', '外周静脉']
      }
      if (this.isCreateEnteral) return ['口服', '鼻饲', '管饲']
      return ['口服', '鼻饲', '管饲']
    },
    createParenteralNpc() {
      if (this.createForm.category !== '肠外') return null
      return calcParenteralNpcN(this.createNutrients)
    },
    dietRiskTips() {
      if (this.createForm.category !== '膳食') return []
      const tips = []
      const seen = {}
      const add = (key, text) => {
        if (seen[key]) return
        seen[key] = true
        tips.push(text)
      }
      const scanTags = (tagsStr) => {
        String(tagsStr || '')
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((tag) => add('tag-' + tag, tag))
      }
      const scanName = (name) => {
        const n = String(name || '')
        if (/糖尿病|低糖|无糖|GI/.test(n)) add('dm', '糖尿病相关菜品，注意血糖监测')
        if (/低盐|限盐|钠/.test(n)) add('na', '限盐方案，注意钠摄入')
        if (/高脂|油腻/.test(n)) add('fat', '高脂菜品，注意脂质摄入')
      }
      const scanLine = (l) => {
        scanTags(l.riskTags)
        scanName(l.productName)
      }
      ;(this.dietDays || []).forEach((day) => {
        ;(day.lines || []).forEach((l) => scanLine(l))
      })
      ;(this.createForm.items || []).forEach((l) => scanLine(l))
      return tips
    },
    createPageTitle() {
      if (this.editingOrderId) return '编辑医嘱'
      const type = this.createForm.orderType === '长嘱' ? '长期' : '临时'
      return '开' + type + '医嘱 · ' + (this.createForm.category || '')
    },
    dietAdvFilterDefs() {
      return buildDietAdvFilterDefs(this.dietCatalogRaw)
    },
    prodAdvFilterDefs() {
      if (this.createForm.category === '肠外') return PROD_ADV_FILTER_DEFS_PARENTERAL
      return PROD_ADV_FILTER_DEFS_ENTERAL
    },
    displayDietCatalog() {
      return this.applyDietAdvFilters(this.dietCatalogRaw)
    },
    saveTplCategories() {
      return getTemplateCategories(this.currentOrderCategoryKey(), this.tplApiList)
    },
    tplFilteredList() {
      const kw = String(this.tplKeyword || '').trim().toLowerCase()
      const cat = this.currentOrderCategoryKey()
      return (this.tplApiList || []).filter((t) => {
        if (this.tplScope && t.scope !== this.tplScope) return false
        if (!matchOrderCategoryKey(t.orderCategory || '肠内', cat)) return false
        if (!kw) return true
        return String(t.name || '').toLowerCase().indexOf(kw) >= 0
      })
    },
    tplImportGroups() {
      const map = {}
      this.tplFilteredList.forEach((t) => {
        const c = t.category || '未分类'
        if (!map[c]) map[c] = []
        map[c].push(t)
      })
      return Object.keys(map)
        .sort()
        .map((c) => ({ category: c, items: map[c] }))
    },
    tplPicked() {
      return this.tplPickId
        ? (this.tplApiList || []).find((t) => t.id === this.tplPickId) || null
        : null
    },
    tplPickedIsDiet() {
      return this.tplPicked && (this.tplPicked.orderCategory || '') === '膳食'
    },
    tplPickedDietDays() {
      return this.tplPickedIsDiet ? normalizeDietTplDays(this.tplPicked) : []
    },
    tplPreviewRows() {
      const tpl = this.tplPicked
      if (!tpl) return []
      if (this.tplPickedIsDiet) {
        const days = this.tplPickedDietDays
        const day = days[this.tplDietPreviewDay] || days[0]
        const items = (day && day.items) || []
        return items.map((it) => {
          const p = this.productCache[it.productId]
          return {
            name: (p && p.name) || it.productId,
            qtyText: (it.qty || 1) + (it.unit || (p && p.unit) || '份'),
            usageText: '-',
            meal: it.meal || '-'
          }
        })
      }
      return (tpl.items || []).map((it) => {
        const p = this.productCache[it.productId]
        return {
          name: (p && p.name) || it.productId,
          qtyText: (it.qty || 1) + (p && p.unit ? p.unit : ''),
          usageText: it.usageText || '-',
          days: (it.days != null ? it.days : '-') + (it.days != null ? '天' : '')
        }
      })
    },
    detailIsEnteral() {
      return this.detail && this.isEnteralOrderCat(this.detail.category)
    },
    detailShowPrep() {
      if (!this.detail) return false
      return this.detailIsEnteral || (this.detail.prep && this.detail.prep !== '-')
    },
    detailAmountText() {
      if (!this.detail || this.detail.amount == null) return '-'
      return Number(this.detail.amount).toFixed(2) + ' 元'
    },
    detailItemCount() {
      if (!this.detail) return 0
      if (this.detail.category === '膳食') {
        const n = countDietDetailDishes(this.detail)
        return n || (this.detail.items && this.detail.items.length) || 0
      }
      return (this.detail.items && this.detail.items.length) || 0
    },
    detailDayCount() {
      if (!this.detail) return null
      if (this.detail.category === '膳食') {
        const n = countDietPlanDays(this.detail)
        return n > 0 ? n : (this.detail.days != null ? Number(this.detail.days) : null)
      }
      const items = this.detail.items || []
      if (this.detailIsEnteral && items.length) {
        const av = items[0].availableDays
        if (av != null && av !== '') return Number(av)
      }
      let max = 0
      items.forEach((it) => {
        const d = Number(it.days)
        if (d > max) max = d
      })
      return max > 0 ? max : null
    },
    detailDayLabel() {
      if (!this.detail) return '疗程'
      if (this.detailIsEnteral) return '可用天数'
      if (this.detail.category === '膳食') return '方案天数'
      return '疗程'
    },
    detailProjectLines() {
      const items = (this.detail && this.detail.items) || []
      const isEn = this.detail && this.isEnteralOrderCat(this.detail.category)
      return items.map((it) => {
        const meals = Array.isArray(it.meals) ? it.meals.join('、') : '-'
        const dens = it.density != null && it.density !== '' ? it.density + ' kcal/ml' : '-'
        const daysVal = isEn
          ? (it.availableDays != null ? it.availableDays : it.days)
          : it.days
        return {
          name: it.productName || '-',
          qtyText: (it.qty != null ? it.qty : 1) + (it.unit || ''),
          usage: it.usageText || '-',
          doseText: (it.dose || '-') + (it.doseUnit || ''),
          freq: it.freq || '-',
          days: daysVal != null ? daysVal : '-',
          liquid: it.liquid ? it.liquid + ' ml' : '-',
          density: dens,
          meals: meals || '-',
          label: it.label || '-'
        }
      })
    },
    detailDietRows() {
      if (!this.detail || this.detail.category !== '膳食') return []
      return buildDietDetailTableRows(this.detail, (at) => this.formatDetailUseDate(at))
    },
    detailNutriContext() {
      if (!this.detail) return null
      const ch = channelFromCategory(this.detail.category)
      const snap = this.detail.nutrientSnapshot
      const draftItems = snap
        ? [{
          energyKcal: snap.energyKcal,
          proteinG: snap.proteinG,
          fatG: snap.fatG,
          carbG: snap.carbG,
          qty: 1
        }]
        : (this.detail.items || [])
      return buildAnalysisContext({
        orders: [],
        setting: this.activeSetting,
        scope: 'rx',
        channel: ch,
        fromCreate: true,
        draftItems,
        draftChannel: ch,
        editingOrderId: null,
        draftNutrientSnapshot: snap || undefined,
        draftMealEnergy: this.detail.mealEnergy || undefined
      })
    },
    detailNutriRows() {
      return this.detailNutriContext ? buildDetailTableRows(this.detailNutriContext) : []
    },
    detailNutriTypeLabel() {
      if (!this.detail) return '肠内'
      return typeChannelLabel(channelFromCategory(this.detail.category))
    },
    detailNutriIntakeCol() {
      return macroIntakeColumnLabel('rx', this.detailNutriTypeLabel)
    },
    detailExecutions() {
      return this.buildDetailExecutions(this.detail)
    },
    detailCanCopy() {
      return this.detail && this.canCopyOrder(this.detail)
    },
    filteredHistoryOrders() {
      const cat = this.currentOrderCategoryKey()
      return (this.historyOrders || []).filter((o) => {
        if (o.status === 'void') return false
        return matchOrderCategoryKey(o.category || '肠内', cat)
      })
    },
    operatorName() {
      const u = getUser()
      return (u && u.displayName) || '李营养（demo）'
    },
    dietDraftLines: {
      get() {
        return this.createForm.items || []
      },
      set(v) {
        this.createForm.items = v || []
      }
    },
    createAmount() {
      return this.createForm.items.reduce((sum, it) => {
        const price = Number(it.price || 0)
        const qty = Number(it.qty || 1)
        return sum + price * qty
      }, 0).toFixed(2)
    },
    createNutrients() {
      return sumNutrients(this.createForm.items)
    },
    createNutrientCompare() {
      return compareToSetting(this.createNutrients, this.activeSetting)
    },
    /** 膳食当日对照：对齐原型 dietTargets（膳食占比为 0 时对照全日目标） */
    dietCreateNutrientCompare() {
      const totals = this.createNutrients
      const t = typeTargets(this.activeSetting, 'diet')
      let compareSetting = {
        energyKcal: t.energyKcal,
        proteinG: t.proteinG,
        fatG: t.fatG,
        carbG: t.carbG
      }
      if (!(Number(compareSetting.energyKcal) > 0)) {
        const full = fullTargets(this.activeSetting)
        compareSetting = {
          energyKcal: full.energyKcal,
          proteinG: full.proteinG,
          fatG: full.fatG,
          carbG: full.carbG
        }
      }
      return compareToSetting(totals, compareSetting)
    },
    createNutriCards() {
      const totals = this.createNutrients || {}
      const ch = channelFromCategory(this.createForm.category)
      const t = typeTargets(this.activeSetting, ch)
      const defs = [
        { key: 'energyKcal', label: '能量', unit: 'kcal', target: Number(t.energyKcal) || 0 },
        { key: 'carbG', label: '碳水', unit: 'g', target: Number(t.carbG) || 0 },
        { key: 'proteinG', label: '蛋白质', unit: 'g', target: Number(t.proteinG) || 0 },
        { key: 'fatG', label: '脂肪', unit: 'g', target: Number(t.fatG) || 0 }
      ]
      return defs.map((d) => {
        const current = Number(totals[d.key]) || 0
        return {
          key: d.key,
          label: d.label,
          unit: d.unit,
          current,
          target: d.target,
          gap: Math.round((d.target - current) * 10) / 10
        }
      })
    },
    analysisTypeLabel() {
      return typeChannelLabel(this.analysisChannel)
    },
    analysisScopeKey() {
      const s = this.analysisScope
      if (s === 'rx') return 'rx'
      if (s === 'overall' || s === 'all') return 'all'
      return 'type'
    },
    analysisOrdersForContext() {
      if (this.analysisOrderPool != null) return this.analysisOrderPool
      return this.orders || []
    },
    analysisContext() {
      const scopeKey = this.analysisScopeKey
      const fromCreate = this.analysisFromCreate && this.view === 'create'
      const isDiet = this.createForm.category === '膳食'
      let draftNutrientSnapshot
      let draftMealEnergy
      if (fromCreate && isDiet && (this.dietDays || []).length) {
        draftNutrientSnapshot = dietPlanAverageIntake(this.dietDays)
        draftMealEnergy = dietPlanAverageMealEnergy(this.dietDays)
      }
      return buildAnalysisContext({
        orders: this.analysisOrdersForContext,
        setting: this.activeSetting,
        scope: scopeKey,
        channel: this.analysisChannel,
        fromCreate,
        draftItems: this.createForm.items,
        draftChannel: channelFromCategory(this.createForm.category),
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
    },
    productHitsFoot() {
      const n = (this.productHits || []).length
      const total = Number(this.productHitsTotal) || n
      if (!n) return '未找到库存商品'
      let msg = '已显示 ' + n + ' / ' + total + ' 条'
      if (this.productHitsHasMore) msg += '，可加载更多'
      else if (total > n) msg += '，请输入关键字缩小范围'
      return msg
    },
    recommendList() {
      const kw = String(this.recommendKeyword || '').trim()
      if (this.createForm.category === '膳食') {
        return (this.dietCatalog || [])
          .slice(0, 5)
          .map((d) => {
            const traits = [].concat(d.nutritionTraits || d.nutritionTrait || []).filter(Boolean)
            const crowd = [].concat(d.dietCrowd || []).filter(Boolean)
            const traitText = traits.length ? traits.join('、') : d.category || '膳食'
            const crowdText = crowd.length ? crowd.slice(0, 2).join('/') : '成人'
            return {
              id: d.id,
              name: d.name,
              reason: traitText + ' · 适' + crowdText,
              product: d,
              showManual: false
            }
          })
      }
      const cat = this.createForm.category === '肠外' ? '肠外' : '肠内'
      const productsById = {}
      ;(this.products || []).forEach((p) => {
        productsById[p.id] = p
      })
      return listTherapyRecommendations(cat, productsById, kw).map((r) => ({
        ...r,
        showManual: true
      }))
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler(id) {
        if (id) {
          this.view = 'list'
          this.$emit('mode-change', 'list')
          this.reloadOrders()
          this.loadActiveSetting()
        }
      }
    },
    view(v) {
      this.$emit('mode-change', v)
      if (v !== 'create') this.closeProdSearchPanel()
    },
    'createForm.category'(cat) {
      if (this.analysisVisible && this.analysisFromCreate) {
        this.analysisChannel = channelFromCategory(cat)
      }
    },
    'filters.category'() {
      if (this.analysisVisible && !this.analysisFromCreate && this.analysisScope === 'type') {
        this.analysisChannel = this.resolveAnalysisChannel()
      }
    },
    analysisScope(val) {
      if (this.analysisVisible) {
        this.rebuildAnalysisMacroMealPanels(val)
      }
    },
    analysisTab() {
      this.rebuildAnalysisMacroMealPanels()
    },
    analysisChannel() {
      this.rebuildAnalysisMacroMealPanels()
    },
    analysisVisible(v) {
      if (v) this.$nextTick(() => this.rebuildAnalysisMacroMealPanels())
    },
    'createForm.items': {
      deep: true,
      handler() {
        this.recalcCreateLineMeta()
      }
    },
    productKeyword(val) {
      if (this.view !== 'create' || this.createForm.category === '膳食') return
      if (this.prodSearchTimer) clearTimeout(this.prodSearchTimer)
      const kw = String(val || '').trim()
      if (!kw) {
        this.closeProdSearchPanel()
        return
      }
      this.prodSearchTimer = setTimeout(() => this.searchProducts(true), 280)
    }
  },
  mounted() {
    this._onProdSearchDocClick = (e) => {
      if (!this.productHitsVisible) return
      const panel = this.$refs.prodSearchPanel
      const inputWrap = this.$refs.prodKwInput && this.$refs.prodKwInput.$el
      if (panel && panel.contains(e.target)) return
      if (inputWrap && inputWrap.contains(e.target)) return
      // 点「搜索」会先 mousedown 再执行查询，勿抢先关掉
      const btn = e.target && e.target.closest && e.target.closest('.thr-order__tools .hy-btn')
      if (btn && /搜索/.test(btn.textContent || '')) return
      this.closeProdSearchPanel()
    }
    document.addEventListener('mousedown', this._onProdSearchDocClick)
  },
  beforeDestroy() {
    document.removeEventListener('mousedown', this._onProdSearchDocClick)
    if (this.prodSearchTimer) clearTimeout(this.prodSearchTimer)
  },
  methods: {
    closeProdSearchPanel() {
      this.productHitsVisible = false
      this.productHitsOffset = 0
      this.productHitsHasMore = false
    },
    positionProdSearchPanel() {
      this.$nextTick(() => {
        const input = this.$refs.prodKwInput && this.$refs.prodKwInput.$el
        const anchor = (input && (input.querySelector('input') || input)) || null
        if (!anchor) return
        const rect = anchor.getBoundingClientRect()
        let width = Math.max(rect.width, 360)
        let left = rect.left
        if (left + width > window.innerWidth - 8) {
          left = Math.max(8, window.innerWidth - width - 8)
        }
        this.prodSearchPanelStyle = {
          left: left + 'px',
          width: width + 'px',
          top: rect.bottom + 6 + 'px',
          maxHeight: '320px'
        }
      })
    },
    productHitMeta(p) {
      const code = p.code || p.id || ''
      const stock = p.stockQty != null ? p.stockQty : '-'
      const price = Number(p.price || 0).toFixed(2)
      const unit = p.unit || ''
      return code + ' · 库存 ' + stock + ' · ￥' + price + '/' + unit
    },
    pickProductFromSearch(p) {
      this.closeProdSearchPanel()
      this.addProduct(p)
    },
    isFormEditing() {
      return this.view === 'create'
    },
    hasDraftContent() {
      if (!this.isFormEditing()) return false
      if (this.createForm.category === '膳食') return this.dietPlanHasLines()
      return (this.createForm.items || []).length > 0
    },
    requestLeave(onDone) {
      if (this.skipLeaveConfirm) {
        this.skipLeaveConfirm = false
        if (onDone) onDone()
        return
      }
      const settingDirty = this.$refs.settingWorkbench && this.$refs.settingWorkbench.isEditing()
      const orderDirty = this.isFormEditing() && this.hasDraftContent()
      if (!settingDirty && !orderDirty) {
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
    /** 父页签切换 / 路由离开 */
    guardLeave(onDone) {
      this.requestLeave(onDone)
    },
    openOrderRecords() {
      this.$message.info('订单记录（原型演示）')
    },
    onProdAdvToggle() {
      this.$message.info('高级搜索（原型演示）')
    },
    onProdAdvChange() {
      const kw = String(this.productKeyword || '').trim()
      if (kw) this.searchProducts(true)
    },
    applyDietAdvFilters(list) {
      return (list || []).filter((p) => dietProductMatchesAdv(p, this.dietAdv))
    },
    prodAdvSubCategoryParam() {
      const sub = this.prodAdv && this.prodAdv.subCategory
      if (!sub) return undefined
      if (this.createForm.category !== '肠外') return sub
      return undefined
    },
    openDietDateModal() {
      const start = (this.dietDays[0] && this.dietDays[0].dateKey) || formatDietIsoDate(new Date())
      const end =
        (this.dietDays.length && this.dietDays[this.dietDays.length - 1].dateKey) || start
      this.dietDateForm = {
        start,
        end,
        days: this.dietDays.length || 7
      }
      this.dietDateVisible = true
    },
    confirmDietDatePlan() {
      const start = this.dietDateForm.start
      let days = Number(this.dietDateForm.days) || 1
      days = Math.max(1, Math.min(30, days))
      if (!start) {
        this.$message.warning('请选择开始日期')
        return
      }
      this.syncDietDayFromDraft()
      const keep = (this.dietDays || []).map((d) => (d.lines || []).slice())
      this.initDietPlan(days, start)
      for (let i = 0; i < this.dietDays.length && i < keep.length; i++) {
        this.dietDays[i].lines = keep[i]
      }
      this.dietActiveDay = 0
      this.createForm.items = (this.dietDays[0].lines || []).map((l) => ({
        ...l,
        meal: l.meal || '早餐',
        _key: 'day-0-' + (++this.dietLineSeq)
      }))
      this.dietDateVisible = false
      this.$message.success('已调整为 ' + days + ' 天方案')
    },
    statusLabel(s) {
      return this.orderStatusDisplay(s)
    },
    orderStatusDisplay(s) {
      if (s === 'active') return '生效中'
      if (s === 'draft') return '暂存'
      if (s === 'stopped') return '已停止'
      if (s === 'void') return '已作废'
      return s || '-'
    },
    orderStatusClass(s) {
      if (s === 'void' || s === 'stopped') return 'scr-status'
      if (s === 'draft') return 'scr-status is-pending'
      if (s === 'active') return 'scr-status is-done'
      return 'scr-status is-done'
    },
    formatOrderAmount(amount) {
      if (amount == null || amount === '') return '-'
      const n = Number(amount)
      return Number.isFinite(n) ? n.toFixed(2) : '-'
    },
    orderListCanStop(row) {
      if (!row || row.status === 'void' || row.status === 'stopped') return false
      return row.status === 'active' || row.status === 'draft'
    },
    orderOrderedDate(o) {
      const at = String((o && o.orderedAt) || '')
      return at.length >= 10 ? at.slice(0, 10) : ''
    },
    isOrderTodayActive(o) {
      return isOrderTodayEffective(o, formatDietIsoDate(new Date()))
    },
    setOrderScope(scope) {
      if (this.filters.scope === scope) return
      this.filters.scope = scope
      this.reloadOrders()
    },
    /** 营养分析汇总：不套用列表「医嘱分类」，可对齐原型按患者全通道医嘱计算 */
    async loadOrdersForAnalysis() {
      const params = {}
      if (this.filters.orderType !== 'all') params.orderType = this.filters.orderType
      if (this.filters.status !== 'all') params.status = this.filters.status
      const res = await listOrdersApi(this.encounterId, params)
      let pool = res.data || []
      if (this.filters.scope === 'active') {
        pool = pool.filter((o) => this.isOrderTodayEffective(o))
      }
      this.analysisOrderPool = pool
    },
    async reloadOrders() {
      this.loading = true
      try {
        const params = {}
        if (this.filters.orderType !== 'all') params.orderType = this.filters.orderType
        if (this.filters.category !== 'all') params.category = this.filters.category
        if (this.filters.status !== 'all') params.status = this.filters.status
        const res = await listOrdersApi(this.encounterId, params)
        let pool = res.data || []
        if (this.filters.category === '肠内') {
          pool = pool.filter((o) => matchOrderCategoryKey(o.category || '肠内', '肠内'))
        }
        this.orderScopeCounts = {
          all: pool.length,
          today: pool.filter((o) => this.isOrderTodayActive(o)).length
        }
        let orders = pool
        if (this.filters.scope === 'active') {
          orders = pool.filter((o) => this.isOrderTodayActive(o))
        }
        this.orders = orders
      } finally {
        this.loading = false
      }
    },
    async loadActiveSetting() {
      const res = await activeSettingApi(this.encounterId)
      this.activeSetting = res.data || null
    },
    onSync() {
      this.$message.info('已同步（原型演示）')
    },
    orderListPrep(row) {
      if (!row) return '-'
      if (this.isEnteralOrderCat(row.category)) return row.prep || '-'
      return '-'
    },
    orderListDays(row) {
      if (!row) return '-'
      if (row.category === '膳食') {
        const n = row.dietPlan && row.dietPlan.length
        return n ? n : '-'
      }
      const items = row.items || []
      if (!items.length) return '-'
      if (this.isEnteralOrderCat(row.category)) {
        const first = items[0]
        if (first.availableDays != null && first.availableDays !== '') return first.availableDays
      }
      let max = 0
      items.forEach((it) => {
        const d = Number(it.days)
        if (Number.isFinite(d) && d > max) max = d
      })
      return max > 0 ? max : '-'
    },
    orderListMeals(row) {
      if (!row) return '-'
      if (row.category === '膳食') {
        const set = {}
        ;(row.dietPlan || []).forEach((day) => {
          ;(day.lines || []).forEach((l) => {
            if (l.meal) set[l.meal] = 1
          })
        })
        const keys = Object.keys(set)
        return keys.length ? keys.join('、') : (row.deliverMeal || '-')
      }
      const set = {}
      ;(row.items || []).forEach((it) => {
        ;(it.meals || []).forEach((m) => { set[m] = 1 })
      })
      const keys = Object.keys(set)
      return keys.length ? keys.join('、') : '-'
    },
    recalcCreateLineMeta() {
      if (this.view !== 'create') return
      const cat = this.createForm.category
      if (cat !== '肠内' && !this.isEnteralOrderCat(cat) && cat !== '肠外') return
      ;(this.createForm.items || []).forEach((line) => {
        const meta = calcCompoundMeta(
          {
            dose: line.dose,
            energyKcal: line.energyKcal,
            liquid: line.liquid,
            density: line.density,
            freq: line.freq,
            packContent: line.packContent
          },
          line
        )
        line.availableDays = meta.availableDays
        line.density = meta.density > 0 ? String(meta.density) : (line.density || '')
      })
    },
    settingSummary() {
      const s = this.activeSetting
      if (!s) return '未设置营养目标'
      return '能量 ' + (s.energyKcal || '-') + ' kcal · 蛋白 ' + (s.proteinG || '-') + ' g · 脂肪 ' + (s.fatG || '-') + ' g · 碳水 ' + (s.carbG || '-') + ' g'
    },
    collectActiveItems() {
      const items = []
      ;(this.orders || []).filter((o) => o.status === 'active').forEach((o) => {
        ;(o.items || []).forEach((it) => items.push(it))
      })
      return items
    },
    onNutrientAnalyze() {
      this.openAnalysisModal(false)
    },
    onAnalysisDialogOpen() {
      this.$nextTick(() => this.rebuildAnalysisMacroMealPanels())
    },
    analysisDraftIntakeAndMealOpts() {
      const fromCreate = this.analysisFromCreate && this.view === 'create'
      const isDiet = this.createForm.category === '膳食'
      let draftMealEnergy
      let draftIntake
      if (fromCreate && isDiet && (this.dietDays || []).length) {
        draftIntake = dietPlanAverageIntake(this.dietDays)
        draftMealEnergy = dietPlanAverageMealEnergy(this.dietDays)
      } else if (fromCreate) {
        draftIntake = sumNutrients(this.createForm.items || [])
      }
      const mergeDraft = fromCreate && (
        (this.createForm.items || []).length > 0 ||
        (draftIntake && (
          Number(draftIntake.energyKcal) > 0 ||
          Number(draftIntake.proteinG) > 0
        )) ||
        (draftMealEnergy && Object.keys(draftMealEnergy).some((k) => Number(draftMealEnergy[k]) > 0))
      )
      const base = {
        excludeOrderId: this.editingOrderId || null,
        draftItems: fromCreate ? this.createForm.items : null,
        draftMealEnergy,
        draftChannel: channelFromCategory(this.createForm.category),
        mergeDraft: mergeDraft && (this.analysisScope === 'overall' || this.analysisScope === 'type'),
        draftIntake
      }
      return base
    },
    rebuildAnalysisMacroMealPanels(scopeOverride) {
      if (!this.analysisVisible) return
      const scopeUi = scopeOverride != null ? scopeOverride : this.analysisScope
      const typeLabel = this.analysisTypeLabel
      const orders = this.analysisOrdersForContext
      const draftOpts = this.analysisDraftIntakeAndMealOpts()
      const intake = macroMealIntakeFromOrders(
        orders,
        scopeUi,
        this.analysisChannel,
        draftOpts
      )
      const items = buildMacroItemsFromIntake(intake)
      const donutHtml = buildMacroDonutSvg(items)
      const intakeEnergy = Math.round((Number(intake.energy) || 0) * 10) / 10
      const chartKey =
        'macro-' + scopeUi + '-' + this.analysisChannel + '-' + intakeEnergy + '-' +
        items.map((i) => i.key + ':' + i.grams + ':' + i.kcal).join('|')
      const agg = aggregateActiveOrders(orders, { excludeOrderId: draftOpts.excludeOrderId })
      const scopeHint = this.analysisScopeIntakeHint(agg)
      this.$set(this, 'analysisMacroPanel', {
        colLabel: macroIntakeColumnLabel(scopeUi, typeLabel),
        items: items.slice(),
        donutHtml,
        chartKey,
        intakeEnergy,
        scopeHint
      })
      let mealMap
      if (scopeUi === 'rx') {
        mealMap = mealMapByAnalysisScope(this.analysisContext, scopeUi, orders, draftOpts)
      } else {
        const filter =
          normalizeAnalysisScope(scopeUi) === 'all' ? 'all' : this.analysisChannel
        mealMap = aggregateMealMap(orders, Object.assign({ channelFilter: filter }, draftOpts))
      }
      const meal = buildMealRows(mealMap)
      this.$set(this, 'analysisMealPanel', {
        total: meal.total,
        rows: (meal.rows || []).slice(),
        scopeHint
      })
    },
    /** 当仅肠内（或单通道）有摄入时，整体与当前类型分析的摄入数值必然一致 */
    analysisScopeIntakeHint(agg) {
      if (this.analysisScope === 'rx') return ''
      const draftOpts = this.analysisDraftIntakeAndMealOpts()
      if (!agg || !agg.has) {
        agg = { has: {} }
      }
      const has = {
        enteral: !!agg.has.enteral,
        parenteral: !!agg.has.parenteral,
        diet: !!agg.has.diet
      }
      const draft = draftOpts.draftIntake
      const draftHas =
        draft &&
        (Number(draft.energyKcal) > 0 ||
          Number(draft.proteinG) > 0 ||
          Number(draft.fatG) > 0 ||
          Number(draft.carbG) > 0)
      if (this.analysisFromCreate && draftHas && draftOpts.draftChannel) {
        has[draftOpts.draftChannel] = true
      }
      const channels =
        (has.enteral ? 1 : 0) + (has.parenteral ? 1 : 0) + (has.diet ? 1 : 0)
      if (channels <= 1) {
        const name = has.parenteral ? '肠外' : has.diet ? '膳食' : '肠内'
        return (
          '当前纳入分析的有效医嘱仅在「' + name +
          '」通道有营养摄入；整体分析与「当前' + name + '分析」的克数、热量、餐次合计相同。' +
          '肠外/膳食有摄入后，切换维度才会出现差异。'
        )
      }
      return ''
    },
    resolveAnalysisChannel() {
      const c = this.filters.category
      if (!c || c === 'all') return 'enteral'
      return channelFromCategory(c)
    },
    async openAnalysisModal(fromCreate) {
      if (fromCreate && this.createForm.category === '膳食') {
        this.syncDietDayFromDraft()
      }
      await Promise.all([
        this.reloadOrders(),
        this.loadOrdersForAnalysis(),
        this.loadActiveSetting()
      ])
      this.analysisFromCreate = !!fromCreate
      this.analysisTab = 'detail'
      if (fromCreate) {
        this.analysisScope = 'rx'
        this.analysisChannel = channelFromCategory(this.createForm.category)
      } else {
        this.analysisScope = 'overall'
        this.analysisChannel = this.resolveAnalysisChannel()
      }
      this.analysisVisible = true
      this.$nextTick(() => this.rebuildAnalysisMacroMealPanels())
    },
    toOrderItem(row) {
      return {
        _key: 'line-' + (++this.createLineSeq),
        productId: row.id || row.productId,
        productName: row.name || row.productName,
        price: row.price,
        unit: row.unit || row.doseUnit || '份',
        dose: row.dose || '',
        doseUnit: row.doseUnit || '',
        freq: row.freq || '一日两次',
        usageText: row.usageText || '口服',
        qty: row.qty || 1,
        days: row.days != null ? row.days : 3,
        liquid: row.liquid != null && row.liquid !== '' ? String(row.liquid) : '',
        density: row.density != null && row.density !== '' ? String(row.density) : '',
        packContent: row.packContent,
        riskTags: row.riskTags || '',
        ingredientsText: row.ingredientsText || '',
        meals: Array.isArray(row.meals) ? row.meals.slice() : ['早餐', '晚餐'],
        label: row.label || '',
        energyKcal: row.energyKcal,
        proteinG: row.proteinG,
        fatG: row.fatG,
        carbG: row.carbG
      }
    },
    lineAmount(line) {
      return (Number(line.price || 0) * Number(line.qty || 1)).toFixed(2)
    },
    removeCreateLine(idx) {
      confirmDanger(this, { action: '移除', target: '该行' })
        .then(() => {
          this.createForm.items.splice(idx, 1)
        })
        .catch(() => {})
    },
    openCreateAnalysis() {
      this.openAnalysisModal(true)
    },
    onSubmitOkDone() {
      if (this.submitOkSkipCloseBack) {
        this.submitOkSkipCloseBack = false
        return
      }
      if (!this.submitOkVisible) return
      this.submitOkVisible = false
      this.skipLeaveConfirm = true
      this.doBackList()
    },
    async onSubmitOkContinue() {
      const { category, orderType } = this.submitOkContext
      this.submitOkSkipCloseBack = true
      this.submitOkVisible = false
      this.editingOrderId = ''
      this.skipLeaveConfirm = true
      await this.openCreate(category, orderType)
    },
    onPrintDetail() {
      this.$message.info('已发送打印（原型演示）')
    },
    toggleRecommend() {
      this.recommendOpen = !this.recommendOpen
    },
    formatTherapyDateTime(v) {
      if (!v) return '-'
      return String(v).replace('T', ' ').replace(/\.\d{3}Z?$/, '').trim() || '-'
    },
    openSettings() {
      if (this.$refs.settingWorkbench) {
        this.$refs.settingWorkbench.open()
      }
    },
    onSettingsChanged() {
      this.loadActiveSetting()
      this.$emit('changed')
    },
    onSettingsFormVisible(visible) {
      this.settingsFormVisible = !!visible
      if (visible) {
        this.$emit('mode-change', 'form')
        return
      }
      this.emitTherapyPanelMode()
    },
    onSettingsModeChange(editing) {
      this.settingsEditing = !!editing
      this.emitTherapyPanelMode(editing)
    },
    emitTherapyPanelMode(settingsDirty) {
      if (this.settingsFormVisible) {
        this.$emit('mode-change', 'form')
        return
      }
      const dirty = settingsDirty || (this.isFormEditing() && this.hasDraftContent())
      if (this.view === 'create') this.$emit('mode-change', 'create')
      else if (this.view === 'detail') this.$emit('mode-change', 'detail')
      else if (dirty) this.$emit('mode-change', 'form')
      else this.$emit('mode-change', 'list')
    },
    openTempCreate(category) {
      if (category === '服务项目') {
        this.$message.info('服务项目开嘱界面后续补充')
        return
      }
      return this.openCreate(category, '临嘱')
    },
    openLongCreate(category) {
      if (category === '服务项目') {
        this.$message.info('服务项目开嘱界面后续补充')
        return
      }
      return this.openCreate(category, '长嘱')
    },
    async openHistory() {
      this.historyVisible = true
      this.historyLoading = true
      try {
        const res = await listOrdersApi(this.encounterId, {})
        this.historyOrders = res.data || []
      } finally {
        this.historyLoading = false
      }
    },
    normalizeOrderCategory(cat) {
      if (cat === '膳食' || cat === '肠外' || cat === '服务项目') return cat
      if (cat === '预包装' || cat === '配制' || cat === '肠内') return '肠内'
      return cat || '肠内'
    },
    isEnteralOrderCat(cat) {
      return cat === '肠内' || cat === '预包装' || cat === '配制'
    },
    canCopyOrder(ord) {
      if (!ord) return false
      const c = ord.category
      return c === '膳食' || c === '肠外' || this.isEnteralOrderCat(c)
    },
    async applyOrderContentToDraft(row) {
      if (!row) return false
      const category = this.normalizeOrderCategory(row.category)
      const isDiet = category === '膳食'
      const items = (row.items || []).map((it) => this.toOrderItem(it)).filter((it) => it.productId)
      const hasDietPlan = isDiet && row.dietPlan && row.dietPlan.length
      if (!isDiet && !items.length) return false
      if (isDiet && !items.length && !hasDietPlan) return false

      this.createForm.category = category
      this.createForm.urgent = !!row.urgent
      this.createForm.orderDept = row.orderDept || '营养科'
      this.createForm.deliverMeal = row.deliverMeal || '早餐'
      this.createForm.prepForm =
        row.prep === '粉' || row.prep === '液' ? row.prep : this.createForm.prepForm || '液'

      this.productKeyword = ''
      this.recommendKeyword = ''
      this.productHitsVisible = false
      this.recommendOpen =
        category === '膳食' || category === '肠外' || category === '肠内' || this.isEnteralOrderCat(category)

      if (isDiet) {
        this.dietCatalogTab = '膳食'
        if (hasDietPlan) {
          const plan = row.dietPlan
          const start = plan[0] && plan[0].dateKey
          this.initDietPlan(plan.length, start)
          plan.forEach((d, i) => {
            const day = this.dietDays[i]
            if (!day) return
            if (d.dateKey) day.dateKey = d.dateKey
            if (d.dateLabel) day.dateLabel = d.dateLabel
            day.lines = (d.lines || []).map((l) => ({
              productId: l.productId,
              productName: l.productName,
              price: l.price,
              dose: l.dose,
              doseUnit: l.doseUnit,
              freq: l.freq || l.meal,
              usageText: l.usageText,
              qty: l.qty != null ? l.qty : 1,
              meal: l.meal || '早餐',
              kind: l.kind || '膳食',
              unit: l.unit || l.doseUnit || '份',
              energyKcal: l.energyKcal,
              proteinG: l.proteinG,
              fatG: l.fatG,
              carbG: l.carbG,
              riskTags: l.riskTags || ''
            }))
          })
          this.switchDietDay(0)
        } else {
          this.initDietPlan(7)
          const dietLines = items.map((it) => ({
            ...it,
            meal: it.freq || '早餐',
            kind: '膳食',
            unit: it.doseUnit || it.unit || '份',
            _key: 'reuse-' + (++this.dietLineSeq)
          }))
          this.createForm.items = dietLines
          this.syncDietDayFromDraft()
        }
        await this.searchDietCatalog()
      } else {
        this.createForm.items = items
        this.dietDays = []
        const res = await listProductsApi({ category })
        this.products = res.data || []
      }
      return true
    },
    async populateCreateFromOrder(row, { orderType, keepOrderType } = {}) {
      const category = this.normalizeOrderCategory(row.category)
      if (!keepOrderType) {
        const resolved =
          orderType === '长嘱' ? '长嘱' : orderType === '临嘱' ? '临嘱' : row.orderType === '长嘱' ? '长嘱' : '临嘱'
        this.createForm.orderType = resolved
      }
      this.editingOrderId = ''
      const ok = await this.applyOrderContentToDraft(row)
      if (!ok) return false
      this.view = 'create'
      this.detail = null
      return true
    },
    async reuseOrder(row) {
      const ok = await this.applyOrderContentToDraft(row)
      if (!ok) {
        this.$message.warning('调用失败')
        return
      }
      this.historyVisible = false
      if (this.view !== 'create') this.view = 'create'
      this.$message.success('已调用历史医嘱')
    },
    async reopenOrder(row) {
      const ok = await this.populateCreateFromOrder(row)
      if (!ok) {
        this.$message.warning('未找到该医嘱')
        return
      }
      this.$message.success('已载入重开')
    },
    async copyOrderAsType(row, orderType) {
      const cat = this.normalizeOrderCategory(row.category)
      if (cat !== '肠内' && cat !== '肠外' && cat !== '膳食') {
        this.$message.info('该分类暂不支持复制开嘱')
        return
      }
      if (cat === '膳食' && orderType === '长嘱') {
        this.$message.warning('长嘱不支持膳食')
        return
      }
      const ok = await this.populateCreateFromOrder(row, { orderType })
      if (!ok) {
        this.$message.warning('未找到该医嘱')
        return
      }
      this.$message.success('已复制为' + (orderType === '长嘱' ? '长嘱' : '临嘱'))
    },
    async openCreate(category, orderType) {
      if (category === '膳食' && orderType === '长嘱') {
        this.$message.warning('长嘱不支持膳食')
        return
      }
      if (category !== '肠内' && category !== '肠外' && category !== '膳食') {
        this.$message.info((category || '') + '开嘱界面后续补充')
        return
      }
      this.editingOrderId = ''
      this.createForm = {
        orderType: orderType === '长嘱' ? '长嘱' : '临嘱',
        category,
        urgent: false,
        orderDept: '营养科',
        deliverMeal: '早餐',
        prepForm: '液',
        items: []
      }
      this.productKeyword = ''
      this.recommendKeyword = ''
      this.productHitsVisible = false
      this.prodFilterMore = false
      this.prodAdv = { subCategory: '', formType: '' }
      this.recommendOpen =
        category === '膳食' || category === '肠外' || category === '肠内' || this.isEnteralOrderCat(category)
      this.view = 'create'
      if (category === '膳食') {
        this.dietCatalogTab = '膳食'
        this.initDietPlan(7)
        await this.searchDietCatalog()
      } else {
        this.dietDays = []
        // 预加载商品供智能推荐；搜索 hits 仅在点击搜索后展示
        const res = await listProductsApi({ category })
        this.products = res.data || []
        this.productHitsVisible = false
      }
    },
    initDietPlan(dayCount, startIso) {
      const n = Number(dayCount) || 7
      const start = startIso ? new Date(startIso + 'T00:00:00') : new Date()
      if (!startIso) start.setHours(0, 0, 0, 0)
      this.dietDays = []
      for (let i = 0; i < n; i++) {
        const d = new Date(start.getTime() + i * 86400000)
        this.dietDays.push({
          dateLabel: formatDietTabDate(d),
          dateKey: formatDietIsoDate(d),
          lines: []
        })
      }
      this.dietActiveDay = 0
      this.createForm.items = []
    },
    syncDietDayFromDraft() {
      if (this.createForm.category !== '膳食' || !this.dietDays.length) return
      const day = this.dietDays[this.dietActiveDay]
      if (!day) return
      day.lines = (this.createForm.items || []).map((l) => ({
        productId: l.productId,
        productName: l.productName,
        price: l.price,
        dose: l.dose,
        doseUnit: l.doseUnit,
        freq: l.meal || l.freq || '早餐',
        usageText: l.usageText,
        qty: Number(l.qty) || 1,
        meal: l.meal || '早餐',
        kind: l.kind || '膳食',
        unit: l.unit || l.doseUnit || '份',
        energyKcal: l.energyKcal,
        proteinG: l.proteinG,
        fatG: l.fatG,
        carbG: l.carbG,
        riskTags: l.riskTags
      }))
    },
    switchDietDay(idx) {
      if (idx < 0 || idx >= this.dietDays.length) return
      this.syncDietDayFromDraft()
      this.dietActiveDay = idx
      this.createForm.items = (this.dietDays[idx].lines || []).map((l) => ({
        ...l,
        meal: l.meal || '早餐',
        _key: 'day-' + idx + '-' + (++this.dietLineSeq)
      }))
    },
    async setDietCatalogTab(tab) {
      this.dietCatalogTab = tab
      await this.searchDietCatalog()
    },
    async searchDietCatalog() {
      const res = await listProductsApi({
        category: this.dietCatalogTab,
        keyword: this.productKeyword || undefined
      })
      this.dietCatalogRaw = enrichDietProducts(res.data || [])
      this.dietCatalog = this.dietCatalogRaw
    },
    dietLineAmount(line) {
      return (Number(line.price || 0) * Number(line.qty || 1)).toFixed(2)
    },
    dietLineNutri(line) {
      return lineNutrients(line)
    },
    dietLineIngredients(line) {
      if (!line) return '-'
      if (line.ingredientsText) return line.ingredientsText
      const hit = (this.dietCatalog || []).find((x) => x.id === line.productId)
      if (hit && hit.ingredientsText) return hit.ingredientsText
      return '-'
    },
    dietLineRiskTipText(line) {
      if (!line) return ''
      const tags = String(line.riskTags || '')
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean)
      if (tags.length) return tags.join('；')
      const n = String(line.productName || '')
      const tips = []
      if (/糖尿病|低糖|无糖|GI/.test(n)) tips.push('糖尿病相关菜品，注意血糖监测')
      if (/低盐|限盐|钠/.test(n)) tips.push('限盐方案，注意钠摄入')
      if (/高脂|油腻/.test(n)) tips.push('高脂菜品，注意脂质摄入')
      return tips.join('；')
    },
    nutriCardClass(row) {
      const current = Number(row && row.current) || 0
      const target = Number(row && row.target) || 0
      if (target <= 0) return 'is-ok'
      if (current < target * 0.9) return 'is-low'
      if (current > target * 1.1) return 'is-high'
      return 'is-ok'
    },
    nutriCardArrow(row) {
      const gap = Number(row && row.gap) || 0
      if (gap > 0) return ' ↓'
      if (gap < 0) return ' ↑'
      return ''
    },
    addDietDish(row) {
      if (!row || !row.id) return
      this.createForm.items.push({
        ...this.toOrderItem(row),
        meal: '早餐',
        kind: row.category || this.dietCatalogTab,
        unit: row.unit || row.doseUnit || '份',
        freq: '早餐',
        usageText: row.usageText || '口服',
        _key: 'line-' + (++this.dietLineSeq)
      })
      this.syncDietDayFromDraft()
    },
    addDietDishById(productId) {
      const hit = (this.dietCatalog || []).find((x) => x.id === productId)
        || (this.createForm.items || []).find((x) => x.productId === productId)
      if (hit) {
        this.addDietDish(hit.id ? hit : {
          id: hit.productId,
          name: hit.productName,
          price: hit.price,
          dose: hit.dose,
          doseUnit: hit.doseUnit,
          freq: hit.freq,
          usageText: hit.usageText,
          unit: hit.unit,
          category: hit.kind,
          energyKcal: hit.energyKcal,
          proteinG: hit.proteinG,
          fatG: hit.fatG,
          carbG: hit.carbG
        })
      }
    },
    removeDietLine(idx) {
      confirmDanger(this, { action: '删除', target: '该菜品' })
        .then(() => {
          this.createForm.items.splice(idx, 1)
          this.syncDietDayFromDraft()
        })
        .catch(() => {})
    },
    collectDietSubmitItems() {
      this.syncDietDayFromDraft()
      const items = []
      this.dietDays.forEach((day) => {
        ;(day.lines || []).forEach((l) => {
          if (!l.productId) return
          items.push({
            productId: l.productId,
            dose: l.dose || '1',
            doseUnit: l.doseUnit || l.unit || '份',
            freq: l.meal || '早餐',
            usageText: (l.usageText || '口服') + (day.dateKey ? ' · ' + day.dateKey : ''),
            qty: Math.max(1, Math.round(Number(l.qty) || 1))
          })
        })
      })
      return items
    },
    filterProductHits(items) {
      const cat = this.createForm.category
      return (items || []).filter((p) => productMatchesAdv(p, this.prodAdv, cat))
    },
    async searchProducts(reset) {
      const kw = String(this.productKeyword || '').trim()
      if (!kw) {
        this.closeProdSearchPanel()
        return
      }
      const doReset = reset !== false
      if (doReset) {
        this.productHitsOffset = 0
        this.productHits = []
      }
      this.productHitsLoading = true
      try {
        const res = await searchProductsApi({
          category: this.createForm.category,
          keyword: kw,
          limit: 40,
          offset: this.productHitsOffset,
          subCategory: this.prodAdvSubCategoryParam()
        })
        const body = res.data || {}
        let items = body.items || []
        items = this.filterProductHits(items)
        if (doReset) this.productHits = items
        else this.productHits = (this.productHits || []).concat(items)
        this.productHitsTotal = Number(body.total) != null ? Number(body.total) : this.productHits.length
        this.productHitsHasMore = !!body.hasMore
        this.productHitsOffset = this.productHitsOffset + (body.items || []).length
        this.productHitsVisible = true
        this.positionProdSearchPanel()
      } finally {
        this.productHitsLoading = false
      }
    },
    loadMoreProducts() {
      if (!this.productHitsHasMore || this.productHitsLoading) return
      return this.searchProducts(false)
    },
    addProduct(row) {
      if (!row) return
      const item = this.toOrderItem(row)
      this.createForm.items.push(item)
      this.closeProdSearchPanel()
      this.$message.success('已添加「' + item.productName + '」')
    },
    addRecommend(rec) {
      const p = (rec && rec.product) || rec
      if (!p) return
      if (this.createForm.category === '膳食') this.addDietDish(p)
      else this.addProduct(p)
    },
    currentOrderCategoryKey() {
      const c = this.createForm.category
      if (c === '膳食') return '膳食'
      if (c === '肠外') return '肠外'
      return '肠内'
    },
    dietPlanHasLines() {
      if (this.createForm.category !== '膳食') return false
      if ((this.createForm.items || []).length) return true
      return (this.dietDays || []).some((d) => (d.lines || []).length > 0)
    },
    collectOrderTplPayload() {
      if (this.createForm.category === '膳食') {
        this.syncDietDayFromDraft()
        const days = (this.dietDays || []).map((day, i) => ({
          day: i + 1,
          label: '第' + (i + 1) + '天',
          items: (day.lines || []).map((l) => ({
            productId: l.productId,
            meal: l.meal || '早餐',
            qty: l.qty || 1,
            unit: l.unit || '份'
          }))
        }))
        const items = []
        days.forEach((d) => (d.items || []).forEach((it) => items.push(it)))
        return { days, dayCount: days.length, items }
      }
      return {
        items: (this.createForm.items || []).map((l) => ({
          productId: l.productId,
          qty: l.qty || 1,
          usageText:
            (l.usageText || l.usage || '') +
            '，' +
            (l.dose || '') +
            (l.doseUnit || '') +
            '，' +
            (l.freq || '') +
            (l.meals && l.meals.length ? '；执行：' + l.meals.join('、') : ''),
          days: l.days != null ? l.days : 3,
          liquidNote: l.liquid || '',
          label: l.label || '-',
          meals: l.meals || []
        }))
      }
    },
    async openSaveTemplate() {
      if (this.view !== 'create') return
      const isDiet = this.createForm.category === '膳食'
      if (!(isDiet ? this.dietPlanHasLines() : (this.createForm.items || []).length)) {
        this.$message.warning(isDiet ? '请先添加膳食商品' : '请先添加商品')
        return
      }
      await this.loadTherapyTemplates()
      const orderCat = this.currentOrderCategoryKey()
      const cats = getTemplateCategories(orderCat, this.tplApiList)
      this.saveTplForm = {
        category: cats[0] || '个人常用',
        name: isDiet ? '膳食方案' + (this.dietDays.length || 1) + '日' : this.createForm.category + '方案',
        desc: ''
      }
      this.tplSaveVisible = true
    },
    async loadTherapyTemplates() {
      const res = await listTherapyTemplatesApi({
        orderCategory: this.currentOrderCategoryKey()
      })
      this.tplApiList = res.data || []
    },
    async confirmSaveTemplate() {
      const name = String(this.saveTplForm.name || '').trim()
      if (!name) {
        this.$message.warning('请填写模板名称')
        return
      }
      const orderCat = this.currentOrderCategoryKey()
      const dup = (this.tplApiList || []).some(
        (t) => t.scope === 'personal' && String(t.name || '').trim() === name
      )
      if (dup) {
        this.$message.warning('模板名称已存在，请更换名称')
        return
      }
      const payload = this.collectOrderTplPayload()
      try {
        await saveTherapyTemplateApi({
          name,
          category: this.saveTplForm.category,
          desc: this.saveTplForm.desc,
          orderCategory: orderCat,
          dayCount: payload.dayCount,
          days: payload.days,
          items: payload.items
        })
        this.tplSaveVisible = false
        this.$message.success('已存为个人模板：' + name)
        await this.loadTherapyTemplates()
      } catch (e) {
        const msg = (e && e.response && e.response.data && e.response.data.message) || '保存失败'
        this.$message.error(msg)
      }
    },
    async openImportTemplate() {
      if (this.view !== 'create') return
      this.tplScope = 'personal'
      this.tplKeyword = ''
      this.tplPickId = ''
      this.tplImportVisible = true
      await this.loadTherapyTemplates()
      this.prefetchTplProducts()
    },
    async refreshTplImportList() {
      this.tplPickId = ''
      await this.loadTherapyTemplates()
      await this.prefetchTplProducts()
    },
    onTplScopeChange() {
      this.tplPickId = ''
    },
    async prefetchTplProducts() {
      const cat = this.currentOrderCategoryKey()
      const res = await listProductsApi({ category: cat === '膳食' ? undefined : cat })
      const cache = { ...this.productCache }
      ;(res.data || []).forEach((p) => { cache[p.id] = p })
      if (cat === '膳食') {
        const d2 = await listProductsApi({ category: '食品' })
        ;(d2.data || []).forEach((p) => { cache[p.id] = p })
      }
      this.productCache = cache
    },
    pickImportTemplate(t) {
      this.tplPickId = t.id
      this.tplDietPreviewDay = 0
      const days = normalizeDietTplDays(t)
      const checked = {}
      days.forEach((_d, i) => { checked[i] = true })
      this.tplDietDayChecked = checked
      this.tplDietDayCheckAll = true
      this.prefetchTplProducts()
    },
    setTplDietDayChecked(i, v) {
      this.$set(this.tplDietDayChecked, i, !!v)
      this.syncTplDietCheckAll()
    },
    syncTplDietCheckAll() {
      const days = this.tplPickedDietDays
      this.tplDietDayCheckAll = days.length > 0 && days.every((_d, i) => this.tplDietDayChecked[i] !== false)
    },
    onTplDietCheckAll(v) {
      const days = this.tplPickedDietDays
      const checked = {}
      days.forEach((_d, i) => { checked[i] = !!v })
      this.tplDietDayChecked = checked
    },
    selectedTplDietDayIndexes() {
      return Object.keys(this.tplDietDayChecked)
        .map((k) => Number(k))
        .filter((i) => this.tplDietDayChecked[i] !== false)
        .sort((a, b) => a - b)
    },
    async resolveProduct(productId) {
      if (this.productCache[productId]) return this.productCache[productId]
      const cat = this.createForm.category
      const res = await listProductsApi({ category: cat === '膳食' ? '膳食' : cat })
      ;(res.data || []).forEach((p) => { this.$set(this.productCache, p.id, p) })
      if (cat === '膳食') {
        const res2 = await listProductsApi({ category: '食品' })
        ;(res2.data || []).forEach((p) => { this.$set(this.productCache, p.id, p) })
      }
      return this.productCache[productId] || null
    },
    async applyImportTemplate(replace) {
      const tpl = this.tplPicked
      if (!tpl) {
        this.$message.warning('请选择模板')
        return
      }
      const isDiet = (tpl.orderCategory || '') === '膳食'
      if (isDiet) {
        const dayIndexes = this.selectedTplDietDayIndexes()
        if (!dayIndexes.length) {
          this.$message.warning('请至少勾选一天食谱')
          return
        }
        const allDays = normalizeDietTplDays(tpl)
        const picked = dayIndexes.map((i) => allDays[i]).filter(Boolean)
        const mapLine = async (it) => {
          const p = await this.resolveProduct(it.productId)
          if (!p) return null
          return {
            ...this.toOrderItem(p),
            meal: it.meal || '早餐',
            kind: p.category || '膳食',
            unit: it.unit || '份',
            freq: it.meal || '早餐',
            qty: it.qty || 1,
            _key: 'tpl-' + (++this.dietLineSeq)
          }
        }
        if (replace || !this.dietDays.length) {
          this.initDietPlan(picked.length)
          for (let i = 0; i < picked.length; i++) {
            const lines = []
            for (const it of (picked[i].items || [])) {
              const line = await mapLine(it)
              if (line) lines.push(line)
            }
            this.dietDays[i].lines = lines
          }
          this.dietActiveDay = 0
          this.createForm.items = (this.dietDays[0].lines || []).map((l) => ({ ...l }))
        } else {
          this.syncDietDayFromDraft()
          for (let i = 0; i < picked.length; i++) {
            const lines = []
            for (const it of (picked[i].items || [])) {
              const line = await mapLine(it)
              if (line) lines.push(line)
            }
            if (this.dietDays[i]) {
              this.dietDays[i].lines = replace
                ? lines
                : (this.dietDays[i].lines || []).concat(lines)
            }
          }
          this.switchDietDay(this.dietActiveDay)
        }
      } else {
        const lines = []
        for (const it of (tpl.items || [])) {
          const p = await this.resolveProduct(it.productId)
          if (!p) continue
          const line = this.toOrderItem(p)
          line.qty = it.qty || 1
          line.days = it.days != null ? it.days : 3
          line.label = it.label === '-' ? '' : (it.label || line.label || '')
          line.liquid = it.liquidNote || line.liquid || ''
          if (it.meals && it.meals.length) line.meals = it.meals.slice()
          if (p.category === '肠外' && (!line.meals || !line.meals.length)) line.meals = ['随医嘱']
          lines.push(line)
        }
        this.createForm.items = replace ? lines : (this.createForm.items || []).concat(lines)
      }
      this.tplImportVisible = false
      this.$message.success('已引入模板「' + tpl.name + '」')
    },
    async editDraftOrder(row) {
      this.editingOrderId = row.id
      this.createForm.orderType = row.orderType === '长嘱' ? '长嘱' : '临嘱'
      const ok = await this.applyOrderContentToDraft(row)
      if (!ok) {
        this.$message.warning('该医嘱无可编辑明细')
        this.editingOrderId = ''
        return
      }
      this.view = 'create'
      this.detail = null
    },
    async submitOrder(signed) {
      const isDiet = this.createForm.category === '膳食'
      if (isDiet) {
        this.syncDietDayFromDraft()
        if (!this.dietPlanHasLines()) {
          this.$message.warning('请先添加膳食商品')
          return
        }
      }
      const submitItems = isDiet
        ? this.collectDietSubmitItems()
        : this.createForm.items.map((it) => ({
          productId: it.productId,
          dose: it.dose,
          doseUnit: it.doseUnit,
          freq: it.freq,
          usageText: it.usageText,
          qty: Math.max(1, Math.round(Number(it.qty) || 1)),
          days: it.days != null ? Number(it.days) : undefined,
          liquid: it.liquid || undefined,
          label: it.label || undefined,
          meals: Array.isArray(it.meals) ? it.meals : [],
          availableDays: it.availableDays != null ? Number(it.availableDays) : undefined,
          density: it.density != null && it.density !== '' ? String(it.density) : undefined
        }))
      if (!submitItems.length) {
        this.$message.warning(isDiet ? '请先添加膳食商品' : '请先添加商品')
        return
      }
      this.submitting = true
      try {
        if (isDiet) this.syncDietDayFromDraft()
        const nutrientPayload = buildOrderNutrientPayload({
          category: this.createForm.category,
          items: this.createForm.items,
          dietDays: this.dietDays
        })
        const res = await submitOrderApi(this.encounterId, {
          orderId: this.editingOrderId || undefined,
          orderType: this.createForm.orderType || '临嘱',
          category: this.createForm.category,
          urgent: this.createForm.urgent,
          prep: this.isCreateEnteral ? (this.createForm.prepForm || '液') : undefined,
          orderDept: this.createForm.orderDept,
          deliverMeal: this.createForm.deliverMeal,
          signed,
          items: submitItems,
          nutrientSnapshot: nutrientPayload.nutrientSnapshot,
          mealEnergy: nutrientPayload.mealEnergy || undefined,
          dietPlan: nutrientPayload.dietPlan || undefined
        })
        const cat = this.createForm.category
        const otype = this.createForm.orderType || '临嘱'
        if (signed) {
          this.submitOkContext = { category: cat, orderType: otype }
          this.submitOkVisible = true
        } else {
          const wasEdit = !!this.editingOrderId
          this.$message.success(wasEdit ? '已更新暂存' : '已暂存')
          if (res.data && res.data.id) this.editingOrderId = res.data.id
          this.skipLeaveConfirm = true
          this.backList()
        }
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    async openDetail(row) {
      try {
        const res = await getOrderApi(row.id)
        if (res.data) {
          this.detail = res.data
          this.detailTab = 'info'
          this.view = 'detail'
          return
        }
      } catch (_e) {
        /* fallback list row */
      }
      await this.reloadOrders()
      const fresh = (this.orders || []).find((o) => o.id === row.id) || row
      this.detail = fresh
      this.detailTab = 'info'
      this.view = 'detail'
    },
    formatDetailUseDate(orderedAt) {
      if (!orderedAt) return '-'
      const s = String(orderedAt)
      return s.length >= 10 ? s.slice(0, 10) : s
    },
    buildDetailExecutions(order) {
      if (!order || !(order.executions || []).length) return []
      return order.executions.map((ex) => ({
        execNo: ex.execNo || ex.id || '-',
        name: ex.name || '-',
        execAt: this.formatTherapyDateTime(ex.execAt),
        step: ex.step || '-',
        orderedQty: this.formatExecQtyCell(ex.orderedQty, ex.unit),
        chargedQty: this.formatExecQtyCell(ex.chargedQty, ex.unit),
        preparedQty: this.formatExecQtyCell(ex.preparedQty, ex.unit),
        deliveredQty: this.formatExecQtyCell(ex.deliveredQty, ex.unit),
        refundApplyQty: this.formatExecQtyCell(ex.refundApplyQty, ex.unit),
        refundedQty: this.formatExecQtyCell(ex.refundedQty, ex.unit)
      }))
    },
    formatExecQtyCell(qty, unit) {
      if (qty == null || qty === '') return '-'
      if (typeof qty === 'string' && /[0-9][^\d]*$/.test(qty)) return qty
      const u = unit || ''
      return qty + u
    },
    backList() {
      if (this.view === 'detail') {
        this.doBackList()
        return
      }
      this.requestLeave(() => this.doBackList())
    },
    doBackList() {
      this.view = 'list'
      this.detail = null
      this.editingOrderId = ''
      this.recommendOpen = false
      this.dietDays = []
      this.dietFilterMore = false
      this.reloadOrders()
      this.loadActiveSetting()
    },
    async refreshDetailRow(row) {
      try {
        const res = await getOrderApi(row.id)
        if (res.data && this.detail && this.detail.id === row.id) this.detail = res.data
      } catch (_e) {
        /* ignore */
      }
      await this.reloadOrders()
    },
    onPrintDetailRow(row) {
      this.onPrintDetail(row)
    },
    async onSign(row) {
      const res = await signOrderApi(row.id)
      this.$message.success('签名成功')
      if (this.view === 'detail' && this.detail && this.detail.id === row.id && res.data) {
        this.detail = res.data
      }
      await this.reloadOrders()
      this.$emit('changed')
    },
    onStop(row) {
      confirmDanger(this, {
        action: '停止',
        message: '确定停止该医嘱吗？停止后将记录停用时间。',
        okText: '确认停止'
      })
        .then(async () => {
          await stopOrderApi(row.id)
          this.$message.success('已停止')
          if (this.view === 'detail' && this.detail && this.detail.id === row.id) {
            await this.refreshDetailRow(row)
          } else {
            this.backList()
          }
          this.$emit('changed')
        })
        .catch(() => {})
    },
    onVoid(row) {
      confirmDanger(this, { action: '作废', target: '该医嘱' })
        .then(async () => {
          await voidOrderApi(row.id)
          this.$message.success('已作废')
          if (this.view === 'detail' && this.detail && this.detail.id === row.id) {
            await this.refreshDetailRow(row)
          } else {
            this.backList()
          }
          this.$emit('changed')
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.thr-list-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.thr-ops {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.thr-list-toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: 1;
}
.thr-filter {
  margin: 0;
}
.thr-active-setting {
  margin-bottom: 10px;
  padding: 10px 12px;
  background: var(--hy-color-primary-soft, #e6f7f1);
  border: 1px solid #9ad9c4;
  border-radius: 6px;
  font-size: 13px;
}
.thr-active-setting.is-empty {
  background: #fdf6ec;
  border-color: #f5dab1;
  color: #b88230;
}
.danger {
  color: #f56c6c !important;
}
.danger-btn {
  color: #f56c6c;
  border-color: #f56c6c;
}
.thr {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1 1 0;
}
.thr > .screen-form-page,
.thr > .thr-create,
.thr > .thr-detail {
  flex: 1 1 0;
  min-height: 0;
}
.thr-create.screen-form-page {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.thr-create__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 12px;
  flex: none;
}
.thr-create__title {
  font-size: 16px;
  font-weight: 700;
  color: #0f2f28;
}
.thr-create__main {
  min-width: 0;
  padding-bottom: 16px;
}
.thr-create__side {
  min-height: 0;
}
.thr-create__head-ops {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
.thr-create-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: none;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--hy-color-border-light);
}
.thr-create-actions .hy-btn {
  width: 100%;
}
.thr-detail {
  background: #fff;
}
.side-card {
  border: 1px solid #d9e3de;
  border-radius: 6px;
  padding: 14px;
  background: #fff;
}
.side-label {
  font-weight: 600;
  margin-bottom: 8px;
}
.side-nutri,
.side-setting {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #e5ebe8;
  font-size: 12px;
  line-height: 1.7;
  color: #4a5c56;
}
.side-gap {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.side-gap em {
  font-style: normal;
  font-size: 11px;
}
.side-gap em.is-short { color: #d48806; }
.side-gap em.is-ok { color: #00a478; }
.side-amount {
  font-size: 28px;
  font-weight: 700;
  color: #00a478;
  margin-bottom: 8px;
}
.side-line {
  font-size: 13px;
  color: #5b6b63;
  line-height: 1.7;
}
.side-setting {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e8efeb;
  font-size: 13px;
  line-height: 1.7;
  color: #5b6b63;
}
.thr-section-title {
  margin: 14px 0 8px;
  font-weight: 600;
}
.set-active__title {
  font-weight: 600;
  margin-bottom: 8px;
}
.set-form {
  margin-top: 12px;
}
</style>
