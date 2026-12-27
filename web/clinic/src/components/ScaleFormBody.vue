<template>
  <div class="screen-form-main">
    <div v-for="section in definition.sections" :key="section.id" class="screen-section">
      <div class="screen-section__title">{{ section.title }}</div>
      <div v-for="item in section.items" :key="item.id" class="screen-item">
        <div class="screen-item__label">{{ item.label }}<i v-if="item.required !== false">*</i></div>
        <template v-if="item.type === 'checkbox'">
          <div v-if="item.optionGroups" class="screen-checkbox-groups">
            <div v-for="(group, gi) in item.optionGroups" :key="gi" class="screen-checkbox-group">
              <div v-if="group.title" class="screen-checkbox-group__title">{{ group.title }}</div>
              <div class="screen-item__options screen-item__options--checkbox">
                <label
                  v-for="opt in group.options"
                  :key="opt.value"
                  class="nrs-option nrs-option--check"
                  :class="{ 'is-checked': isChecked(item.id, opt.value) }"
                  @click.prevent="toggleCheckbox(item.id, opt.value)"
                >
                  <input type="checkbox" tabindex="-1" :checked="isChecked(item.id, opt.value)" />
                  <span class="nrs-option__radio" aria-hidden="true" />
                  <span class="nrs-option__text">{{ opt.label }}</span>
                </label>
              </div>
            </div>
          </div>
          <div v-else class="screen-item__options screen-item__options--checkbox">
            <label
              v-for="opt in item.options"
              :key="opt.value"
              class="nrs-option nrs-option--check"
              :class="{ 'is-checked': isChecked(item.id, opt.value) }"
              @click.prevent="toggleCheckbox(item.id, opt.value)"
            >
              <input type="checkbox" tabindex="-1" :checked="isChecked(item.id, opt.value)" />
              <span class="nrs-option__radio" aria-hidden="true" />
              <span class="nrs-option__text">{{ opt.label }}</span>
            </label>
          </div>
        </template>
        <div v-else class="screen-item__options">
          <label
            v-for="opt in item.options"
            :key="opt.value"
            class="nrs-option"
            :class="{ 'is-checked': answers[item.id] === opt.value }"
            @click.prevent="setAnswer(item.id, opt.value)"
          >
            <input
              type="radio"
              tabindex="-1"
              :name="inputPrefix + item.id"
              :value="opt.value"
              :checked="answers[item.id] === opt.value"
              @change="setAnswer(item.id, opt.value)"
            />
            <span class="nrs-option__radio" aria-hidden="true" />
            <span class="nrs-option__text">{{ opt.label }}</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { parseMultiValue } from '@/utils/scaleScoring'

export default {
  name: 'ScaleFormBody',
  props: {
    definition: { type: Object, required: true },
    answers: { type: Object, required: true },
    inputPrefix: { type: String, default: 'scr-' }
  },
  methods: {
    setAnswer(id, value) {
      this.$emit('update-answer', { id, value })
    },
    isChecked(itemId, value) {
      return parseMultiValue(this.answers[itemId]).includes(String(value))
    },
    toggleCheckbox(itemId, value) {
      const v = String(value)
      const arr = parseMultiValue(this.answers[itemId])
      const idx = arr.indexOf(v)
      if (idx >= 0) arr.splice(idx, 1)
      else arr.push(v)
      this.$emit('update-answer', { id: itemId, value: arr })
    }
  }
}
</script>