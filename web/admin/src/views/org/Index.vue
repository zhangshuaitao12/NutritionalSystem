<template>
  <div>
    <el-card shadow="never">
      <el-form :inline="true">
        <el-form-item label="机构名称"><el-input v-model="orgName" clearable /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button type="success" @click="openEdit()">新建</el-button>
          <el-button type="warning" @click="handleSync">同步</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="list" border row-key="id" default-expand-all :tree-props="{ children: 'children' }" v-loading="loading">
        <el-table-column prop="orgName" label="机构名称" />
        <el-table-column prop="orgCode" label="机构编码" width="140" />
        <el-table-column prop="orgType" label="类型" width="100" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="syncFlag" label="同步" width="80">
          <template slot-scope="scope">{{ scope.row.syncFlag === 1 ? '是' : '否' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="mini">{{ scope.row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-button type="text" @click="openEdit(null, scope.row)">新增子级</el-button>
            <el-button type="text" @click="openEdit(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click="remove(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="form.id ? '编辑机构' : '新建机构'" :visible.sync="visible" width="520px">
      <el-form ref="form" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级机构">
          <el-input :value="parentLabel" disabled />
        </el-form-item>
        <el-form-item label="机构名称" prop="orgName"><el-input v-model="form.orgName" /></el-form-item>
        <el-form-item label="机构编码"><el-input v-model="form.orgCode" /></el-form-item>
        <el-form-item label="类型"><el-input v-model="form.orgType" placeholder="DEPT" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="visible=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { fetchOrgTree, createOrg, updateOrg, deleteOrg, syncOrgs } from '../../api'

export default {
  name: 'Org',
  data() {
    return {
      loading: false, list: [], orgName: '', visible: false, form: {}, parentLabel: '顶级机构',
      rules: { orgName: [{ required: true, message: '请输入机构名称', trigger: 'blur' }] }
    }
  },
  created() { this.loadData() },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const res = await fetchOrgTree({ orgName: this.orgName })
        this.list = res.data || []
      } finally { this.loading = false }
    },
    openEdit(row, parent) {
      if (row) {
        this.form = { ...row }
        this.parentLabel = row.parentId ? `ID:${row.parentId}` : '顶级机构'
      } else {
        this.form = { parentId: parent ? parent.id : 0, orgType: 'DEPT', sort: 0, status: 1 }
        this.parentLabel = parent ? parent.orgName : '顶级机构'
      }
      this.visible = true
    },
    save() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        if (this.form.id) await updateOrg(this.form)
        else await createOrg(this.form)
        this.$message.success('保存成功')
        this.visible = false
        this.loadData()
      })
    },
    remove(row) {
      this.$confirm('确认删除该机构？', '提示', { type: 'warning' }).then(async () => {
        await deleteOrg(row.id)
        this.$message.success('删除成功')
        this.loadData()
      }).catch(() => {})
    },
    async handleSync() {
      const res = await syncOrgs()
      this.$message.success(`同步完成，同步记录数：${res.data}`)
      this.loadData()
    }
  }
}
</script>
