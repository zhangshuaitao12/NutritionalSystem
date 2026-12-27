<template>
  <div class="edu-pagoda-workspace">
    <div class="edu-pagoda-workspace__body">
      <div class="edu-pagoda-workspace__visual">
        <div v-if="!levels.length" class="edu-pagoda-tower edu-pagoda-tower--empty">暂无宝塔层级</div>
        <div v-else class="edu-pagoda-tower">
          <button
            v-for="(lv, i) in levels"
            :key="lv.key || i"
            type="button"
            class="edu-pagoda-tower__band"
            :class="{ 'is-active': activeLevel === i }"
            :style="bandStyle(i, lv)"
            @click="onBandClick(i)"
          >
            <span class="edu-pagoda-tower__label">{{ lv.label }}</span>
          </button>
        </div>
      </div>
      <div class="edu-pagoda-workspace__table">
        <div class="hy-table-wrap edu-pagoda-table-wrap">
          <table class="hy-table edu-pagoda-table">
            <thead>
              <tr>
                <th class="edu-pagoda-col-type">食物类型</th>
                <th class="edu-pagoda-col-suggest">建议用量</th>
                <th class="edu-pagoda-col-range">参考范围</th>
                <th class="edu-pagoda-col-exch">每食物交换份量</th>
                <th class="edu-pagoda-col-note">说明</th>
              </tr>
            </thead>
            <tbody v-if="flatRows.length">
              <tr
                v-for="row in flatRows"
                :key="row.key"
                :class="{ 'is-active': activeLevel === row.levelIndex }"
                @click="$emit('update:activeLevel', row.levelIndex)"
              >
                <td class="edu-pagoda-td-name">{{ row.item.name }}</td>
                <td class="is-num">
                  <template v-if="readonly">{{ row.item.suggest }} {{ row.item.unit || '克' }}</template>
                  <template v-else>
                    <el-input-number
                      v-model="row.item.suggest"
                      :min="0"
                      size="mini"
                      :controls="false"
                      style="width:72px"
                      @change="onSuggestChange"
                    />
                    <span class="edu-pagoda-range__sep">{{ row.item.unit || '克' }}</span>
                  </template>
                </td>
                <td>{{ row.item.rangeLabel || '-' }}</td>
                <td class="is-num">{{ row.item.exchange == null || row.item.exchange === '' ? '-' : row.item.exchange }}</td>
                <td class="edu-pagoda-td-note">
                  <overflow-tooltip
                    v-if="row.item.note"
                    :text="row.item.note"
                    always
                  />
                  <template v-else>-</template>
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr><td colspan="5" class="screen-empty">暂无食物类型</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import OverflowTooltip from '@/components/OverflowTooltip.vue'

export default {
  name: 'EduPagodaWorkspace',
  components: { OverflowTooltip },
  props: {
    levels: { type: Array, default: () => [] },
    activeLevel: { type: Number, default: 0 },
    readonly: { type: Boolean, default: false }
  },
  computed: {
    flatRows() {
      const rows = []
      ;(this.levels || []).forEach((lv, li) => {
        ;(lv.items || []).forEach((it, ii) => {
          rows.push({
            key: li + '-' + ii,
            levelIndex: li,
            item: it
          })
        })
      })
      return rows
    }
  },
  methods: {
    bandStyle(i, lv) {
      const n = Math.max((this.levels || []).length, 1)
      const width = 42 + Math.round((i / Math.max(n - 1, 1)) * 58)
      return {
        width: width + '%',
        background: lv.color || 'var(--hy-color-primary)'
      }
    },
    onBandClick(i) {
      this.$emit('update:activeLevel', i)
    },
    onSuggestChange() {
      this.$emit('change', this.levels)
    }
  }
}
</script>