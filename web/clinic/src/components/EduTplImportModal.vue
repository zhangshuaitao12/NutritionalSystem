<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="visible"
    width="1040px"
    append-to-body
    custom-class="thr-tpl-dialog"
    top="5vh"
    @open="onOpen"
  >
    <div v-loading="loading" class="thr-tpl-body">
      <aside class="thr-tpl-side">
        <div class="stats thr-tpl-filter">
          <button
            type="button"
            class="stat"
            :class="{ 'is-active': tplScope === 'personal' }"
            @click="setTplScope('personal')"
          >个人 <b>{{ personalCount }}</b></button>
          <button
            type="button"
            class="stat"
            :class="{ 'is-active': tplScope === 'public' }"
            @click="setTplScope('public')"
          >公共 <b>{{ publicCount }}</b></button>
        </div>
        <el-input v-model="tplKeyword" size="small" clearable placeholder="搜索模板" class="thr-tpl-search" />
        <div v-if="!tplFiltered.length" class="thr-tpl-side-empty">暂无匹配模板</div>
        <div v-else class="thr-tpl-tree">
          <div class="thr-tpl-tree-list">
            <div
              v-for="grp in tplGroups"
              :key="grp.category"
              class="thr-tpl-node"
              :class="{ 'is-collapsed': collapsed[grp.category] }"
            >
              <button type="button" class="thr-tpl-node__branch" @click="toggleCat(grp.category)">
                <span class="thr-tpl-node__arrow">▾</span>
                <span class="thr-tpl-node__label">{{ grp.category }}</span>
                <b class="thr-tpl-node__count">{{ grp.items.length }}</b>
              </button>
              <div class="thr-tpl-node__children">
                <button
                  v-for="t in grp.items"
                  :key="t.id"
                  type="button"
                  :class="['thr-tpl-item', { 'is-active': tplPickId === t.id }]"
                  @click="tplPickId = t.id"
                >{{ t.name }}</button>
              </div>
            </div>
          </div>
        </div>
      </aside>
      <div class="thr-tpl-main">
        <div v-if="!tplPicked" class="thr-tpl-empty">暂未选择模板</div>
        <div v-else class="thr-tpl-detail">
          <h4 class="thr-tpl-detail__title">{{ tplPicked.name }}</h4>
          <div class="thr-tpl-detail__desc">模板描述：{{ tplDesc(tplPicked) }}</div>
          <p v-if="previewMeta" class="thr-tpl-detail__desc">{{ previewMeta }}</p>
          <div class="thr-tpl-preview-block">
            <div class="thr-tpl-preview-block__label">{{ previewLabel }}</div>
            <div v-if="eduType === 'exercise'" class="hy-table-wrap thr-tpl-detail__table">
              <table class="hy-table edu-exercise-tpl-table">
                <thead>
                  <tr>
                    <th>运动名称</th>
                    <th class="is-num" style="width:64px">MET</th>
                    <th style="width:72px">频次</th>
                    <th class="is-num" style="width:64px">次数</th>
                    <th class="is-num" style="width:72px">min/次</th>
                    <th class="is-num" style="width:88px">单次消耗</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in exercisePreviewRows" :key="idx">
                    <td>{{ row.name }}</td>
                    <td class="is-num">{{ row.met }}</td>
                    <td>{{ row.period }}</td>
                    <td class="is-num">{{ row.freqCount }}</td>
                    <td class="is-num">{{ row.durationMin }}</td>
                    <td class="is-num">{{ row.kcal }}</td>
                  </tr>
                  <tr v-if="!exercisePreviewRows.length">
                    <td colspan="6" class="is-muted">暂无运动项目</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <template v-else-if="eduType === 'recipe'">
              <div v-if="!recipeTplDays.length" class="thr-tpl-empty">模板暂无食谱明细</div>
              <template v-else>
                <div class="thr-tpl-daytabs">
                  <button
                    v-for="(d, i) in recipeTplDays"
                    :key="d.day || i"
                    type="button"
                    :class="['thr-tpl-daytab', 'thr-tpl-daytab--plain', { 'is-active': recipeTplPreviewDay === i }]"
                    @click="recipeTplPreviewDay = i"
                  >{{ d.label || ('方案' + (d.day || i + 1)) }}</button>
                </div>
                <div class="hy-table-wrap thr-tpl-detail__table">
                  <table class="hy-table">
                    <thead>
                      <tr>
                        <th>餐次</th><th>菜品</th><th>食材</th>
                        <th class="is-num">能量</th><th class="is-num">蛋白</th><th class="is-num">碳水</th><th class="is-num">脂肪</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, ri) in recipePreviewItems" :key="ri">
                        <td>{{ row.meal }}</td>
                        <td>{{ row.dish || row.productName }}</td>
                        <td>{{ row.food || row.amount || '-' }}</td>
                        <td class="is-num">{{ row.energy }}</td>
                        <td class="is-num">{{ row.protein }}</td>
                        <td class="is-num">{{ row.carb }}</td>
                        <td class="is-num">{{ row.fat }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </template>
            <template v-else-if="eduType === 'exchange'">
              <div class="hy-table-wrap thr-tpl-detail__table">
                <table class="hy-table">
                  <thead>
                    <tr>
                      <th>食物类型</th>
                      <th class="is-num" style="width:72px">份数</th>
                      <th class="is-num" style="width:72px">能量</th>
                      <th class="is-num" style="width:64px">蛋白</th>
                      <th class="is-num" style="width:64px">脂肪</th>
                      <th class="is-num" style="width:64px">碳水</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, idx) in exchangePreviewRows" :key="idx">
                      <td>{{ row.name }}</td>
                      <td class="is-num">{{ row.servings }}</td>
                      <td class="is-num">{{ row.energy }}</td>
                      <td class="is-num">{{ row.protein }}</td>
                      <td class="is-num">{{ row.fat }}</td>
                      <td class="is-num">{{ row.carb }}</td>
                    </tr>
                    <tr v-if="!exchangePreviewRows.length">
                      <td colspan="6" class="is-muted">暂无交换份参数</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
            <template v-else-if="eduType === 'pagoda'">
              <p v-if="pagodaPreviewMeta" class="thr-tpl-detail__desc">{{ pagodaPreviewMeta }}</p>
              <div class="hy-table-wrap thr-tpl-detail__table">
                <table class="hy-table edu-pagoda-table">
                  <thead>
                    <tr>
                      <th>层级</th>
                      <th>食物类型</th>
                      <th class="is-num">建议用量</th>
                      <th>参考范围</th>
                      <th class="is-num">交换份</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, idx) in pagodaPreviewRows" :key="idx">
                      <td>{{ row.levelLabel }}</td>
                      <td>{{ row.name }}</td>
                      <td class="is-num">{{ row.suggest }}{{ row.unit }}</td>
                      <td>{{ row.rangeLabel || '-' }}</td>
                      <td class="is-num">{{ row.exchange != null && row.exchange !== '' ? row.exchange : '-' }}</td>
                    </tr>
                    <tr v-if="!pagodaPreviewRows.length">
                      <td colspan="5" class="is-muted">暂无宝塔明细</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
            <div v-else class="thr-tpl-preview-block__body edu-tpl-preview" v-html="previewHtml" />
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="hy-modal__footer">
      <button type="button" class="hy-btn hy-btn--ghost" @click="visible = false">取消</button>
      <button type="button" class="hy-btn hy-btn--secondary" :disabled="!tplPicked" @click="confirm('merge')">不要覆盖引入</button>
      <button type="button" class="hy-btn hy-btn--primary" :disabled="!tplPicked" @click="confirm('replace')">确定</button>
    </div>
  </el-dialog>
