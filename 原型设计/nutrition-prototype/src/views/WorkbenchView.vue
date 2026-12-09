<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  HyButton,
  HyInput,
  HySelect,
  HyTag,
  HyTable,
  HyPanel,
  HyPagination,
  HyIcon,
} from '../components/ui'

const router = useRouter()
const scope = ref('in')
const owner = ref('self')
const keyword = ref('')
const page = ref(1)

const todos = [
  { key: 'consult', label: '待会诊', count: 1, path: '/tasks/consult' },
  { key: 'rounds', label: '待查房', count: 12, path: '/tasks/rounds' },
  { key: 'rescreen', label: '待复筛', count: 5, path: '/tasks/rescreen' },
  { key: 'reassess', label: '待复评', count: 3, path: '/tasks/rescreen' },
  { key: 'fee', label: '收退费', count: 8, path: '/billing/records' },
  { key: 'prep', label: '待配制', count: 6, path: '/prepare/list' },
  { key: 'delivery', label: '待配送', count: 4, path: '/delivery/list' },
  { key: 'visit', label: '待回访', count: 2, path: '/disease/list' },
  { key: 'follow', label: '待复诊', count: 1, path: '/disease/list' },
]

const deptDynamics = [
  { dept: '营养科', inCount: 18, outCount: 3 },
  { dept: '内分泌科', inCount: 26, outCount: 5 },
  { dept: 'ICU', inCount: 11, outCount: 1 },
]

const ownerOptions = [
  { label: '本人管理', value: 'self' },
  { label: '科室管理', value: 'dept' },
  { label: '全院管理', value: 'all' },
]

const columns = [
  { key: 'star', title: '关注', width: '60px', align: 'center' },
  { key: 'hospNo', title: '住院号', width: '120px' },
  { key: 'patient', title: '患者', width: '120px' },
  { key: 'tags', title: '标签', width: '140px' },
  { key: 'dept', title: '科室' },
  { key: 'bed', title: '床号', width: '70px' },
  { key: 'screen', title: '营养筛查', width: '120px' },
  { key: 'assess', title: '评估', width: '90px' },
  { key: 'treat', title: '治疗动态', width: '120px' },
  { key: 'action', title: '操作', width: '200px', align: 'left' },
]

const tableData = [
  {
    id: 1,
    starred: true,
    hospNo: 'ZY202611001',
    name: '张三',
    sex: '男',
    age: 68,
    tags: ['糖尿病', '高风险'],
    dept: '内分泌科',
    bed: '12床',
    screen: 'NRS2002 · 4分',
    risk: 'high',
    assess: '待评估',
    treat: '肠内长嘱生效',
  },
  {
    id: 2,
    starred: false,
    hospNo: 'ZY202611018',
    name: '李四',
    sex: '女',
    age: 54,
    tags: ['术后'],
    dept: '普外科',
    bed: '03床',
    screen: 'NRS2002 · 2分',
    risk: 'mid',
    assess: 'PG-SGA已评',
    treat: '膳食医嘱',
  },
  {
    id: 3,
    starred: true,
    hospNo: 'ZY202611026',
    name: '王五',
    sex: '男',
    age: 72,
    tags: ['ICU'],
    dept: 'ICU',
    bed: 'A2',
    screen: 'Nutric · 高风险',
    risk: 'high',
    assess: '已评估',
    treat: '肠外+肠内',
  },
  {
    id: 4,
    starred: false,
    hospNo: 'ZY202611033',
    name: '赵六',
    sex: '女',
    age: 31,
    tags: ['孕产妇'],
    dept: '产科',
    bed: '08床',
    screen: 'MNA-SF · 正常',
    risk: 'low',
    assess: '—',
    treat: '宣教已开',
  },
]
</script>

