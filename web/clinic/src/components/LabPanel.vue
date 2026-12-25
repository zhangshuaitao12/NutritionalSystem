<template>
  <div class="diag-split lab-panel">
    <div class="diag-split__list">
      <div class="diag-split__list-hd">
        <span class="diag-split__list-title">报告列表</span>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" :disabled="syncing" @click="onSync">同步数据</button>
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
            <span class="diag-list-item__name">{{ row.reportTime }}</span>
            <span class="diag-list-status" :class="statusClass(row)">{{ row.status || '已审核' }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span class="diag-list-item__operator" :title="projectLabel(row)">{{ projectLabel(row) }}</span>
          </div>
          <div class="diag-list-item__meta">
            <span>{{ row.reportType || row.source || 'LIS' }}</span>
          </div>
        </button>
      </div>
    </div>

    <div class="diag-split__main">
      <div v-if="!current" class="diag-split__empty">
        <p>请选择左侧检验报告查看明细</p>
        <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="createVisible = true">新增检验</button>
      </div>
      <template v-else>
        <div class="diag-panel-hd">
          <div class="lab-detail-hd">
            <strong>{{ current.title || current.reportName }}</strong>
            <div class="lab-detail-sub">
              {{ current.reportTime }} · {{ current.reportType || current.source }} · {{ current.status || '已审核' }}
            </div>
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
        <div class="diag-panel-body lab-detail-body">
          <div class="lab-meta">
            <div class="lab-meta__item"><span class="lab-meta__lab">住院号</span><span>{{ encounter.hospNo || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">姓名</span><span>{{ encounter.patientName || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">性别</span><span>{{ encounter.sex || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">年龄</span><span>{{ encounter.ageYears != null ? encounter.ageYears + '岁' : '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">申请科室</span><span>{{ current.applyDept || encounter.deptName || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">申请医生</span><span>{{ current.applyDoctor || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">申请时间</span><span>{{ current.applyTime || current.reportTime || '-' }}</span></div>
            <div class="lab-meta__item"><span class="lab-meta__lab">标本</span><span>{{ current.specimen || '-' }}</span></div>
            <div class="lab-meta__item lab-meta__item--wide"><span class="lab-meta__lab">临床判断</span><span>{{ current.clinicalNote || current.summary || '-' }}</span></div>
          </div>
          <div class="hy-table-wrap lab-table-wrap">
            <table class="hy-table lab-table">
              <thead>
                <tr>
                  <th class="lab-col-star">关注</th>
                  <th>指标名称</th>
                  <th>结果</th>
                  <th>提示</th>
                  <th>单位</th>
                  <th>参考范围</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="it in current.items" :key="it.id" :class="{ 'is-abn': isAbn(it.flag) }">
                  <td class="lab-col-star">
                    <button
                      type="button"
                      class="star-btn"
                      :class="{ 'is-on': it.starred }"
                      @click="toggleStar(it)"
                    >★</button>
                  </td>
                  <td>{{ it.itemName }}</td>
                  <td class="lab-val">{{ it.resultValue }}</td>
                  <td>
                    <span v-if="isAbn(it.flag)" class="lab-flag" :class="flagClass(it.flag)">{{ flagText(it.flag) }}</span>
                    <span v-else class="hy-muted">—</span>
                  </td>
                  <td>{{ it.unit || '-' }}</td>
                  <td>{{ it.refRange || '-' }}</td>
                  <td>
                    <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openCurve(it)">曲线图</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="current.reportUrl" class="lab-footer-link">
            <a :href="current.reportUrl" target="_blank" rel="noopener">报告地址</a>
          </div>
        </div>
      </template>
    </div>

    <el-dialog title="新增检验" :visible.sync="createVisible" width="640px" append-to-body @closed="resetCreate">
      <el-form label-position="top" size="small">
        <el-form-item label="项目名称" required>
          <el-input v-model="createForm.projectName" maxlength="64" />
        </el-form-item>
        <el-form-item label="标本">
          <el-input v-model="createForm.specimen" maxlength="64" />
        </el-form-item>
        <el-form-item label="报告标题">
          <el-input v-model="createForm.title" maxlength="64" placeholder="空则同项目名称" />
        </el-form-item>
        <div class="lab-create-section-label">指标</div>
        <div v-for="(line, idx) in createForm.items" :key="idx" class="lab-create-line">
          <el-input v-model="line.itemName" placeholder="名称" style="width:120px" />
          <el-input v-model="line.resultValue" placeholder="结果" style="width:80px" />
          <el-input v-model="line.unit" placeholder="单位" style="width:72px" />
          <el-input v-model="line.refRange" placeholder="参考范围" style="width:100px" />
          <el-select v-model="line.flag" clearable placeholder="提示" style="width:72px">
            <el-option label="—" value="" />
            <el-option label="↑" value="H" />
            <el-option label="↓" value="L" />
          </el-select>
        </div>
        <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="addCreateLine">+ 指标行</button>
      </el-form>
      <span slot="footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="createVisible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" :disabled="creating" @click="submitCreate">确认</button>
      </span>
    </el-dialog>

    <el-dialog :title="'曲线图 · ' + curveItemName" :visible.sync="curveVisible" width="560px" append-to-body>
      <div v-loading="curveLoading">
        <div v-if="curvePoints.length < 2" class="curve-single">
          {{ curveSingleText }}
        </div>
        <div v-else class="curve-list">
          <table class="hy-table">
            <thead><tr><th>时间</th><th>结果</th><th>提示</th></tr></thead>
            <tbody>
              <tr v-for="(p, i) in curvePoints" :key="i">
                <td>{{ p.reportTime }}</td>
                <td>{{ p.resultValue }} {{ p.unit || '' }}</td>
                <td>{{ flagText(p.flag) || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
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
    curveSingleText() {
      if (!this.curvePoints.length) return '暂无历次结果'
      const p = this.curvePoints[0]
      return '单次结果：' + p.reportTime + ' · ' + p.resultValue + (p.unit ? ' ' + p.unit : '')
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
    emptyCreate() {
      return {
        projectName: '',
        specimen: '',
        title: '',
        items: [{ itemName: '', resultValue: '', unit: '', refRange: '', flag: '' }]
      }
    },
    projectLabel(row) {
      return row.projectName || row.reportName || '-'
    },
    statusClass(row) {
      if (row.status === '已作废') return 'is-void'
      return 'is-done'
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
            this.selectedId = null
            this.current = this.list[0] || null
            if (this.current) this.selectedId = this.current.id
          }
        } else if (this.list.length) {
          this.openDetail(this.list[0])
        } else {
          this.current = null
        }
      } finally {
        this.loading = false
      }
    },
    openDetail(row) {
      this.selectedId = row.id
      this.current = row
    },
    async onSync() {
      this.syncing = true
      try {
        await syncLabsApi(this.encounterId)
        this.$message.success('已同步 LIS 检验报告')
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
    async submitCreate() {
      this.creating = true
      try {
        const res = await createLabApi(this.encounterId, this.createForm)
        this.createVisible = false
        this.$message.success('已新增手工检验报告')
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
        await this.$confirm('确认作废该检验报告？', '作废', { type: 'warning' })
      } catch (e) {
        return
      }
      const res = await voidLabApi(this.current.id)
      this.$message.success('报告已作废')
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
        title: this.current.title || this.current.reportName,
        subtitle: this.current.reportTime,
        fields: [
          { label: '标本', value: this.current.specimen || '-' },
          { label: '类型', value: this.current.reportType || '-' }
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
.lab-panel .diag-list-item.is-voided {
  opacity: 0.55;
}
.lab-panel .diag-list-status.is-void {
  text-decoration: line-through;
  color: var(--hy-color-text-secondary);
}
.lab-detail-sub {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin-top: 4px;
  font-weight: normal;
}
.lab-meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px 12px;
  margin-bottom: 12px;
  font-size: 12px;
}
.lab-meta__item--wide {
  grid-column: 1 / -1;
}
.lab-meta__lab {
  color: var(--hy-color-text-secondary);
  margin-right: 4px;
}
.lab-col-star {
  width: 52px;
  text-align: center;
}
.lab-table-wrap {
  overflow: auto;
  border: 1px solid var(--hy-color-border-light);
  border-radius: 4px;
}
.lab-table tr.is-abn .lab-val {
  color: #cf1322;
  font-weight: 600;
}
.lab-flag.is-high { color: #cf1322; font-weight: 700; }
.lab-flag.is-low { color: #d48806; font-weight: 700; }
.lab-create-section-label {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
  margin: 8px 0;
}
.lab-create-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.lab-footer-link {
  margin-top: 12px;
  font-size: 13px;
}
.lab-footer-link a {
  color: var(--hy-color-primary);
}
.curve-single {
  padding: 16px;
  font-size: 14px;
}
</style>