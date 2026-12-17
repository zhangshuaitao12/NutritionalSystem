<template>
  <div>
    <el-card shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="患者"><el-input v-model="query.patientName" clearable /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button type="success" @click="openEdit()">新建</el-button>
          <el-upload class="inline-upload" action="" :show-file-list="false" :http-request="handleImport" accept=".xlsx,.xls">
            <el-button type="warning">导入</el-button>
          </el-upload>
          <el-button @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="list" border stripe v-loading="loading">
        <el-table-column prop="patientName" label="患者" width="100" />
        <el-table-column prop="patientNo" label="患者编号" width="120" />
        <el-table-column prop="diagnosisCode" label="诊断编码" width="110" />
        <el-table-column prop="diagnosisName" label="诊断名称" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="diagnosisDate" label="诊断日期" width="120" />
        <el-table-column label="操作" width="140">
          <template slot-scope="scope">
            <el-button type="text" @click="openEdit(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click="remove(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination class="pager" layout="total, prev, pager, next" :total="total" :page-size="query.pageSize" :current-page.sync="query.pageNum" @current-change="loadData" />
    </el-card>

    <el-dialog :title="form.id ? '编辑营养诊断' : '新建营养诊断'" :visible.sync="visible" width="560px">
      <el-form ref="form" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="患者姓名" prop="patientName"><el-input v-model="form.patientName" /></el-form-item>
        <el-form-item label="患者编号"><el-input v-model="form.patientNo" /></el-form-item>
        <el-form-item label="诊断编码"><el-input v-model="form.diagnosisCode" /></el-form-item>
        <el-form-item label="诊断名称"><el-input v-model="form.diagnosisName" /></el-form-item>
        <el-form-item label="诊断描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="诊断日期"><el-date-picker v-model="form.diagnosisDate" type="date" value-format="yyyy-MM-dd" style="width:100%" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" /></el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="visible=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { diagnosisApi } from '../../api'
import { downloadBlob } from '../../utils/download'

export default {
  name: 'Diagnosis',
  data() {
    return {
      loading: false, list: [], total: 0, visible: false, form: {},
      query: { pageNum: 1, pageSize: 10, patientName: '' },
      rules: { patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }] }
    }
  },
  created() { this.loadData() },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const res = await diagnosisApi.list(this.query)
        this.list = res.data.records
        this.total = res.data.total
      } finally { this.loading = false }
    },
    openEdit(row) { this.form = row ? { ...row } : {}; this.visible = true },
    save() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        if (this.form.id) await diagnosisApi.update(this.form)
        else await diagnosisApi.create(this.form)
        this.$message.success('保存成功')
        this.visible = false
        this.loadData()
      })
    },
    remove(row) {
      this.$confirm('确认删除？', '提示', { type: 'warning' }).then(async () => {
        await diagnosisApi.remove(row.id)
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
    },
    async handleExport() {
      const res = await diagnosisApi.export()
      downloadBlob(res.data, '营养诊断.xlsx')
    },
    async handleImport(option) {
      const res = await diagnosisApi.import(option.file)
      this.$message.success(`导入成功 ${res.data} 条`)
      this.loadData()
    }
  }
}
</script>

<style scoped>
.pager { margin-top: 16px; text-align: right; }
.inline-upload { display: inline-block; margin: 0 8px; }
</style>