<template>
  <div class="wb">
    <div class="wb-top">
      <HyPanel title="待办事项" class="todo-panel">
        <div class="todo-grid">
          <button
            v-for="item in todos"
            :key="item.key"
            type="button"
            class="todo-card"
            @click="router.push(item.path)"
          >
            <div class="todo-count">{{ item.count }}</div>
            <div class="todo-label">{{ item.label }}</div>
          </button>
        </div>
      </HyPanel>

      <HyPanel title="科室动态" class="dyn-panel">
        <table class="dyn-table">
          <thead>
            <tr>
              <th>科室</th>
              <th>入院</th>
              <th>出院</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in deptDynamics" :key="row.dept">
              <td>{{ row.dept }}</td>
              <td>{{ row.inCount }}</td>
              <td>{{ row.outCount }}</td>
            </tr>
          </tbody>
        </table>
      </HyPanel>
    </div>

    <HyPanel title="我管理的患者" :padded="false">
      <template #extra>
        <div class="scope-switch">
          <button
            type="button"
            :class="{ active: scope === 'in' }"
            @click="scope = 'in'"
          >
            住院
          </button>
          <button
            type="button"
            :class="{ active: scope === 'out' }"
            @click="scope = 'out'"
          >
            门诊
          </button>
          <button
            type="button"
            :class="{ active: scope === 'his' }"
            @click="scope = 'his'"
          >
            历史
          </button>
        </div>
      </template>

      <div class="filters">
        <HySelect
          v-model="owner"
          :options="ownerOptions"
          placeholder="查询管理范围"
          style="width: 150px"
        />
        <HyInput v-model="keyword" placeholder="患者姓名 / 住院号" clearable style="width: 220px" />
        <HyButton type="primary">查询</HyButton>
        <HyButton type="ghost">重置</HyButton>
      </div>

      <HyTable :columns="columns" :data="tableData">
        <template #star="{ row }">
          <HyIcon
            name="star"
            :size="16"
            :color="row.starred ? 'var(--hy-color-warning)' : '#d0d5d2'"
          />
        </template>
        <template #patient="{ row }">
          <div class="pat">
            <strong>{{ row.name }}</strong>
            <span>{{ row.sex }} · {{ row.age }}岁</span>
          </div>
        </template>
        <template #tags="{ row }">
          <div class="hy-row" style="gap: 4px">
            <HyTag v-for="t in row.tags" :key="t" type="primary">{{ t }}</HyTag>
          </div>
        </template>
        <template #screen="{ row }">
          <HyTag v-if="row.risk === 'high'" type="risk-high">{{ row.screen }}</HyTag>
          <HyTag v-else-if="row.risk === 'mid'" type="risk-mid">{{ row.screen }}</HyTag>
          <HyTag v-else type="risk-low">{{ row.screen }}</HyTag>
        </template>
        <template #action>
          <HyButton type="link" size="sm">备注</HyButton>
          <HyButton type="link" size="sm">营养干预</HyButton>
          <HyButton type="link" size="sm">移出管理</HyButton>
        </template>
      </HyTable>

      <div style="padding: 0 16px 12px">
        <HyPagination v-model="page" :total="128" :page-size="10" />
      </div>
    </HyPanel>
  </div>
</template>

<style scoped>
.wb-top {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 8px;
  margin-bottom: 8px;
}

.todo-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
}

.todo-card {
  border: 1px solid var(--hy-color-border-light);
  background: linear-gradient(180deg, #fff 0%, var(--hy-color-primary-soft) 140%);
  border-radius: 6px;
  padding: 8px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.todo-card:hover {
  border-color: var(--hy-color-primary-border);
}

.todo-count {
  font-size: 18px;
  font-weight: 700;
  color: var(--hy-color-primary);
  line-height: 1.1;
}

.todo-label {
  margin-top: 2px;
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}

.dyn-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.dyn-table th,
.dyn-table td {
  padding: 5px 4px;
  border-bottom: 1px solid var(--hy-color-border-light);
  text-align: left;
}

.dyn-table th {
  color: var(--hy-color-text-secondary);
  font-weight: 600;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
}

.filters > * {
  flex: none;
}

.scope-switch {
  display: inline-flex;
  border: 1px solid var(--hy-color-border);
  border-radius: 8px;
  overflow: hidden;
}

.scope-switch button {
  border: 0;
  background: #fff;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--hy-color-text-secondary);
}

.scope-switch button.active {
  background: var(--hy-color-primary);
  color: #fff;
}

.pat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pat span {
  font-size: 12px;
  color: var(--hy-color-text-secondary);
}

@media (max-width: 1100px) {
  .wb-top {
    grid-template-columns: 1fr;
  }

  .todo-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
