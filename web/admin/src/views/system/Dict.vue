<template>
  <div class="dict-page">
    <el-card shadow="never" class="left">
      <div slot="header" class="card-header">
        <span>字典类型</span>
        <el-button type="text" @click="openType()">新建</el-button>
      </div>
      <el-input v-model="typeQuery.dictName" placeholder="搜索字典名称" clearable @clear="loadTypes" style="margin-bottom:10px">
        <el-button slot="append" icon="el-icon-search" @click="loadTypes" />
      </el-input>
      <el-table :data="types" border highlight-current-row @current-change="onTypeSelect" v-loading="typeLoading" height="520">
        <el-table-column prop="dictName" label="名称" />
        <el-table-column prop="dictType" label="类型" />
        <el-table-column label="操作" width="110">
          <template slot-scope="scope">
            <el-button type="text" @click.stop="openType(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click.stop="removeType(scope.row)">删</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never" class="right">
      <div slot="header" class="card-header">
        <span>字典数据 {{ currentType ? (' - ' + currentType.dictName) : '' }}</span>
        <el-button type="text" :disabled="!currentType" @click="openData()">新建</el-button>
      </div>
      <el-table :data="datas" border stripe v-loading="dataLoading">
        <el-table-column prop="dictLabel" label="标签" />
        <el-table-column prop="dictValue" label="值" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template slot-scope="scope">{{ scope.row.status === 1 ? '启用' : '停用' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140">
          <template slot-scope="scope">
            <el-button type="text" @click="openData(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#f56c6c" @click="removeData(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="typeForm.id ? '编辑字典类型' : '新建字典类型'" :visible.sync="typeVisible" width="480px">
      <el-form ref="typeForm" :model="typeForm" :rules="typeRules" label-width="90px">
        <el-form-item label="名称" prop="dictName"><el-input v-model="typeForm.dictName" /></el-form-item>
        <el-form-item label="类型" prop="dictType"><el-input v-model="typeForm.dictType" :disabled="!!typeForm.id" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="typeForm.remark" /></el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="typeVisible=false">取消</el-button>
        <el-button type="primary" @click="saveType">保存</el-button>
      </div>
    </el-dialog>

    <el-dialog :title="dataForm.id ? '编辑字典数据' : '新建字典数据'" :visible.sync="dataVisible" width="480px">
      <el-form ref="dataForm" :model="dataForm" :rules="dataRules" label-width="90px">
        <el-form-item label="标签" prop="dictLabel"><el-input v-model="dataForm.dictLabel" /></el-form-item>
        <el-form-item label="值" prop="dictValue"><el-input v-model="dataForm.dictValue" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="dataForm.sort" :min="0" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="dataForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dataVisible=false">取消</el-button>
        <el-button type="primary" @click="saveData">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  fetchDictTypes, createDictType, updateDictType, deleteDictType,
  fetchDictData, createDictData, updateDictData, deleteDictData
} from '../../api'

export default {
  name: 'Dict',
  data() {
    return {
      typeLoading: false, dataLoading: false,
      types: [], datas: [], currentType: null,
      typeQuery: { pageNum: 1, pageSize: 100, dictName: '' },
      typeVisible: false, dataVisible: false, typeForm: {}, dataForm: {},
      typeRules: {
        dictName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
        dictType: [{ required: true, message: '请输入类型', trigger: 'blur' }]
      },
      dataRules: {
        dictLabel: [{ required: true, message: '请输入标签', trigger: 'blur' }],
        dictValue: [{ required: true, message: '请输入值', trigger: 'blur' }]
      }
    }
  },
  created() { this.loadTypes() },
  methods: {
    async loadTypes() {
      this.typeLoading = true
      try {
        const res = await fetchDictTypes(this.typeQuery)
        this.types = res.data.records || []
        if (this.types.length && !this.currentType) {
          this.onTypeSelect(this.types[0])
        }
      } finally { this.typeLoading = false }
    },
    async onTypeSelect(row) {
      if (!row) return
      this.currentType = row
      this.dataLoading = true
      try {
        const res = await fetchDictData({ pageNum: 1, pageSize: 200, dictType: row.dictType })
        this.datas = res.data.records || []
      } finally { this.dataLoading = false }
    },
    openType(row) {
      this.typeForm = row ? { ...row } : { status: 1 }
      this.typeVisible = true
    },
    saveType() {
      this.$refs.typeForm.validate(async valid => {
        if (!valid) return
        if (this.typeForm.id) await updateDictType(this.typeForm)
        else await createDictType(this.typeForm)
        this.$message.success('保存成功')
        this.typeVisible = false
        this.loadTypes()
      })
    },
    removeType(row) {
      this.$confirm('删除类型将同时删除字典数据，确认？', '提示', { type: 'warning' }).then(async () => {
        await deleteDictType(row.id)
        if (this.currentType && this.currentType.id === row.id) {
          this.currentType = null
          this.datas = []
        }
        this.$message.success('删除成功')
        this.loadTypes()
      }).catch(() => {})
    },
    openData(row) {
      this.dataForm = row ? { ...row } : { dictType: this.currentType.dictType, status: 1, sort: 0 }
      this.dataVisible = true
    },
    saveData() {
      this.$refs.dataForm.validate(async valid => {
        if (!valid) return
        if (this.dataForm.id) await updateDictData(this.dataForm)
        else await createDictData(this.dataForm)
        this.$message.success('保存成功')
        this.dataVisible = false
        this.onTypeSelect(this.currentType)
      })
    },
    removeData(row) {
      this.$confirm('确认删除该字典项？', '提示', { type: 'warning' }).then(async () => {
        await deleteDictData(row.id)
        this.$message.success('删除成功')
        this.onTypeSelect(this.currentType)
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.dict-page { display: flex; gap: 12px; }
.left { width: 42%; }
.right { flex: 1; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