</template>

<script>
import { listEduTemplatesApi } from '@/api'
import { listPersonalTemplates } from '@/utils/personalTemplates'
import { plainToBasisHtml } from '@/utils/diagnosisBasis'
import {
  personalTplBiz,
  exerciseTemplatePreviewRows,
  parseRecipeTemplate,
  parseExchangeTemplate,
  parsePagodaTemplate,
  pagodaTemplatePreviewRows,
  mergePagodaTemplateSources
} from '@/utils/eduTemplateHelpers'
import { calcExchangePortions } from '@/utils/eduBuilders'

export default {
  name: 'EduTplImportModal',
  props: {
    eduType: { type: String, default: 'edu' },
    weightKg: { type: Number, default: 60 }
  },
  data() {
    return {
      visible: false,
      loading: false,
      publicTemplates: [],
      personalTemplates: [],
      tplScope: 'public',
      tplKeyword: '',
      tplPickId: null,
      collapsed: {},
      recipeTplPreviewDay: 0
    }
  },
  computed: {
    dialogTitle() {
      const t = this.eduType
      if (t === 'exercise') return '引入运动处方模板'
      if (t === 'recipe') return '引入食谱模板'
      if (t === 'exchange') return '引入交换份模板'
      if (t === 'pagoda') return '引入膳食宝塔模板'
      return '引入宣教模板'
    },
    previewLabel() {
      const t = this.eduType
      if (t === 'exercise') return '运动明细'
      if (t === 'recipe') return '食谱明细'
      if (t === 'exchange') return '交换份说明'
      if (t === 'pagoda') return '宝塔说明'
      return '宣教内容'
    },
    previewMeta() {
      if (!this.tplPicked) return ''
      if (this.eduType === 'exchange') return this.exchangePreviewMeta
      if (this.eduType === 'pagoda') return this.pagodaPreviewMeta
      return ''
    },
    personalCount() {
      return this.personalTemplates.length
    },
    publicCount() {
      return this.publicTemplates.length
    },
    scopeList() {
      return this.tplScope === 'personal' ? this.personalTemplates : this.publicTemplates
    },
    tplFiltered() {
      const kw = String(this.tplKeyword || '').trim().toLowerCase()
      if (!kw) return this.scopeList
      return this.scopeList.filter((t) => this.matchKeyword(t, kw))
    },
    tplGroups() {
      const map = {}
      const order = []
      this.tplFiltered.forEach((t) => {
        const c = t.category || '其他'
        if (!map[c]) {
          map[c] = []
          order.push(c)
        }
        map[c].push(t)
      })
      return order.map((category) => ({ category, items: map[category] }))
    },
    tplPicked() {
      if (!this.tplPickId) return null
      return this.scopeList.find((t) => t.id === this.tplPickId) || null
    },
    previewHtml() {
      if (!this.tplPicked) return ''
      const raw = this.tplPicked.content || ''
      if (!String(raw).trim()) return '-'
      if (/<[a-z][\s\S]*>/i.test(raw)) return raw
      return plainToBasisHtml(raw)
    },
    exercisePreviewRows() {
      if (!this.tplPicked || this.eduType !== 'exercise') return []
      return exerciseTemplatePreviewRows(this.tplPicked, this.weightKg)
    },
    recipeTplDays() {
      if (!this.tplPicked || this.eduType !== 'recipe') return []
      return parseRecipeTemplate(this.tplPicked).plan || []
    },
    recipePreviewItems() {
      const days = this.recipeTplDays
      const day = days[this.recipeTplPreviewDay]
      return (day && day.items) || []
    },
    exchangeParsed() {
      if (!this.tplPicked || this.eduType !== 'exchange') return null
      return parseExchangeTemplate(this.tplPicked)
    },
    exchangePreviewMeta() {
      const p = this.exchangeParsed
      if (!p || p.kcal == null) return ''
      return (
        '目标 ' + p.kcal + ' kcal · P' + (p.proteinPct != null ? p.proteinPct : '-') + '% / F'
        + (p.fatPct != null ? p.fatPct : '-') + '% / C' + (p.carbPct != null ? p.carbPct : '-') + '%'
        + (p.crowd ? ' · 适用：' + p.crowd : '')
      )
    },
    exchangePreviewRows() {
      const p = this.exchangeParsed
      if (!p || p.kcal == null) return []
      if (p.portions && p.portions.rows && p.portions.rows.length) return p.portions.rows
      return calcExchangePortions(p.kcal, p.proteinPct, p.fatPct, p.carbPct).rows || []
    },
    pagodaPreviewMeta() {
      if (!this.tplPicked || this.eduType !== 'pagoda') return ''
      const p = parsePagodaTemplate(this.tplPicked)
      const crowd = p.crowd || this.tplDesc(this.tplPicked)
      return crowd ? '适用：' + crowd : ''
    },
    pagodaPreviewRows() {
      if (!this.tplPicked || this.eduType !== 'pagoda') return []
      return pagodaTemplatePreviewRows(this.tplPicked)
    }
  },
  watch: {
    tplPickId() {
      this.recipeTplPreviewDay = 0
    },
    tplFiltered(list) {
      if (this.tplPickId && list.some((t) => t.id === this.tplPickId)) return
      this.tplPickId = list.length ? list[0].id : null
    },
    tplScope() {
      this.tplKeyword = ''
      const list = this.scopeList
      this.tplPickId = list.length ? list[0].id : null
    }
  },
  methods: {
    tplDesc(t) {
      return (t && (t.description || t.desc)) || '-'
    },
    matchKeyword(t, kw) {
      return (
        String(t.name || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.category || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.description || t.desc || '').toLowerCase().indexOf(kw) >= 0 ||
        String(t.content || '').toLowerCase().indexOf(kw) >= 0
      )
    },
    open() {
      this.visible = true
    },
    async onOpen() {
      this.loading = true
      try {
        const biz = personalTplBiz(this.eduType)
        this.personalTemplates = listPersonalTemplates(biz).map((t) =>
          Object.assign({}, t, { scope: 'personal', eduType: this.eduType })
        )
        const res = await listEduTemplatesApi({ scope: 'public', eduType: this.eduType })
        let pub = res.data || []
        if (this.eduType === 'pagoda') {
          pub = mergePagodaTemplateSources(pub)
        }
        this.publicTemplates = pub.map((t) => Object.assign({}, t, { scope: 'public' }))
        this.tplScope = this.personalCount ? 'personal' : 'public'
        this.tplKeyword = ''
        this.collapsed = {}
        const list = this.scopeList
        this.tplPickId = list.length ? list[0].id : null
      } finally {
        this.loading = false
      }
    },
    setTplScope(scope) {
      this.tplScope = scope
    },
    toggleCat(cat) {
      this.$set(this.collapsed, cat, !this.collapsed[cat])
    },
    confirm(mode) {
      if (!this.tplPicked) {
        this.$message.warning('请选择模板')
        return
      }
      this.visible = false
      this.$emit('import', { tpl: this.tplPicked, mode })
    }
  }
}
</script>