<template>
  <div class="diag-split lab-page lab-panel">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">报告列表</span>
        <div class="lab-list-ops">
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="syncing" @click="onSync">同步数据</button>
          <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="createVisible = true">新增检验</button>
        </div>
      </div>
      <div v-loading="loading" class="diag-list-body">
        <div v-if="!list.length" class="diag-list-empty">
          暂无检验报告<br />可点击「同步数据」拉取 LIS 报告
        </div>
        <button
          v-for="row in list"
          :key="row.id"
          type="button"
          class="diag-list-item"
          :class="{
            'is-active': selectedId === row.id,
            'is-voided': row.status === '已作废'
          }"
          @click="openDetail(row)"
        >
          <div class="diag-list-item__top">
            <div class="diag-list-item__name">{{ row.reportTime || '-' }}</div>
            <span class="diag-list-status is-plain" :class="statusClass(row)">{{ row.status || '已审核' }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span class="diag-list-item__operator" :title="projectLabel(row)">{{ projectLabel(row) }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span class="diag-list-item__operator">{{ reportTypeLabel(row) }}</span>
          </div>
        </button>
      </div>
    </div>

    <section class="diag-split__main">
      <div v-if="!current" class="diag-split__empty">
        <p>暂无选中检验报告</p>
        <p class="lab-empty-hint">从左侧选择报告，或点击「同步数据 / 新增检验」</p>
        <button type="button" class="hy-btn hy-btn--primary" @click="createVisible = true">新增检验</button>
      </div>
      <template v-else>
        <div class="diag-panel-page">
          <div class="diag-panel-hd">
            <div>
              <div class="screen-title">{{ detailTitle }}</div>
              <div class="screen-hint">{{ detailHint }}</div>
            </div>
            <div class="diag-panel-hd__ops">
              <button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" @click="onPrint">打印</button>
              <button
                v-if="current.status !== '已作废'"
                type="button"
                class="hy-btn hy-btn--ghost hy-btn--sm"
                @click="onVoid"
              >作废</button>
            </div>
          </div>
          <div class="diag-panel-body">
            <div class="lab-meta">
              <div class="lab-meta__item">
                <span class="lab-meta__lab">住院号</span>
                <span class="lab-meta__val">{{ encounter.hospNo || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">姓名</span>
                <span class="lab-meta__val">{{ encounter.patientName || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">性别</span>
                <span class="lab-meta__val">{{ encounter.sex || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">年龄</span>
                <span class="lab-meta__val">{{ ageLabel }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">申请科室</span>
                <span class="lab-meta__val">{{ current.applyDept || encounter.deptName || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">申请医生</span>
                <span class="lab-meta__val">{{ current.applyDoctor || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">申请时间</span>
                <span class="lab-meta__val">{{ formatLabTime(current.applyTime || current.reportTime) }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">报告状态</span>
                <span class="lab-meta__val">{{ current.status || '已审核' }}</span>
              </div>
              <div class="lab-meta__item lab-meta__item--wide">
                <span class="lab-meta__lab">临床判断</span>
                <span class="lab-meta__val">{{ current.clinicalNote || current.summary || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">检验项目</span>
                <span class="lab-meta__val">{{ current.projectName || current.title || current.reportName || '-' }}</span>
              </div>
              <div class="lab-meta__item">
                <span class="lab-meta__lab">标本</span>
                <span class="lab-meta__val">{{ current.specimen || '-' }}</span>
              </div>
            </div>
            <div class="hy-table-wrap lab-result-wrap">
              <table class="hy-table lab-result-table">
                <thead>
                  <tr>
                    <th class="lab-col-star">关注</th>
                    <th style="width:160px">指标名称</th>
                    <th style="width:88px" class="is-num">结果</th>
                    <th style="width:56px">提示</th>
                    <th style="width:100px">单位</th>
                    <th style="width:120px">参考范围</th>
                    <th style="width:88px">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!current.items || !current.items.length">
                    <td colspan="7" class="screen-empty">暂无指标</td>
                  </tr>
                  <tr v-for="it in current.items" :key="it.id">
                    <td class="lab-col-star">
                      <button
                        type="button"
                        class="star-btn"
                        :class="{ 'is-on': it.starred }"
                        :title="it.starred ? '取消关注' : '关注'"
                        :aria-label="it.starred ? '取消关注' : '关注'"
                        @click="toggleStar(it)"
                      >★</button>
                    </td>
                    <td>{{ it.itemName }}</td>
                    <td class="is-num" :class="{ 'is-abn': isAbn(it.flag) }">{{ it.resultValue }}</td>
                    <td>
                      <span v-if="isAbn(it.flag)" class="lab-flag" :class="flagClass(it.flag)">{{ flagText(it.flag) }}</span>
                      <span v-else class="hy-muted">—</span>
                    </td>
                    <td>{{ it.unit || '-' }}</td>
                    <td>{{ it.refRange || '-' }}</td>
                    <td>
                      <div class="action-cell">
                        <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openCurve(it)">曲线图</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="current.reportUrl" class="lab-detail__ft">
              报告地址：<a :href="current.reportUrl" target="_blank" rel="noopener">{{ current.reportUrl }}</a>
            </div>
          </div>
        </div>
      </template>
    </section>

    <el-dialog title="新增检验" :visible.sync="createVisible" width="640px" append-to-body @closed="resetCreate">
      <el-form label-position="top" size="small" class="lab-add-form">
        <div class="lab-form-grid">
          <el-form-item label="项目名称" required>
            <el-input v-model="createForm.projectName" maxlength="64" placeholder="手工检验" />
          </el-form-item>
          <el-form-item label="标本">
            <el-input v-model="createForm.specimen" maxlength="64" placeholder="血清" />
          </el-form-item>
          <el-form-item label="报告标题" class="lab-form-span">
            <el-input v-model="createForm.title" maxlength="64" placeholder="空则同项目名称" />
          </el-form-item>
          <el-form-item label="指标" class="lab-form-span">
            <div class="lab-form-items">
              <div v-for="(line, idx) in createForm.items" :key="idx" class="lab-form-item-row">
                <el-input v-model="line.itemName" placeholder="名称" />
                <el-input v-model="line.resultValue" placeholder="结果" />
                <el-input v-model="line.unit" placeholder="单位" />
                <el-input v-model="line.refRange" placeholder="参考范围" />
                <el-select v-model="line.flag" clearable placeholder="提示" style="width:72px">
                  <el-option label="—" value="" />
                  <el-option label="↓" value="L" />
                  <el-option label="↑" value="H" />
                </el-select>
                <button
                  type="button"
                  class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm lab-form-row-remove"
                  :disabled="createForm.items.length <= 1"
                  title="移除该行"
                  @click="removeCreateLine(idx)"
                >
                  移除
                </button>
              </div>
            </div>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" style="margin-top:8px" @click="addCreateLine">添加指标行</button>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="createVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" :disabled="creating" @click="submitCreate">确认</button>
      </span>
    </el-dialog>

    <el-dialog
      :title="curveItemName + ' · 曲线图'"
      :visible.sync="curveVisible"
      width="600px"
      append-to-body
      custom-class="lab-trend-dialog"
    >
      <div v-loading="curveLoading">
        <div class="lab-trend-chart" v-html="trendChartHtml" />
        <table class="hy-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>报告</th>
              <th>结果</th>
              <th>单位</th>
              <th>参考范围</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!curvePoints.length">
              <td colspan="5" style="text-align:center">暂无数据</td>
            </tr>
            <tr v-for="(p, i) in curvePoints" :key="i">
              <td>{{ formatLabTime(p.reportTime) }}</td>
              <td>{{ p.reportTitle || '—' }}</td>
              <td :class="{ 'is-abn': isAbn(p.flag) }">
                {{ p.resultValue }}
                <span v-if="isAbn(p.flag)" class="lab-flag" :class="flagClass(p.flag)">{{ flagText(p.flag) }}</span>
              </td>
              <td>{{ p.unit || '-' }}</td>
              <td>{{ p.refRange || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--primary" @click="curveVisible = false">关闭</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  listLabsApi,
  syncLabsApi,
  createLabApi,
  voidLabApi,
  starLabItemApi,
  labCurveApi,
  getEncounterApi
} from '@/api'
import { openPrintPreview } from '@/utils/printPreview'
import { buildLabTrendChartHtml, formatLabTimeShort } from '@/utils/labTrendChart'

export default {
  name: 'LabPanel',
  props: {
    encounterId: { type: String, required: true }
  },
  data() {
    return {
      loading: false,
      syncing: false,
      creating: false,
      list: [],
      selectedId: null,
      current: null,
      encounter: {},
      createVisible: false,
      createForm: this.emptyCreate(),
      curveVisible: false,
      curveLoading: false,
      curveItemName: '',
      curvePoints: []
    }
  },
  computed: {
    ageLabel() {
      return this.encounter.ageYears != null ? this.encounter.ageYears + '岁' : '-'
    },
    detailTitle() {
      if (!this.current) return ''
      const t = this.current.title || this.current.reportName || this.current.projectName || '检验报告'
      return this.current.status === '已作废' ? t + '（已作废）' : t
    },
    detailHint() {
      if (!this.current) return ''
      return (
        (this.current.reportTime || '-') +
        ' · ' +
        this.reportTypeLabel(this.current) +
        ' · ' +
        (this.current.status || '已审核')
      )
    },
    trendChartHtml() {
      return buildLabTrendChartHtml(this.curvePoints).html
    }
  },
  watch: {
    encounterId: {
      immediate: true,
      handler() {
        this.loadEncounter()
        this.load()
      }
    }
  },
  methods: {
    formatLabTime: formatLabTimeShort,
    emptyCreate() {
      return {
        projectName: '手工检验',
        specimen: '血清',
        title: '',
        items: [{ itemName: '', resultValue: '', unit: '', refRange: '', flag: '' }]
      }
    },
    projectLabel(row) {
      return row.projectName || row.title || row.reportName || '-'
    },
    reportTypeLabel(row) {
      return row.reportType || row.source || 'LIS'
    },
    statusClass(row) {
      if (row.status === '已作废') return 'is-void'
      return 'is-done'
    },
    pickInitialReport(rows) {
      if (!rows || !rows.length) return null
      const active = rows.find((r) => r.status !== '已作废')
      return active || rows[0]
    },
    isAbn(flag) {
      const f = String(flag || '').toUpperCase()
      return f === 'H' || f === 'L'
    },
    flagText(flag) {
      const f = String(flag || '').toUpperCase()
      if (f === 'H') return '↑'
      if (f === 'L') return '↓'
      return ''
    },
    flagClass(flag) {
      const f = String(flag || '').toUpperCase()
      if (f === 'H') return 'is-high'
      if (f === 'L') return 'is-low'
      return ''
    },
    async loadEncounter() {
      try {
        const res = await getEncounterApi(this.encounterId)
        this.encounter = res.data || {}
      } catch (e) {
        this.encounter = {}
      }
    },
    async load() {
      this.loading = true
      try {
        const res = await listLabsApi(this.encounterId)
        this.list = res.data || []
        if (this.selectedId) {
          const hit = this.list.find((x) => x.id === this.selectedId)
          if (hit) {
            this.current = hit
          } else {
            const pick = this.pickInitialReport(this.list)
            this.current = pick
            this.selectedId = pick ? pick.id : null
          }
        } else if (this.list.length) {
          this.openDetail(this.pickInitialReport(this.list))
        } else {
          this.current = null
          this.selectedId = null
        }
      } finally {
        this.loading = false
      }
    },
    openDetail(row) {
      if (!row) return
      this.selectedId = row.id
      this.current = row
    },
    async onSync() {
      this.syncing = true
      try {
        await syncLabsApi(this.encounterId)
        this.$message.success('已同步 LIS 检验数据')
        await this.load()
        this.$emit('changed')
      } catch (e) {
        this.$message.error((e && e.message) || '同步失败')
      } finally {
        this.syncing = false
      }
    },
    resetCreate() {
      this.createForm = this.emptyCreate()
    },
    addCreateLine() {
      this.createForm.items.push({ itemName: '', resultValue: '', unit: '', refRange: '', flag: '' })
    },
    removeCreateLine(idx) {
      if (this.createForm.items.length <= 1) return
      this.createForm.items.splice(idx, 1)
    },
    async submitCreate() {
      const name = (this.createForm.projectName || '').trim()
      if (!name) {
        this.$message.warning('请填写项目名称')
        return
      }
      const items = this.createForm.items.filter((line) => {
        return (line.itemName || '').trim() && (line.resultValue || '').trim()
      })
      if (!items.length) {
        this.$message.warning('请至少填写一条完整指标')
        return
      }
      this.creating = true
      try {
        const payload = {
          ...this.createForm,
          projectName: name,
          title: (this.createForm.title || '').trim() || name,
          items
        }
        const res = await createLabApi(this.encounterId, payload)
        this.createVisible = false
        this.$message.success('已新增检验报告')
        await this.load()
        if (res.data && res.data.id) {
          this.openDetail(res.data)
        }
        this.$emit('changed')
      } catch (e) {
        this.$message.error((e && e.message) || '保存失败')
      } finally {
        this.creating = false
      }
    },
    async onVoid() {
      if (!this.current) return
      try {
        await this.$confirm('确定作废该检验报告吗？', '作废', { type: 'warning' })
      } catch (e) {
        return
      }
      const res = await voidLabApi(this.current.id)
      this.$message.success('已作废')
      this.current = res.data
      await this.load()
      this.$emit('changed')
    },
    async toggleStar(it) {
      const res = await starLabItemApi(it.id)
      it.starred = res.data && res.data.starred
      this.$message.success(it.starred ? '已关注' : '已取消关注')
    },
    async openCurve(it) {
      this.curveItemName = it.itemName
      this.curveVisible = true
      this.curveLoading = true
      try {
        const res = await labCurveApi(this.encounterId, { itemName: it.itemName })
        this.curvePoints = res.data || []
      } finally {
        this.curveLoading = false
      }
    },
    onPrint() {
      if (!this.current) return
      const rows = (this.current.items || []).map((it) => ({
        name: it.itemName,
        result: it.resultValue,
        hint: this.flagText(it.flag) || '—',
        unit: it.unit || '-',
        ref: it.refRange || '-'
      }))
      const ok = openPrintPreview({
        title: this.detailTitle,
        subtitle: this.current.reportTime,
        fields: [
          { label: '标本', value: this.current.specimen || '-' },
          { label: '类型', value: this.reportTypeLabel(this.current) }
        ],
        table: {
          columns: [
            { key: 'name', label: '指标' },
            { key: 'result', label: '结果' },
            { key: 'hint', label: '提示' },
            { key: 'unit', label: '单位' },
            { key: 'ref', label: '参考范围' }
          ],
          rows
        }
      })
      if (!ok) this.$message.warning('请允许浏览器弹出窗口后再打印')
    }
  }
}
</script>

<style scoped>
.lab-empty-hint {
  font-size: 12px;
  color: var(--hy-color-text-placeholder);
  margin: 0 0 12px;
}
.lab-trend-dialog .is-abn {
  color: var(--hy-color-danger);
  font-weight: 600;
}
</style>