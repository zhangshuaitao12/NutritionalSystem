<template>
  <div>
    <el-card shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="患者"><el-input v-model="query.patientName" clearable /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="query.orderType" clearable placeholder="全部">
            <el-option v-for="d in typeOptions" :key="d.dictValue" :label="d.dictLabel" :value="d.dictValue" />
          </el-select>
        </el-form-item>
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
        <el-table-column prop="orderType" label="类型" width="100">
          <template slot-scope="scope">{{ labelOf(typeOptions, scope.row.orderType) }}</template>
        </el-table-column>
        <el-table-column prop="productName" label="商品" />
        <el-table-column prop="dosage" label="剂量" width="90" />
        <el-table-column prop="frequency" label="频率" width="90" />
        <el-table-column prop="status" label="状态" width="90">
          <template slot-scope="scope">{{ labelOf(statusOptions, scope.row.status) }}</template>
        </el-table-column>
        <el-table-column prop="orderDate" label="开立日期" width="120" />
        <el-table-column label="操作" width="140">
          <template slot-scope="scope">
            <el-button type="text" @click="openEdit(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click="remove(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination class="pager" layout="total, prev, pager, next" :total="total" :page-size="query.pageSize" :current-page.sync="query.pageNum" @current-change="loadData" />
    </el-card>

    <el-dialog :title="form.id ? '编辑营养医嘱' : '新建营养医嘱'" :visible.sync="visible" width="560px">
      <el-form ref="form" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="患者姓名" prop="patientName"><el-input v-model="form.patientName" /></el-form-item>
        <el-form-item label="患者编号"><el-input v-model="form.patientNo" /></el-form-item>
        <el-form-item label="医嘱类型">
          <el-select v-model="form.orderType" style="width:100%">
            <el-option v-for="d in typeOptions" :key="d.dictValue" :label="d.dictLabel" :value="d.dictValue" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品名称"><el-input v-model="form.productName" /></el-form-item>
        <el-form-item label="剂量"><el-input v-model="form.dosage" /></el-form-item>
        <el-form-item label="频率"><el-input v-model="form.frequency" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width:100%">
            <el-option v-for="d in statusOptions" :key="d.dictValue" :label="d.dictLabel" :value="d.dictValue" />
          </el-select>
        </el-form-item>
        <el-form-item label="开立日期"><el-date-picker v-model="form.orderDate" type="date" value-format="yyyy-MM-dd" style="width:100%" /></el-form-item>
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
import { orderApi, fetchDictByType } from '../../api'
import { downloadBlob } from '../../utils/download'

export default {
  name: 'Order',
  data() {
    return {
      loading: false, list: [], total: 0, visible: false, form: {},
      typeOptions: [], statusOptions: [],
      query: { pageNum: 1, pageSize: 10, patientName: '', orderType: '' },
      rules: { patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }] }
    }
  },
  created() {
    Promise.all([fetchDictByType('order_type'), fetchDictByType('order_status')]).then(([t, s]) => {
      this.typeOptions = t.data || []
      this.statusOptions = s.data || []
    })
    this.loadData()
  },
  methods: {
    labelOf(options, value) {
      const hit = options.find(i => i.dictValue === value)
      return hit ? hit.dictLabel : value
    },
    async loadData() {
      this.loading = true
      try {
        const res = await orderApi.list(this.query)
        this.list = res.data.records
        this.total = res.data.total
      } finally { this.loading = false }
    },
    openEdit(row) {
      this.form = row ? { ...row } : { orderType: 'ENTERAL', status: 'ACTIVE' }
      this.visible = true
    },
    save() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        if (this.form.id) await orderApi.update(this.form)
        else await orderApi.create(this.form)
        this.$message.success('保存成功')
        this.visible = false
        this.loadData()
      })
    },
    remove(row) {
      this.$confirm('确认删除？', '提示', { type: 'warning' }).then(async () => {
        await orderApi.remove(row.id)
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
    },
    async handleExport() {
      const res = await orderApi.export()
      downloadBlob(res.data, '营养医嘱.xlsx')
    },
    async handleImport(option) {
      const res = await orderApi.import(option.file)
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
