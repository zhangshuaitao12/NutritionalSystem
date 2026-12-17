<template>
  <div class="page">
    <section class="hy-panel list-panel">
      <div class="hy-panel__header">
        <h3 class="hy-panel__title">工作组管理</h3>
        <div class="panel-toolbar">
          <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" @click="openCreate">新建工作组</button>
        </div>
      </div>
      <div class="hy-panel__body" v-loading="loading">
        <el-table :data="list" size="small" border style="width:100%">
          <el-table-column prop="name" label="工作组名称" min-width="140" />
          <el-table-column label="负责科室/病区" min-width="220">
            <template slot-scope="{ row }">{{ formatScopes(row.scopes) }}</template>
          </el-table-column>
          <el-table-column label="组成员" min-width="180">
            <template slot-scope="{ row }">{{ formatMembers(row.members) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="80">
            <template slot-scope="{ row }">{{ row.enabled ? '启用' : '停用' }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
          <el-table-column label="操作" width="140" fixed="right">
            <template slot-scope="{ row }">
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="openEdit(row)">编辑</button>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="onDelete(row)">删除</button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>

    <el-dialog :title="form.id ? '编辑工作组' : '新建工作组'" :visible.sync="visible" width="720px" append-to-body>
      <el-form label-width="96px" size="small">
        <el-form-item label="名称" required>
          <el-input v-model="form.name" maxlength="64" placeholder="工作组名称" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" maxlength="200" placeholder="可选" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.enabled" />
        </el-form-item>
        <el-form-item label="负责范围">
          <div class="scope-list">
            <div v-for="(s, idx) in form.scopes" :key="'s' + idx" class="scope-row">
              <el-select v-model="s.deptName" placeholder="科室" style="width:140px">
                <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
              </el-select>
              <el-select v-model="s.wardName" clearable placeholder="病区(可空=整科)" style="width:160px">
                <el-option v-for="w in wards" :key="w" :label="w" :value="w" />
              </el-select>
              <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="form.scopes.splice(idx, 1)">删除</button>
            </div>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="form.scopes.push({ deptName: '', wardName: '' })">添加范围</button>
          </div>
        </el-form-item>
        <el-form-item label="组成员">
          <div class="member-list">
            <div v-for="(m, idx) in form.members" :key="'m' + idx" class="member-block">
              <div class="scope-row">
                <el-select v-model="m.userId" filterable placeholder="选择成员" style="width:200px">
                  <el-option
                    v-for="u in users"
                    :key="u.id"
                    :label="u.displayName + '（' + u.loginId + '）'"
                    :value="u.id"
                  />
                </el-select>
                <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="form.members.splice(idx, 1)">移除</button>
              </div>
              <div class="member-scopes">
                <span class="hint">成员专属范围（空=沿用组级全部范围）</span>
                <div v-for="(s, sidx) in m.scopes" :key="'ms' + idx + '-' + sidx" class="scope-row">
                  <el-select v-model="s.deptName" placeholder="科室" style="width:140px">
                    <el-option v-for="d in depts" :key="d" :label="d" :value="d" />
                  </el-select>
                  <el-select v-model="s.wardName" clearable placeholder="病区" style="width:160px">
                    <el-option v-for="w in wards" :key="w" :label="w" :value="w" />
                  </el-select>
                  <button type="button" class="hy-btn hy-btn--link hy-btn--sm" @click="m.scopes.splice(sidx, 1)">删除</button>
                </div>
                <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="m.scopes.push({ deptName: '', wardName: '' })">添加成员范围</button>
              </div>
            </div>
            <button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" @click="addMember">添加成员</button>
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <button type="button" class="hy-btn hy-btn--ghost" @click="visible = false">取消</button>
        <button type="button" class="hy-btn hy-btn--primary" :disabled="saving" @click="save">保存</button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  listWorkgroupsApi,
  listWorkgroupUsersApi,
  createWorkgroupApi,
  updateWorkgroupApi,
  deleteWorkgroupApi
} from '@/api'

function emptyForm() {
  return {
    id: '',
    name: '',
    remark: '',
    enabled: true,
    scopes: [{ deptName: '', wardName: '' }],
    members: []
  }
}

export default {
  name: 'WorkgroupMgmt',
  data() {
    return {
      loading: false,
      saving: false,
      visible: false,
      list: [],
      users: [],
      form: emptyForm(),
      depts: ['内分泌科', '普外科', 'ICU', '产科', '肿瘤科', '肾内科', '老年科'],
      wards: ['内分泌一区', '外科一区', '外科二区', '重症监护', '产科一区', '肿瘤三区', '内科一区', '老年病区']
    }
  },
  created() {
    this.load()
    this.loadUsers()
  },
  methods: {
    formatScopes(scopes) {
      if (!scopes || !scopes.length) return '-'
      return scopes.map((s) => (s.wardName ? s.deptName + '/' + s.wardName : s.deptName)).join('、')
    },
    formatMembers(members) {
      if (!members || !members.length) return '-'
      return members.map((m) => m.displayName || m.loginId || m.userId).join('、')
    },
    async load() {
      this.loading = true
      try {
        const res = await listWorkgroupsApi()
        this.list = res.data || []
      } finally {
        this.loading = false
      }
    },
    async loadUsers() {
      const res = await listWorkgroupUsersApi()
      this.users = res.data || []
    },
    openCreate() {
      this.form = emptyForm()
      this.visible = true
    },
    openEdit(row) {
      this.form = {
        id: row.id,
        name: row.name,
        remark: row.remark || '',
        enabled: !!row.enabled,
        scopes: (row.scopes && row.scopes.length)
          ? row.scopes.map((s) => ({ deptName: s.deptName || '', wardName: s.wardName || '' }))
          : [{ deptName: '', wardName: '' }],
        members: (row.members || []).map((m) => ({
          userId: m.userId,
          scopes: (m.scopes || []).map((s) => ({ deptName: s.deptName || '', wardName: s.wardName || '' }))
        }))
      }
      this.visible = true
    },
    addMember() {
      this.form.members.push({ userId: '', scopes: [] })
    },
    async save() {
      if (!this.form.name || !this.form.name.trim()) {
        this.$message.warning('请填写工作组名称')
        return
      }
      const payload = {
        name: this.form.name.trim(),
        remark: this.form.remark,
        enabled: this.form.enabled,
        scopes: (this.form.scopes || []).filter((s) => s.deptName),
        members: (this.form.members || [])
          .filter((m) => m.userId)
          .map((m) => ({
            userId: m.userId,
            scopes: (m.scopes || []).filter((s) => s.deptName)
          }))
      }
      this.saving = true
      try {
        if (this.form.id) await updateWorkgroupApi(this.form.id, payload)
        else await createWorkgroupApi(payload)
        this.$message.success('已保存')
        this.visible = false
        this.load()
      } finally {
        this.saving = false
      }
    },
    onDelete(row) {
      this.$confirm('确认删除工作组「' + row.name + '」？', '提示', { type: 'warning' })
        .then(async () => {
          await deleteWorkgroupApi(row.id)
          this.$message.success('已删除')
          this.load()
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.list-panel { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.panel-toolbar { display: flex; gap: 8px; }
.scope-list, .member-list { width: 100%; display: flex; flex-direction: column; gap: 8px; }
.scope-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.member-block {
  border: 1px solid var(--hy-color-border-light);
  border-radius: 6px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.member-scopes { display: flex; flex-direction: column; gap: 6px; padding-left: 4px; }
.hint { font-size: 12px; color: var(--hy-color-text-secondary); }
</style>
