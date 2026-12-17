<template>
  <div>
    <el-card shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="院区"><el-input v-model="query.campusName" clearable /></el-form-item>
        <el-form-item label="仓库"><el-input v-model="query.warehouseName" clearable /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button type="success" @click="openEdit()">新建</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="list" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="campusName" label="院区" />
        <el-table-column prop="warehouseName" label="仓库名称" />
        <el-table-column prop="address" label="地址" />
        <el-table-column prop="manager" label="负责人" width="100" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="status" label="状态" width="90">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="mini">{{ scope.row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template slot-scope="scope">
            <el-button type="text" @click="openEdit(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click="remove(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination class="pager" layout="total, prev, pager, next" :total="total" :page-size="query.pageSize" :current-page.sync="query.pageNum" @current-change="loadData" />
    </el-card>

    <el-dialog :title="form.id ? '编辑仓库' : '新建仓库'" :visible.sync="visible" width="520px">
      <el-form ref="form" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="院区" prop="campusName"><el-input v-model="form.campusName" /></el-form-item>
        <el-form-item label="仓库名称" prop="warehouseName"><el-input v-model="form.warehouseName" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="负责人"><el-input v-model="form.manager" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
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
import { fetchWarehouses, createWarehouse, updateWarehouse, deleteWarehouse } from '../../api'

export default {
  name: 'Warehouse',
  data() {
    return {
      loading: false, list: [], total: 0, visible: false, form: {},
      query: { pageNum: 1, pageSize: 10, campusName: '', warehouseName: '' },
      rules: {
        campusName: [{ required: true, message: '请输入院区', trigger: 'blur' }],
        warehouseName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }]
      }
    }
  },
  created() { this.loadData() },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const res = await fetchWarehouses(this.query)
        this.list = res.data.records
        this.total = res.data.total
      } finally { this.loading = false }
    },
    openEdit(row) {
      this.form = row ? { ...row } : { status: 1 }
      this.visible = true
    },
    save() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        if (this.form.id) await updateWarehouse(this.form)
        else await createWarehouse(this.form)
        this.$message.success('保存成功')
        this.visible = false
        this.loadData()
      })
    },
    remove(row) {
      this.$confirm('确认删除该仓库？', '提示', { type: 'warning' }).then(async () => {
        await deleteWarehouse(row.id)
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.pager { margin-top: 16px; text-align: right; }
</style>
