<template>
  <div class="thr">
    <!-- 列表态：对齐原型工具条 + 筛选 + 表格 -->
    <div v-if="view === 'list'">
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
          <button type="button" class="hy-btn hy-btn--ghost" @click="$message.info('订单记录（原型演示）')">查看订单记录</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onSync">同步数据</button>
        </div>
        <div class="thr-list-toolbar__filters">
          <el-radio-group v-model="filters.scope" size="mini" @change="reloadOrders">
            <el-radio-button label="all">全部医嘱</el-radio-button>
            <el-radio-button label="active">当日有效</el-radio-button>
          </el-radio-group>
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
            <el-option label="已停止" value="stopped" />
            <el-option label="已作废" value="void" />
          </el-select>
        </div>
      </div>

      <div v-if="activeSetting" class="thr-active-setting">
        <span>当前营养设定：</span>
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
        <el-table-column prop="usageSummary" label="用法用量" min-width="160" show-overflow-tooltip />
        <el-table-column prop="amount" label="金额" width="80" />
        <el-table-column label="加急" width="60">
          <template slot-scope="{ row }">{{ row.urgent ? '是' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="orderedAt" label="开嘱时间" width="160" />
        <el-table-column label="状态" width="80">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签名" width="70">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="row.signed ? 'success' : 'info'">{{ row.signed ? '已签' : '未签' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template slot-scope="{ row }">
            <div class="thr-order-ops action-cell">
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row)">详情</button>
              <button v-if="row.status === 'active' && !row.signed" type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onSign(row)">签名</button>
              <button v-if="row.status === 'active'" type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="onStop(row)">停止</button>
              <button v-if="row.status !== 'void'" type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" @click="onVoid(row)">作废</button>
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
            开{{ createForm.orderType === '长嘱' ? '长期' : '临时' }}医嘱 · {{ createForm.category }}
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
              placeholder="菜品/食品名称"
              class="thr-search"
              style="width:200px"
              @keyup.enter.native="searchDietCatalog"
            />
            <button type="button" class="hy-btn hy-btn--primary" @click="searchDietCatalog">搜索</button>
            <div class="thr-order__tools-right">
              <button type="button" class="hy-btn hy-btn--secondary" @click="openHistory">历史医嘱</button>
              <button type="button" class="hy-btn hy-btn--ghost" @click="$message.info('引入模板（原型演示）')">引入模板</button>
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
                  <div v-if="!dietCatalog.length" class="thr-diet-catalog__empty">无匹配商品</div>
                  <div v-for="d in dietCatalog" :key="d.id" class="thr-diet-catalog__item">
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
                  <table class="hy-table">
                    <thead>
                      <tr>
                        <th class="thr-diet-col-meal">餐次</th>
                        <th class="thr-diet-col-kind">分类</th>
                        <th class="thr-diet-col-name">品名</th>
                        <th class="thr-diet-col-qty">数量</th>
                        <th class="thr-diet-col-unit">规格</th>
                        <th class="thr-diet-col-num">金额</th>
                        <th class="thr-diet-col-num">热量</th>
                        <th class="thr-diet-col-num">蛋白</th>
                        <th class="thr-diet-col-num">脂肪</th>
                        <th class="thr-diet-col-num">碳水</th>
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
                        <td class="thr-diet-td-name">{{ line.productName }}</td>
                        <td class="thr-diet-td-qty">
                          <el-input-number v-model="line.qty" :min="0.5" :step="0.5" size="mini" controls-position="right" class="thr-qty-input" />
                        </td>
                        <td>{{ line.unit || '份' }}</td>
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
            <div class="thr-nutri-block" v-if="activeSetting">
              <div class="thr-nutri-block__head">
                <div class="thr-energy__title">当日营养对照</div>
              </div>
              <div class="thr-nutri-cards">
                <div
                  v-for="row in createNutrientCompare"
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
        <aside class="screen-score-panel">
          <div class="screen-score-panel__body">
            <div class="side-label">金额合计</div>
            <div class="side-amount">¥ {{ createAmount }}</div>
            <div class="side-line">菜品总数 {{ createForm.items.length }}</div>
            <div class="side-line">方案天数 {{ dietDays.length }}</div>
            <div class="side-line">分类 膳食</div>
            <div class="side-nutri">
              <div class="side-label">当日营养素</div>
              <div>能量 {{ createNutrients.energyKcal }} kcal</div>
              <div>蛋白 {{ createNutrients.proteinG }} g</div>
              <div>脂肪 {{ createNutrients.fatG }} g</div>
              <div>碳水 {{ createNutrients.carbG }} g</div>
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
              @keyup.enter.native="searchProducts"
              @clear="closeProdSearchPanel"
            />
            <button type="button" class="hy-btn hy-btn--primary" @click="searchProducts">搜索</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="$message.info('高级搜索（原型演示）')">高级搜索</button>
            <div class="thr-order__tools-right">
              <button type="button" class="hy-btn hy-btn--secondary" @click="$message.info('存为模板（下一步）')">存为模板</button>
              <button type="button" class="hy-btn hy-btn--secondary" @click="openHistory">历史医嘱</button>
              <button type="button" class="hy-btn hy-btn--primary" @click="$message.info('引入模板（下一步）')">引入模板</button>
            </div>
          </div>
        </div>
        <div class="screen-form-main thr-create__main thr-order__main">
          <div v-if="!createForm.items.length" class="thr-order-empty"><p>请从上方文本框查询商品开医嘱</p></div>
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
                  <el-option label="口服" value="口服" />
                  <el-option label="鼻饲" value="鼻饲" />
                  <el-option label="管饲" value="管饲" />
                  <el-option label="静滴" value="静滴" />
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
              <label class="hy-field">
                <span class="hy-field__label">疗程(天)</span>
                <el-input-number v-model="line.days" :min="1" :step="1" size="mini" controls-position="right" class="thr-qty-input" />
              </label>
              <label class="hy-field">
                <span class="hy-field__label">单次液量</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input v-model="line.liquid" size="mini" />
                  <em>ml</em>
                </span>
              </label>
              <label class="hy-field">
                <span class="hy-field__label">能量密度</span>
                <span class="hy-input hy-input--block thr-input-suffix">
                  <el-input :value="line.density || '-'" size="mini" readonly />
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
        <button type="button" class="thr-recommend-float__tab" @click="recommendOpen = true">智能推荐</button>
        <div class="thr-recommend-float__panel">
          <div class="thr-recommend-float__head">
            <strong>智能推荐</strong>
            <button type="button" class="hy-modal__close" @click="recommendOpen = false">×</button>
          </div>
          <el-input
            v-model="recommendKeyword"
            size="small"
            clearable
            :placeholder="createForm.category === '膳食' ? '搜索推荐菜品' : '搜索推荐商品'"
            class="thr-recommend__search"
          />
          <div v-if="!recommendList.length" class="thr-diet-catalog__empty">暂无推荐</div>
          <div v-for="r in recommendList" :key="r.id" class="thr-rec-card">
            <strong>{{ r.name }}</strong>
            <p>{{ r.reason }}</p>
            <div class="thr-rec-card__ops">
              <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="addRecommend(r)">+ 添加</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详情 -->
    <div v-else-if="view === 'detail' && detail" class="thr-detail">
      <div class="thr-create__head">
        <div>
          <div class="thr-create__title">医嘱详情</div>
          <div class="hy-muted">
            {{ detail.category }} · {{ detail.orderType }} · {{ detail.orderedAt }} ·
            {{ statusLabel(detail.status) }} · {{ detail.signed ? '已签名' : '未签名' }}
            <span v-if="detail.urgent"> · 加急</span>
          </div>
        </div>
        <div class="detail-ops">
          <button type="button" class="hy-btn hy-btn--ghost" @click="backList">返回</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onPrintDetail">打印</button>
          <button type="button" class="hy-btn hy-btn--ghost" @click="onNutrientData">营养素数据</button>
          <button v-if="detail.status === 'active' && !detail.signed" type="button" class="hy-btn hy-btn--primary" @click="onSign(detail)">签名</button>
          <button v-if="detail.status === 'active'" type="button" class="hy-btn hy-btn--ghost hy-btn--danger" @click="onStop(detail)">停止</button>
          <button v-if="detail.status !== 'void'" type="button" class="hy-btn hy-btn--ghost hy-btn--danger" @click="onVoid(detail)">作废</button>
        </div>
      </div>
      <el-descriptions :column="2" border size="small" style="margin-bottom:12px">
        <el-descriptions-item label="项目内容">{{ detail.contentSummary }}</el-descriptions-item>
        <el-descriptions-item label="金额">¥ {{ detail.amount }}</el-descriptions-item>
        <el-descriptions-item label="用法用量" :span="2">{{ detail.usageSummary }}</el-descriptions-item>
        <el-descriptions-item label="开嘱人">{{ detail.operatorName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="停用时间">{{ detail.stoppedAt || '-' }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="detail.items || []" size="small" border>
        <el-table-column prop="productName" label="商品" />
        <el-table-column label="剂量">
          <template slot-scope="{ row }">{{ row.dose }}{{ row.doseUnit }}</template>
        </el-table-column>
        <el-table-column prop="freq" label="频次" />
        <el-table-column prop="usageText" label="用法" />
        <el-table-column prop="qty" label="数量" width="70" />
        <el-table-column prop="lineAmount" label="金额" width="80" />
      </el-table>
    </div>

    <!-- 营养设定弹框：对齐原型 当前生效 + 历史 + 新增 -->
    <el-dialog title="营养设定" :visible.sync="settingsVisible" width="720px" append-to-body custom-class="hy-scroll-dialog" top="5vh">
      <div class="set-active hy-panel">
        <div class="set-active__title">当前生效</div>
        <div v-if="activeSetting">
          能量 <b>{{ activeSetting.energyKcal }}</b> kcal / 日 ·
          蛋白 <b>{{ activeSetting.proteinG }}</b> g ·
          脂肪 <b>{{ activeSetting.fatG }}</b> g ·
          碳水 <b>{{ activeSetting.carbG }}</b> g
          <div class="hy-muted" style="margin-top:6px">{{ activeSetting.operatorName }} · {{ activeSetting.createdAt }}</div>
        </div>
        <div v-else class="hy-muted">暂无生效设定</div>
      </div>
      <div class="hy-toolbar" style="margin-top:12px">
        <span style="font-weight:600">历史设定</span>
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="showSettingForm = true">新增营养设定</button>
      </div>
      <el-table :data="settings" size="small" max-height="240">
        <el-table-column prop="createdAt" label="时间" width="160" />
        <el-table-column label="目标">
          <template slot-scope="{ row }">
            {{ row.energyKcal }}kcal / P{{ row.proteinG }} F{{ row.fatG }} C{{ row.carbG }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '生效中' : '历史' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" width="90" />
      </el-table>

      <div v-if="showSettingForm" class="set-form hy-panel" style="margin-top:12px">
        <div class="set-active__title">新增营养设定</div>
        <el-form :model="settingForm" label-width="90px" size="small">
          <el-form-item label="能量(kcal)"><el-input-number v-model="settingForm.energyKcal" :min="0" :step="50" /></el-form-item>
          <el-form-item label="蛋白质(g)"><el-input-number v-model="settingForm.proteinG" :min="0" :step="1" /></el-form-item>
          <el-form-item label="脂肪(g)"><el-input-number v-model="settingForm.fatG" :min="0" :step="1" /></el-form-item>
          <el-form-item label="碳水(g)"><el-input-number v-model="settingForm.carbG" :min="0" :step="1" /></el-form-item>
          <el-form-item label="备注"><el-input v-model="settingForm.remark" /></el-form-item>
        </el-form>
        <div style="text-align:right;display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="hy-btn hy-btn--ghost" @click="showSettingForm = false">取消</button>
          <button type="button" class="hy-btn hy-btn--primary" :disabled="submitting" @click="submitSetting">提交并生效</button>
        </div>
      </div>
    </el-dialog>

    <el-dialog title="历史医嘱 / 订单记录" :visible.sync="historyVisible" width="860px" append-to-body>
      <el-table :data="historyOrders" v-loading="historyLoading" size="small" empty-text="暂无历史医嘱" max-height="420">
        <el-table-column prop="orderedAt" label="开嘱时间" width="160" />
        <el-table-column prop="category" label="分类" width="70" />
        <el-table-column prop="orderType" label="类型" width="70" />
        <el-table-column prop="contentSummary" label="项目内容" min-width="160" show-overflow-tooltip />
        <el-table-column prop="usageSummary" label="用法用量" min-width="140" show-overflow-tooltip />
        <el-table-column prop="amount" label="金额" width="80" />
        <el-table-column label="状态" width="80">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template slot-scope="{ row }">
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openDetail(row); historyVisible = false">详情</button>
            <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="reuseOrder(row)">引用开嘱</button>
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
      <div class="thr-prod-picker__foot">{{ productHitsFoot }}</div>
    </div>

    <!-- 营养素分析：对齐原型 thr-ana-modal -->
    <el-dialog
      title="营养分析"
      :visible.sync="analysisVisible"
      width="920px"
      append-to-body
      custom-class="thr-ana-dialog"
      top="6vh"
    >
      <div class="thr-ana-body">
        <div class="thr-ana-tabs">
          <button type="button" class="is-active">营养素明细分析</button>
          <button type="button" @click="$message.info('三大营养素占比分析（原型演示）')">三大营养素占比分析</button>
          <button type="button" @click="$message.info('餐次供能比（原型演示）')">餐次供能比</button>
        </div>
        <div class="thr-ana-scope">
          <el-radio-group v-model="analysisScope" size="mini">
            <el-radio label="rx">当前处方分析</el-radio>
            <el-radio label="enteral">当前肠内分析</el-radio>
            <el-radio label="all">整体营养素分析</el-radio>
          </el-radio-group>
        </div>
        <div class="thr-ana-scroll">
          <table class="hy-table thr-ana-table">
            <thead>
              <tr>
                <th>元素分类</th>
                <th>元素名称</th>
                <th>肠内合计摄入</th>
                <th>肠内设定值</th>
                <th>参考范围</th>
                <th>还需摄入量</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in analysisRows" :key="row.key">
                <td>{{ row.cat }}</td>
                <td>{{ row.name }}</td>
                <td>{{ row.got }} {{ row.unit }}</td>
                <td>{{ row.set }}</td>
                <td>{{ row.low }} ~ {{ row.high }}</td>
                <td :class="row.remain >= 0 ? 'is-low' : 'is-high'">{{ row.remain }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div slot="footer">
        <button type="button" class="hy-btn hy-btn--primary" @click="analysisVisible = false">关闭</button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  activeSettingApi,
  listOrdersApi,
  listProductsApi,
  listSettingsApi,
  signOrderApi,
  stopOrderApi,
  submitOrderApi,
  submitSettingApi,
  voidOrderApi
} from '@/api'
import { getUser } from '@/auth/session'
import { openPrintPreview } from '@/utils/printPreview'
import { compareToSetting, lineNutrients, pickProductsForSetting, sumNutrients } from '@/utils/nutrientTotals'

const DIET_MEALS = ['早餐', '午餐', '晚餐', '加餐']
const ORDER_MEALS = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱']
const ANALYSIS_ROWS = [
  { key: 'energyKcal', name: '能量', unit: 'kcal', cat: '热能及三大营养素' },
  { key: 'proteinG', name: '蛋白质', unit: 'g', cat: '热能及三大营养素' },
  { key: 'fatG', name: '脂肪', unit: 'g', cat: '热能及三大营养素' },
  { key: 'carbG', name: '碳水', unit: 'g', cat: '热能及三大营养素' }
]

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
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      view: 'list',
      loading: false,
      submitting: false,
      orders: [],
      detail: null,
      filters: { scope: 'all', orderType: 'all', category: 'all', status: 'all' },
      activeSetting: null,
      settings: [],
      settingsVisible: false,
      showSettingForm: false,
      settingForm: { energyKcal: 1800, proteinG: 70, fatG: 60, carbG: 220, remark: '' },
      products: [],
      productKeyword: '',
      productHits: [],
      productHitsTotal: 0,
      productHitsVisible: false,
      prodSearchPanelStyle: {},
      createForm: {
        orderType: '临嘱',
        category: '肠内',
        urgent: false,
        orderDept: '营养科',
        deliverMeal: '早餐',
        items: []
      },
      historyVisible: false,
      historyLoading: false,
      historyOrders: [],
      analysisVisible: false,
      analysisScope: 'enteral',
      recommendOpen: false,
      recommendKeyword: '',
      dietCatalogTab: '膳食',
      dietCatalog: [],
      dietDays: [],
      dietActiveDay: 0,
      dietMeals: DIET_MEALS,
      orderMeals: ORDER_MEALS,
      dietLineSeq: 0,
      createLineSeq: 0
    }
  },
  computed: {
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
    createNutriCards() {
      const totals = this.createNutrients || {}
      const s = this.activeSetting || {}
      const defs = [
        { key: 'energyKcal', label: '能量', unit: 'kcal', target: Number(s.energyKcal) || 0 },
        { key: 'carbG', label: '碳水', unit: 'g', target: Number(s.carbG) || 0 },
        { key: 'proteinG', label: '蛋白质', unit: 'g', target: Number(s.proteinG) || 0 },
        { key: 'fatG', label: '脂肪', unit: 'g', target: Number(s.fatG) || 0 }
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
    analysisRows() {
      const totals = this.createNutrients || {}
      const s = this.activeSetting || {}
      const targets = {
        energyKcal: Number(s.energyKcal) || 0,
        proteinG: Number(s.proteinG) || 0,
        fatG: Number(s.fatG) || 0,
        carbG: Number(s.carbG) || 0
      }
      const deviation = 0.1
      return ANALYSIS_ROWS.map((row) => {
        const got = Number(totals[row.key]) || 0
        const set = Number(targets[row.key]) || 0
        const low = Math.round(set * (1 - deviation) * 100) / 100
        const high = Math.round(set * (1 + deviation) * 100) / 100
        const remain = Math.round((set - got) * 100) / 100
        return {
          key: row.key,
          cat: row.cat,
          name: row.name,
          unit: row.unit,
          got,
          set,
          low,
          high,
          remain
        }
      })
    },
    productHitsFoot() {
      const n = (this.productHits || []).length
      const total = Number(this.productHitsTotal) || n
      if (!n) return '未找到库存商品'
      return '已显示 ' + n + ' / ' + total + ' 条' + (total > n ? '，请输入关键字缩小范围' : '')
    },
    recommendList() {
      const kw = String(this.recommendKeyword || '').trim().toLowerCase()
      const pool = this.createForm.category === '膳食'
        ? (this.dietCatalog || []).slice()
        : (this.products || []).slice()
      let list = pickProductsForSetting(pool, this.activeSetting, 6)
      if (!list.length) list = pool.slice(0, 5)
      return list
        .filter((p) => !kw || String(p.name || '').toLowerCase().indexOf(kw) >= 0)
        .map((p) => ({
          id: p.id,
          name: p.name,
          reason: this.activeSetting
            ? ((p.energyKcal || 0) + 'kcal · 蛋白' + (p.proteinG || 0) + 'g · 对照营养设定')
            : ((p.category || '') + ' · ' + (p.energyKcal || 0) + 'kcal'),
          product: p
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
  },
  methods: {
    closeProdSearchPanel() {
      this.productHitsVisible = false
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
    statusLabel(s) {
      if (s === 'active') return '生效中'
      if (s === 'stopped') return '已停止'
      if (s === 'void') return '已作废'
      return s || '-'
    },
    statusType(s) {
      if (s === 'active') return 'success'
      if (s === 'stopped') return 'warning'
      if (s === 'void') return 'info'
      return ''
    },
    async reloadOrders() {
      this.loading = true
      try {
        const params = {
          orderType: this.filters.orderType,
          category: this.filters.category,
          status: this.filters.scope === 'active' ? 'active' : this.filters.status
        }
        const res = await listOrdersApi(this.encounterId, params)
        this.orders = res.data || []
      } finally {
        this.loading = false
      }
    },
    async loadActiveSetting() {
      const res = await activeSettingApi(this.encounterId)
      this.activeSetting = res.data || null
    },
    async onSync() {
      // 对齐原型 patient-therapy.js：列表工具条「同步数据」toast
      await Promise.all([this.reloadOrders(), this.loadActiveSetting()])
      this.$message.info('已同步（原型演示）')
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
      const items = this.collectActiveItems()
      const totals = sumNutrients(items)
      const rows = compareToSetting(totals, this.activeSetting)
      openPrintPreview({
        title: '营养素分析',
        subtitle: '有效医嘱商品汇总 vs 营养设定',
        fields: [
          { label: '营养设定', value: this.settingSummary(), pre: true },
          { label: '有效商品行', value: items.length + ' 行' }
        ],
        table: {
          columns: [
            { key: 'label', label: '营养素' },
            { key: 'target', label: '目标' },
            { key: 'current', label: '当前' },
            { key: 'gap', label: '差额' },
            { key: 'rate', label: '达成率' }
          ],
          rows
        }
      })
    },
    onNutrientData() {
      if (!this.detail) return
      const totals = sumNutrients(this.detail.items || [])
      const compare = compareToSetting(totals, this.activeSetting)
      openPrintPreview({
        title: '营养素数据 · 医嘱明细',
        subtitle: (this.detail.contentSummary || '') + ' · ' + (this.detail.orderedAt || ''),
        fields: [
          { label: '营养设定', value: this.settingSummary(), pre: true },
          { label: '医嘱金额', value: '¥ ' + (this.detail.amount || 0) },
          { label: '合计能量', value: totals.energyKcal + ' kcal' },
          { label: '合计蛋白', value: totals.proteinG + ' g' }
        ],
        sections: [
          {
            title: '目标对照',
            table: {
              columns: [
                { key: 'label', label: '营养素' },
                { key: 'target', label: '目标' },
                { key: 'current', label: '当前' },
                { key: 'gap', label: '差额' },
                { key: 'rate', label: '达成率' }
              ],
              rows: compare
            }
          },
          {
            title: '商品明细',
            table: {
              columns: [
                { key: 'productName', label: '商品' },
                { key: 'qty', label: '数量' },
                { key: 'energyKcal', label: '能量' },
                { key: 'proteinG', label: '蛋白' },
                { key: 'fatG', label: '脂肪' },
                { key: 'carbG', label: '碳水' }
              ],
              rows: (this.detail.items || []).map((it) => ({
                productName: it.productName,
                qty: it.qty,
                energyKcal: it.energyKcal,
                proteinG: it.proteinG,
                fatG: it.fatG,
                carbG: it.carbG
              }))
            }
          }
        ]
      })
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
        liquid: row.liquid || '',
        density: row.density || '',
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
      this.createForm.items.splice(idx, 1)
    },
    openCreateAnalysis() {
      this.analysisScope = 'enteral'
      this.analysisVisible = true
    },
    onPrintDetail() {
      if (!this.detail) return
      const ok = openPrintPreview({
        title: '营养医嘱',
        subtitle: (this.detail.category || '') + ' · ' + (this.detail.orderType || '') + ' · ' + (this.detail.orderedAt || ''),
        fields: [
          { label: '项目内容', value: this.detail.contentSummary },
          { label: '用法用量', value: this.detail.usageSummary },
          { label: '金额', value: '¥ ' + (this.detail.amount || 0) },
          { label: '开嘱人', value: this.detail.operatorName || '-' },
          { label: '状态', value: this.statusLabel(this.detail.status) + (this.detail.signed ? ' · 已签名' : ' · 未签名') }
        ],
        table: {
          columns: [
            { key: 'productName', label: '商品' },
            { key: 'dose', label: '剂量' },
            { key: 'freq', label: '频次' },
            { key: 'usageText', label: '用法' },
            { key: 'qty', label: '数量' },
            { key: 'lineAmount', label: '金额' }
          ],
          rows: (this.detail.items || []).map((it) => ({
            productName: it.productName,
            dose: (it.dose || '') + (it.doseUnit || ''),
            freq: it.freq,
            usageText: it.usageText,
            qty: it.qty,
            lineAmount: it.lineAmount
          }))
        }
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    },
    async openSettings() {
      const res = await listSettingsApi(this.encounterId)
      this.settings = res.data || []
      await this.loadActiveSetting()
      this.showSettingForm = !this.activeSetting
      this.settingsVisible = true
    },
    async submitSetting() {
      this.submitting = true
      try {
        await submitSettingApi(this.encounterId, this.settingForm)
        this.$message.success('营养设定已生效')
        this.showSettingForm = false
        await this.loadActiveSetting()
        const res = await listSettingsApi(this.encounterId)
        this.settings = res.data || []
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    openTempCreate(category) {
      return this.openCreate(category, '临嘱')
    },
    openLongCreate(category) {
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
    async reuseOrder(row) {
      const items = (row.items || []).map((it) => this.toOrderItem(it)).filter((it) => it.productId)
      if (!items.length) {
        this.$message.warning('该医嘱无可引用商品明细')
        return
      }
      this.createForm = {
        orderType: row.orderType === '长嘱' ? '长嘱' : '临嘱',
        category: row.category || '肠内',
        urgent: !!row.urgent,
        orderDept: '营养科',
        deliverMeal: '早餐',
        items
      }
      this.productKeyword = ''
      this.recommendKeyword = ''
      this.productHitsVisible = false
      this.recommendOpen = row.category === '肠内' || row.category === '肠外'
      this.historyVisible = false
      this.view = 'create'
      if (row.category === '膳食') {
        this.initDietPlan(7)
        this.dietCatalogTab = '膳食'
        this.dietDraftLines = items.map((it) => ({
          ...it,
          meal: it.freq || '早餐',
          kind: '膳食',
          unit: it.doseUnit || '份',
          _key: 'reuse-' + (++this.dietLineSeq)
        }))
        this.syncDietDayFromDraft()
        await this.searchDietCatalog()
      } else {
        this.dietDays = []
        this.products = []
      }
      this.$message.success('已引用历史医嘱，请核对后提交')
    },
    async openCreate(category, orderType) {
      this.createForm = {
        orderType: orderType === '长嘱' ? '长嘱' : '临嘱',
        category,
        urgent: false,
        orderDept: '营养科',
        deliverMeal: '早餐',
        items: []
      }
      this.productKeyword = ''
      this.recommendKeyword = ''
      this.productHitsVisible = false
      this.recommendOpen = category === '肠内' || category === '肠外'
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
    initDietPlan(dayCount) {
      const n = Number(dayCount) || 7
      const start = new Date()
      start.setHours(0, 0, 0, 0)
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
        carbG: l.carbG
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
      this.dietCatalog = res.data || []
    },
    dietLineAmount(line) {
      return (Number(line.price || 0) * Number(line.qty || 1)).toFixed(2)
    },
    dietLineNutri(line) {
      return lineNutrients(line)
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
      this.createForm.items.splice(idx, 1)
      this.syncDietDayFromDraft()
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
    async searchProducts() {
      const res = await listProductsApi({
        category: this.createForm.category,
        keyword: this.productKeyword || undefined
      })
      const all = res.data || []
      const limit = 40
      this.productHitsTotal = all.length
      this.productHits = all.slice(0, limit)
      this.productHitsVisible = true
      this.positionProdSearchPanel()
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
    async submitOrder(signed) {
      const isDiet = this.createForm.category === '膳食'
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
          meals: Array.isArray(it.meals) ? it.meals : []
        }))
      if (!submitItems.length) {
        this.$message.warning(isDiet ? '请先加入菜品/食品' : '请先加入商品')
        return
      }
      this.submitting = true
      try {
        await submitOrderApi(this.encounterId, {
          orderType: this.createForm.orderType || '临嘱',
          category: this.createForm.category,
          urgent: this.createForm.urgent,
          signed,
          items: submitItems
        })
        this.$message.success(signed ? '已签名并提交' : '医嘱已提交')
        this.backList()
        this.$emit('changed')
      } finally {
        this.submitting = false
      }
    },
    openDetail(row) {
      this.detail = row
      this.view = 'detail'
    },
    backList() {
      this.view = 'list'
      this.detail = null
      this.recommendOpen = false
      this.dietDays = []
      this.reloadOrders()
      this.loadActiveSetting()
    },
    async onSign(row) {
      await signOrderApi(row.id)
      this.$message.success('已签名')
      if (this.view === 'detail') {
        const res = await listOrdersApi(this.encounterId, {})
        this.detail = (res.data || []).find((x) => x.id === row.id) || row
      }
      await this.reloadOrders()
      this.$emit('changed')
    },
    onStop(row) {
      this.$confirm('确认停止该医嘱？', '提示', { type: 'warning' })
        .then(async () => {
          await stopOrderApi(row.id)
          this.$message.success('已停止')
          this.backList()
          this.$emit('changed')
        })
        .catch(() => {})
    },
    onVoid(row) {
      this.$confirm('确认作废该医嘱？', '提示', { type: 'warning' })
        .then(async () => {
          await voidOrderApi(row.id)
          this.$message.success('已作废')
          this.backList()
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
.thr-order-ops {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 6px;
}
.danger {
  color: #f56c6c !important;
}
.danger-btn {
  color: #f56c6c;
  border-color: #f56c6c;
}
.thr {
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
