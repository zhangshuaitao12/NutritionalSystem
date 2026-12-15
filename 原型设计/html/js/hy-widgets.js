/**
 * 公共可搜索下拉 / 主题色日历 / 标签录入 / 下拉多选（纯 HTML，file:// 可用）
 * 用法：
 *   <div id="f-dept" data-hy-select data-placeholder="查询科室"
 *        data-options='[{"label":"内分泌科","value":"内分泌科"}]' style="width:140px"></div>
 *   <div id="f-date" data-hy-date data-placeholder="入院起" style="width:140px"></div>
 *   <div id="f-tags" data-hy-tags data-placeholder="回车添加" data-value='["海鲜"]'></div>
 *   <div id="f-multi" data-hy-multiselect data-placeholder="请选择"
 *        data-options='[{"label":"海鲜","value":"海鲜"}]' data-value='["海鲜"]'></div>
 *   HyWidgets.autoMount()
 *   HyWidgets.getValue('f-dept') / HyWidgets.setValue('f-dept', '')
 */
;(function (global) {
  var openPanel = null

  function icon(name, size) {
    return global.hyIcon ? global.hyIcon(name, size) : ''
  }

  function parseOptions(el) {
    var raw = el.getAttribute('data-options') || '[]'
    try {
      return JSON.parse(raw)
    } catch (e) {
      return []
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function parseValueList(raw) {
    if (Array.isArray(raw)) {
      return raw
        .map(function (v) {
          return String(v == null ? '' : v).trim()
        })
        .filter(Boolean)
    }
    var s = String(raw == null ? '' : raw).trim()
    if (!s) return []
    try {
      var parsed = JSON.parse(s)
      if (Array.isArray(parsed)) {
        return parsed
          .map(function (v) {
            return String(v == null ? '' : v).trim()
          })
          .filter(Boolean)
      }
    } catch (e) {}
    return s
      .split(/[,，]/)
      .map(function (v) {
        return v.trim()
      })
      .filter(Boolean)
  }

  function normalizeValueList(v) {
    return parseValueList(v)
  }

  function renderTokenTag(text, idx) {
    return (
      '<span class="hy-tag hy-tag--token">' +
      escapeHtml(text) +
      '<button type="button" class="hy-tag__remove" data-hy-token-remove="' +
      idx +
      '" aria-label="移除">×</button></span>'
    )
  }

  function closeOpen() {
    if (openPanel && openPanel.close) openPanel.close()
    openPanel = null
  }

  document.addEventListener('mousedown', function (e) {
    if (!openPanel) return
    if (openPanel.root && openPanel.root.contains(e.target)) return
    if (openPanel.panel && openPanel.panel.contains(e.target)) return
    closeOpen()
  })

  window.addEventListener('scroll', function () {
    if (openPanel && openPanel.reposition) openPanel.reposition()
  }, true)
  window.addEventListener('resize', function () {
    if (openPanel && openPanel.reposition) openPanel.reposition()
  })

  /** 手动录入标签：回车添加，退格删末项，点 × 移除 */
  function mountTags(el) {
    if (el._hyMounted) return
    el._hyMounted = true
    el.classList.add('hy-tags')

    var placeholder = el.getAttribute('data-placeholder') || '回车添加'
    var values = normalizeValueList(el.getAttribute('data-value') || '[]')

    function isDisabled() {
      return (
        el.getAttribute('data-disabled') === 'true' ||
        el.getAttribute('aria-disabled') === 'true' ||
        el.classList.contains('is-disabled')
      )
    }

    function syncAttr() {
      el.setAttribute('data-value', JSON.stringify(values))
      el.classList.toggle('has-value', values.length > 0)
      el.classList.toggle('is-disabled', isDisabled())
    }

    function render() {
      var tags = values
        .map(function (t, i) {
          return renderTokenTag(t, i)
        })
        .join('')
      el.innerHTML =
        '<div class="hy-tags__list">' +
        tags +
        '</div>' +
        '<input class="hy-tags__input" type="text" autocomplete="off" placeholder="' +
        escapeHtml(placeholder) +
        '" />'
      var input = el.querySelector('.hy-tags__input')
      input.readOnly = isDisabled()
      input.disabled = isDisabled()
      syncAttr()
      return input
    }

    function emitChange() {
      el.dispatchEvent(new Event('change', { bubbles: true }))
    }

    function addValue(raw) {
      var v = String(raw || '').trim()
      if (!v || isDisabled()) return false
      if (values.indexOf(v) >= 0) return false
      values.push(v)
      render()
      emitChange()
      return true
    }

    function removeAt(idx) {
      if (isDisabled()) return
      if (idx < 0 || idx >= values.length) return
      values.splice(idx, 1)
      render()
      emitChange()
    }

    var input = render()

    el.addEventListener('click', function (e) {
      if (isDisabled()) return
      var rm = e.target.closest('[data-hy-token-remove]')
      if (rm) {
        e.preventDefault()
        e.stopPropagation()
        removeAt(Number(rm.getAttribute('data-hy-token-remove')))
        return
      }
      var inp = el.querySelector('.hy-tags__input')
      if (inp) inp.focus()
    })

    el.addEventListener('keydown', function (e) {
      var inp = e.target.closest('.hy-tags__input')
      if (!inp || isDisabled()) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (addValue(inp.value)) {
          var next = el.querySelector('.hy-tags__input')
          if (next) next.focus()
        } else {
          inp.value = ''
        }
        return
      }
      if (e.key === 'Backspace' && !inp.value && values.length) {
        e.preventDefault()
        removeAt(values.length - 1)
        var again = el.querySelector('.hy-tags__input')
        if (again) again.focus()
      }
    })

    el._hyGet = function () {
      return values.slice()
    }
    el._hySet = function (v) {
      values = normalizeValueList(v)
      render()
    }
  }

  /** 下拉多选：框内标签 + 面板勾选切换 */
  function mountMultiSelect(el) {
    if (el._hyMounted) return
    el._hyMounted = true
    el.classList.add('hy-multiselect')

    var placeholder = el.getAttribute('data-placeholder') || '请选择'
    var options = parseOptions(el).filter(function (o) {
      return o && o.value !== '' && o.value != null
    })
    var values = normalizeValueList(el.getAttribute('data-value') || '[]')
    var panel = null

    function isDisabled() {
      return (
        el.getAttribute('data-disabled') === 'true' ||
        el.getAttribute('aria-disabled') === 'true' ||
        el.classList.contains('is-disabled')
      )
    }

    function labelOf(v) {
      for (var i = 0; i < options.length; i++) {
        if (String(options[i].value) === String(v)) return options[i].label
      }
      return v
    }

    function syncAttr() {
      el.setAttribute('data-value', JSON.stringify(values))
      el.classList.toggle('has-value', values.length > 0)
      el.classList.toggle('is-disabled', isDisabled())
      el.classList.toggle('is-open', !!panel)
    }

    function render() {
      var tags = values
        .map(function (v, i) {
          return renderTokenTag(labelOf(v), i)
        })
        .join('')
      el.innerHTML =
        '<div class="hy-multiselect__body">' +
        '<div class="hy-multiselect__list">' +
        tags +
        '</div>' +
        (values.length
          ? ''
          : '<span class="hy-multiselect__placeholder">' + escapeHtml(placeholder) + '</span>') +
        '</div>' +
        '<span class="hy-multiselect__arrow">' +
        icon('chevronDown', 14) +
        '</span>'
      syncAttr()
    }

    function emitChange() {
      el.dispatchEvent(new Event('change', { bubbles: true }))
    }

    function reposition() {
      if (!panel) return
      var rect = el.getBoundingClientRect()
      var width = Math.max(rect.width, 160)
      var left = rect.left
      if (left + width > window.innerWidth - 8) {
        left = Math.max(8, window.innerWidth - width - 8)
      }
      panel.style.left = left + 'px'
      panel.style.width = width + 'px'
      panel.style.top = rect.bottom + 6 + 'px'
      panel.style.maxHeight = ''
      var gap = 8
      var spaceBelow = window.innerHeight - rect.bottom - gap
      var spaceAbove = rect.top - gap
      var panelH = panel.offsetHeight || 0
      if (panelH > spaceBelow && spaceAbove > spaceBelow) {
        var maxH = Math.max(120, spaceAbove - 6)
        panel.style.maxHeight = maxH + 'px'
        panelH = Math.min(panelH, maxH)
        panel.style.top = Math.max(gap, rect.top - panelH - 6) + 'px'
      } else if (panelH > spaceBelow) {
        panel.style.maxHeight = Math.max(120, spaceBelow) + 'px'
      }
    }

    function renderPanel() {
      if (!panel) return
      panel.innerHTML =
        options
          .map(function (opt) {
            var active = values.indexOf(String(opt.value)) >= 0
            return (
              '<button type="button" class="hy-select-option' +
              (active ? ' is-active' : '') +
              '" data-v="' +
              String(opt.value).replace(/"/g, '&quot;') +
              '">' +
              escapeHtml(opt.label) +
              '</button>'
            )
          })
          .join('') || '<div class="hy-select-empty">暂无选项</div>'
      reposition()
    }

    function close() {
      el.classList.remove('is-open')
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel)
      panel = null
      if (openPanel && openPanel.root === el) openPanel = null
      syncAttr()
    }

    function open() {
      if (isDisabled()) return
      closeOpen()
      el.classList.add('is-open')
      panel = document.createElement('div')
      panel.className = 'hy-select-panel'
      document.body.appendChild(panel)
      renderPanel()
      openPanel = {
        root: el,
        panel: panel,
        close: close,
        reposition: reposition,
      }
      panel.addEventListener('mousedown', function (e) {
        e.preventDefault()
      })
      panel.addEventListener('click', function (e) {
        var btn = e.target.closest('.hy-select-option')
        if (!btn) return
        var v = String(btn.getAttribute('data-v') || '')
        var idx = values.indexOf(v)
        if (idx >= 0) values.splice(idx, 1)
        else values.push(v)
        render()
        renderPanel()
        emitChange()
      })
    }

    render()

    el.addEventListener('click', function (e) {
      if (isDisabled()) return
      var rm = e.target.closest('[data-hy-token-remove]')
      if (rm) {
        e.preventDefault()
        e.stopPropagation()
        var idx = Number(rm.getAttribute('data-hy-token-remove'))
        if (idx >= 0 && idx < values.length) {
          values.splice(idx, 1)
          render()
          if (panel) renderPanel()
          emitChange()
        }
        return
      }
      if (panel) close()
      else open()
    })

    el._hyGet = function () {
      return values.slice()
    }
    el._hySet = function (v) {
      values = normalizeValueList(v)
      render()
      if (panel) renderPanel()
    }
  }

  function mountSelect(el) {
    if (el._hyMounted) return
    el._hyMounted = true
    el.classList.add('hy-select')

    var placeholder = el.getAttribute('data-placeholder') || '请选择'
    var options = parseOptions(el)
    var clearable = el.getAttribute('data-clearable') !== 'false'
    var filterable = el.getAttribute('data-filterable') !== 'false'
    var value = el.getAttribute('data-value') || ''
    var keyword = ''
    var searching = false
    var panel = null

    function isDisabled() {
      return (
        el.getAttribute('data-disabled') === 'true' ||
        el.getAttribute('aria-disabled') === 'true' ||
        el.classList.contains('is-disabled')
      )
    }

    el.innerHTML =
      '<input class="hy-select__input" type="text" autocomplete="off" />' +
      '<button type="button" class="hy-select__clear" hidden aria-label="清空">' +
      icon('close', 12) +
      '</button>' +
      '<span class="hy-select__arrow">' +
      icon('chevronDown', 14) +
      '</span>'

    var input = el.querySelector('.hy-select__input')
    var clearBtn = el.querySelector('.hy-select__clear')

    function selected() {
      for (var i = 0; i < options.length; i++) {
        if (String(options[i].value) === String(value) && value !== '') return options[i]
      }
      return null
    }

    function syncDisplay() {
      var sel = selected()
      if (el.classList.contains('is-open') && filterable && searching) {
        input.value = keyword
      } else {
        input.value = sel ? sel.label : ''
      }
      input.placeholder = placeholder
      input.readOnly = isDisabled()
      clearBtn.hidden = !(clearable && value !== '' && value != null && !isDisabled())
      el.classList.toggle('has-value', value !== '' && value != null)
      el.classList.toggle('is-disabled', isDisabled())
    }

    function filtered() {
      var list = options.filter(function (o) {
        return o.value !== '' && o.value != null
      })
      var kw = (keyword || '').trim().toLowerCase()
      if (!filterable || !searching || !kw) return list
      return list.filter(function (o) {
        return (
          String(o.label).toLowerCase().indexOf(kw) >= 0 ||
          String(o.value).toLowerCase().indexOf(kw) >= 0
        )
      })
    }

    function reposition() {
      if (!panel) return
      var rect = el.getBoundingClientRect()
      var width = Math.max(rect.width, 160)
      var left = rect.left
      if (left + width > window.innerWidth - 8) {
        left = Math.max(8, window.innerWidth - width - 8)
      }
      panel.style.left = left + 'px'
      panel.style.width = width + 'px'
      /* 先按下方展开测量，空间不足则翻到上方，避免底部汇总栏被裁切 */
      panel.style.top = rect.bottom + 6 + 'px'
      panel.style.maxHeight = ''
      var gap = 8
      var spaceBelow = window.innerHeight - rect.bottom - gap
      var spaceAbove = rect.top - gap
      var panelH = panel.offsetHeight || 0
      if (panelH > spaceBelow && spaceAbove > spaceBelow) {
        var maxH = Math.max(120, spaceAbove - 6)
        panel.style.maxHeight = maxH + 'px'
        panelH = Math.min(panelH, maxH)
        panel.style.top = Math.max(gap, rect.top - panelH - 6) + 'px'
      } else if (panelH > spaceBelow) {
        panel.style.maxHeight = Math.max(120, spaceBelow) + 'px'
      }
    }

    function renderPanel() {
      if (!panel) return
      var list = filtered()
      var html = list
        .map(function (opt) {
          var active = String(opt.value) === String(value)
          return (
            '<button type="button" class="hy-select-option' +
            (active ? ' is-active' : '') +
            '" data-v="' +
            String(opt.value).replace(/"/g, '&quot;') +
            '">' +
            opt.label +
            '</button>'
          )
        })
        .join('')
      panel.innerHTML = html || '<div class="hy-select-empty">无匹配选项</div>'
      reposition()
    }

    function open() {
      if (isDisabled()) return
      closeOpen()
      el.classList.add('is-open')
      searching = false
      keyword = selected() ? selected().label : ''
      panel = document.createElement('div')
      panel.className = 'hy-select-panel'
      document.body.appendChild(panel)
      renderPanel()
      syncDisplay()
      input.focus()
      input.select()
      openPanel = {
        root: el,
        panel: panel,
        close: close,
        reposition: reposition,
      }
      panel.addEventListener('mousedown', function (e) {
        e.preventDefault()
      })
      panel.addEventListener('click', function (e) {
        var btn = e.target.closest('.hy-select-option')
        if (!btn) return
        value = btn.getAttribute('data-v')
        el.setAttribute('data-value', value)
        close()
        el.dispatchEvent(new Event('change', { bubbles: true }))
      })
    }

    function close() {
      el.classList.remove('is-open')
      searching = false
      keyword = ''
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel)
      panel = null
      if (openPanel && openPanel.root === el) openPanel = null
      syncDisplay()
    }

    el.addEventListener('click', function () {
      if (isDisabled()) return
      if (!el.classList.contains('is-open')) open()
    })
    input.addEventListener('focus', function () {
      if (isDisabled()) return
      if (!el.classList.contains('is-open')) open()
    })
    input.addEventListener('input', function () {
      if (isDisabled()) return
      searching = true
      keyword = input.value
      if (!el.classList.contains('is-open')) open()
      else renderPanel()
    })
    clearBtn.addEventListener('click', function (e) {
      e.stopPropagation()
      if (isDisabled()) return
      value = ''
      el.setAttribute('data-value', '')
      close()
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })

    el._hyGet = function () {
      return value
    }
    el._hySet = function (v) {
      value = v == null ? '' : String(v)
      el.setAttribute('data-value', value)
      syncDisplay()
    }

    syncDisplay()
  }

  function mountDate(el) {
    if (el._hyMounted) return
    el._hyMounted = true
    el.classList.add('hy-date')

    var placeholder = el.getAttribute('data-placeholder') || '选择日期'
    var clearable = el.getAttribute('data-clearable') !== 'false'
    var value = el.getAttribute('data-value') || ''
    var viewYear = new Date().getFullYear()
    var viewMonth = new Date().getMonth()
    var panel = null
    var weekLabels = ['一', '二', '三', '四', '五', '六', '日']

    el.innerHTML =
      '<span class="hy-date__text"></span>' +
      '<button type="button" class="hy-date__clear" hidden aria-label="清空">' +
      icon('close', 12) +
      '</button>' +
      '<span class="hy-date__icon">' +
      icon('calendar', 14) +
      '</span>'

    var textEl = el.querySelector('.hy-date__text')
    var clearBtn = el.querySelector('.hy-date__clear')

    function pad(n) {
      return String(n).padStart(2, '0')
    }
    function toValue(d) {
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
    }
    function parseDate(str) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '')
      if (!m) return null
      var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      return isNaN(d.getTime()) ? null : d
    }
    function syncView() {
      var d = parseDate(value) || new Date()
      viewYear = d.getFullYear()
      viewMonth = d.getMonth()
    }
    function syncDisplay() {
      var has = value !== '' && value != null
      textEl.textContent = has ? value : placeholder
      textEl.className = 'hy-date__text' + (has ? ' has-value' : ' is-ph')
      clearBtn.hidden = !(clearable && has)
      el.classList.toggle('has-value', has)
    }
    function buildCells() {
      var first = new Date(viewYear, viewMonth, 1)
      var startPad = first.getDay() - 1
      if (startPad < 0) startPad = 6
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
      var prevDays = new Date(viewYear, viewMonth, 0).getDate()
      var todayStr = toValue(new Date())
      var list = []
      var i
      for (i = 0; i < startPad; i++) {
        var day = prevDays - startPad + 1 + i
        var date = new Date(viewYear, viewMonth - 1, day)
        var v = toValue(date)
        list.push({ day: day, value: v, inMonth: false, isToday: v === todayStr, isSelected: v === value })
      }
      for (i = 1; i <= daysInMonth; i++) {
        date = new Date(viewYear, viewMonth, i)
        v = toValue(date)
        list.push({ day: i, value: v, inMonth: true, isToday: v === todayStr, isSelected: v === value })
      }
      var rest = 42 - list.length
      for (i = 1; i <= rest; i++) {
        date = new Date(viewYear, viewMonth + 1, i)
        v = toValue(date)
        list.push({ day: i, value: v, inMonth: false, isToday: v === todayStr, isSelected: v === value })
      }
      return list
    }

    function reposition() {
      if (!panel) return
      var rect = el.getBoundingClientRect()
      var width = 280
      var left = rect.left
      if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8)
      panel.style.left = left + 'px'
      panel.style.top = rect.bottom + 6 + 'px'
      panel.style.width = width + 'px'
    }

    function renderPanel() {
      if (!panel) return
      var cells = buildCells()
      var html =
        '<div class="hy-date-panel__header">' +
        '<button type="button" class="hy-date-panel__title" tabindex="-1">' +
        viewYear +
        '年' +
        (viewMonth + 1) +
        '月 ' +
        icon('chevronDown', 14) +
        '</button>' +
        '<div class="hy-date-panel__nav">' +
        '<button type="button" class="hy-date-panel__nav-btn" data-shift="-1" aria-label="上一月">' +
        '<span class="up">' +
        icon('chevronDown', 14) +
        '</span></button>' +
        '<button type="button" class="hy-date-panel__nav-btn" data-shift="1" aria-label="下一月">' +
        icon('chevronDown', 14) +
        '</button></div></div>' +
        '<div class="hy-date-panel__weeks">' +
        weekLabels
          .map(function (w) {
            return '<span>' + w + '</span>'
          })
          .join('') +
        '</div><div class="hy-date-panel__grid">' +
        cells
          .map(function (c) {
            return (
              '<button type="button" class="hy-date-panel__day' +
              (!c.inMonth ? ' is-out' : '') +
              (c.isToday ? ' is-today' : '') +
              (c.isSelected ? ' is-selected' : '') +
              '" data-day="' +
              c.value +
              '">' +
              c.day +
              '</button>'
            )
          })
          .join('') +
        '</div><div class="hy-date-panel__footer">' +
        '<button type="button" class="hy-date-panel__link" data-act="clear">清除</button>' +
        '<button type="button" class="hy-date-panel__link" data-act="today">今天</button>' +
        '</div>'
      panel.innerHTML = html
    }

    function open() {
      closeOpen()
      syncView()
      el.classList.add('is-open')
      panel = document.createElement('div')
      panel.className = 'hy-date-panel'
      document.body.appendChild(panel)
      reposition()
      renderPanel()
      openPanel = { root: el, panel: panel, close: close, reposition: reposition }
      panel.addEventListener('mousedown', function (e) {
        e.preventDefault()
      })
      panel.addEventListener('click', function (e) {
        var shift = e.target.closest('[data-shift]')
        if (shift) {
          var delta = Number(shift.getAttribute('data-shift'))
          var m = viewMonth + delta
          var y = viewYear
          if (m < 0) {
            m = 11
            y -= 1
          } else if (m > 11) {
            m = 0
            y += 1
          }
          viewMonth = m
          viewYear = y
          renderPanel()
          return
        }
        var act = e.target.closest('[data-act]')
        if (act) {
          var a = act.getAttribute('data-act')
          if (a === 'clear') value = ''
          if (a === 'today') value = toValue(new Date())
          el.setAttribute('data-value', value)
          close()
          el.dispatchEvent(new Event('change', { bubbles: true }))
          return
        }
        var dayBtn = e.target.closest('[data-day]')
        if (dayBtn) {
          value = dayBtn.getAttribute('data-day')
          el.setAttribute('data-value', value)
          close()
          el.dispatchEvent(new Event('change', { bubbles: true }))
        }
      })
    }

    function close() {
      el.classList.remove('is-open')
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel)
      panel = null
      if (openPanel && openPanel.root === el) openPanel = null
      syncDisplay()
    }

    el.addEventListener('click', function (e) {
      if (e.target.closest('.hy-date__clear')) return
      if (!el.classList.contains('is-open')) open()
    })
    clearBtn.addEventListener('click', function (e) {
      e.stopPropagation()
      value = ''
      el.setAttribute('data-value', '')
      close()
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })

    el._hyGet = function () {
      return value
    }
    el._hySet = function (v) {
      value = v == null ? '' : String(v)
      el.setAttribute('data-value', value)
      syncDisplay()
    }

    syncDisplay()
  }

  /** 只读 / 禁用：移出 Tab 顺序，避免获焦出现光标 */
  function lockNonEditableFields(root) {
    root = root || document
    root.querySelectorAll('input[readonly], textarea[readonly]').forEach(function (el) {
      if (el.getAttribute('tabindex') == null) el.setAttribute('tabindex', '-1')
      if (!el._hyLockFocus) {
        el._hyLockFocus = true
        el.addEventListener('focus', function () {
          el.blur()
        })
      }
    })
  }

  /** 表格单元格超长省略时，hover 用 data-tip 展示全文 */
  function syncTableCellTips(root) {
    root = root || document
    root.querySelectorAll('.hy-table td').forEach(function (td) {
      if (td.classList.contains('screen-empty') || td.classList.contains('is-wrap')) {
        td.removeAttribute('data-tip')
        return
      }
      if (td.querySelector(':scope > br, :scope > .cell-stack')) {
        td.removeAttribute('data-tip')
        return
      }
      if (
        td.querySelector(
          '.action-cell, .hy-checkbox, .hy-btn, button, input, select, textarea, [data-hy-select], [data-hy-date], [data-hy-tags], [data-hy-multiselect]',
        )
      ) {
        td.removeAttribute('data-tip')
        return
      }
      var text = (td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim()
      if (!text || text === '-') {
        td.removeAttribute('data-tip')
        return
      }
      /* 仅在实际溢出时挂 tip，避免短文案也弹层 */
      if (td.scrollWidth > td.clientWidth + 1) {
        td.setAttribute('data-tip', text)
      } else {
        td.removeAttribute('data-tip')
      }
    })
  }

  var tableTipResizeTimer = null
  function bindTableCellTipsResize() {
    if (bindTableCellTipsResize._bound) return
    bindTableCellTipsResize._bound = true
    window.addEventListener('resize', function () {
      clearTimeout(tableTipResizeTimer)
      tableTipResizeTimer = setTimeout(function () {
        syncTableCellTips(document)
      }, 120)
    })
  }

  function autoMount(root) {
    root = root || document
    root.querySelectorAll('[data-hy-select]').forEach(mountSelect)
    root.querySelectorAll('[data-hy-date]').forEach(mountDate)
    root.querySelectorAll('[data-hy-tags]').forEach(mountTags)
    root.querySelectorAll('[data-hy-multiselect]').forEach(mountMultiSelect)
    lockNonEditableFields(root)
    upgradeTitleTips(root)
    /* 布局完成后再测溢出 */
    requestAnimationFrame(function () {
      syncTableCellTips(root)
    })
    bindTableCellTipsResize()
  }

  function getValue(id) {
    var el = typeof id === 'string' ? document.getElementById(id) : id
    if (!el) return ''
    if (el._hyGet) return el._hyGet()
    return el.value || el.getAttribute('data-value') || ''
  }

  function setValue(id, v) {
    var el = typeof id === 'string' ? document.getElementById(id) : id
    if (!el) return
    if (el._hySet) el._hySet(v)
    else {
      el.value = v
      el.setAttribute('data-value', v)
    }
  }

  /* ---------- Tooltip ---------- */
  var tipEl = null
  var tipHideTimer = null
  var tipActive = null

  function ensureTipEl() {
    if (tipEl) return tipEl
    tipEl = document.createElement('div')
    tipEl.className = 'hy-tooltip is-top'
    tipEl.setAttribute('role', 'tooltip')
    document.body.appendChild(tipEl)
    return tipEl
  }

  function hideTip() {
    clearTimeout(tipHideTimer)
    tipHideTimer = setTimeout(function () {
      if (!tipEl) return
      tipEl.classList.remove('is-show')
      tipActive = null
    }, 60)
  }

  function showTip(target) {
    clearTimeout(tipHideTimer)
    var text = target.getAttribute('data-tip')
    if (!text) return
    var el = ensureTipEl()
    tipActive = target
    el.textContent = text
    el.classList.remove('is-bottom')
    el.classList.add('is-top')
    el.classList.add('is-show')

    var rect = target.getBoundingClientRect()
    var gap = 8
    var top = rect.top - gap
    var left = rect.left + rect.width / 2
    // 顶部空间不够则改底部
    if (rect.top < 36) {
      el.classList.remove('is-top')
      el.classList.add('is-bottom')
      top = rect.bottom + gap
      el.style.top = top + 'px'
      el.style.left = left + 'px'
      el.style.transform = 'translate(-50%, 0)'
    } else {
      el.style.top = top + 'px'
      el.style.left = left + 'px'
      el.style.transform = 'translate(-50%, -100%)'
    }
  }

  function bindTooltips() {
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-tip]')
      if (!t) return
      if (tipActive === t) return
      showTip(t)
    })
    document.addEventListener('mouseout', function (e) {
      var t = e.target.closest('[data-tip]')
      if (!t) return
      var to = e.relatedTarget
      if (to && t.contains(to)) return
      hideTip()
    })
    document.addEventListener('focusin', function (e) {
      var t = e.target.closest('[data-tip]')
      if (t) showTip(t)
    })
    document.addEventListener('focusout', function (e) {
      var t = e.target.closest('[data-tip]')
      if (t) hideTip()
    })
    window.addEventListener(
      'scroll',
      function () {
        if (tipActive) hideTip()
      },
      true,
    )
  }

  /** 将 title 转为 data-tip，避免系统默认黄条提示 */
  function upgradeTitleTips(root) {
    root = root || document
    root.querySelectorAll('[title]').forEach(function (el) {
      if (el.getAttribute('data-tip')) {
        el.removeAttribute('title')
        return
      }
      var t = el.getAttribute('title')
      if (!t) return
      if (
        el.matches(
          'button, a, .icon-btn, .ai-btn, .dept-btn, .tab-close, .view-switch__btn, .star-btn, .hy-btn, td, th, .ellipsis, [data-tip-force]',
        ) ||
        el.closest('.icon-btn, .view-switch, .tab, .star-btn, .hy-table')
      ) {
        el.setAttribute('data-tip', t)
        el.removeAttribute('title')
      }
    })
  }

  /* ---------- Toast ---------- */
  var toastTimer = null

  function toastIcon(type) {
    if (type === 'success') return icon('check', 12)
    if (type === 'warning') return icon('warning', 12)
    if (type === 'error') return icon('close', 12)
    return icon('info', 12)
  }

  function toast(message, type) {
    type = type || 'success'
    var host = document.getElementById('hy-toast-host')
    if (!host) {
      host = document.createElement('div')
      host.id = 'hy-toast-host'
      host.className = 'hy-toast-host'
      document.body.appendChild(host)
    }
    var el = document.createElement('div')
    el.className = 'hy-toast hy-toast--' + type
    el.setAttribute('role', 'status')
    el.innerHTML =
      '<span class="hy-toast__icon">' +
      toastIcon(type) +
      '</span><span class="hy-toast__text"></span>'
    el.querySelector('.hy-toast__text').textContent = message
    host.appendChild(el)
    requestAnimationFrame(function () {
      el.classList.add('is-in')
    })
    clearTimeout(toastTimer)
    // 只保留最新一条时清理旧的
    Array.prototype.slice.call(host.children, 0, -1).forEach(function (old) {
      if (old.parentNode) old.parentNode.removeChild(old)
    })
    toastTimer = setTimeout(function () {
      el.classList.remove('is-in')
      el.classList.add('is-out')
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el)
      }, 200)
    }, 2000)
  }

  /** 危险操作文案：自动套 hy-btn--danger 红色 */
  var DANGER_ACTION_TEXTS = { 删除: 1, 停止: 1, 作废: 1, 移除: 1 }

  function isDangerActionText(text) {
    var t = String(text || '').trim()
    return !!DANGER_ACTION_TEXTS[t]
  }

  /**
   * 操作列文字按钮（公共）
   * - HyWidgets.linkBtn('data-scr-void', id, '作废')  → 自动红色
   * - HyWidgets.linkBtn({ attrs: 'data-x="1"', text: '移除' })
   * - 文案为 删除/停止/作废/移除 时自动加 hy-btn--danger
   */
  function linkBtn(attrOrOpts, id, text, extraClass) {
    var attrs = ''
    var label = ''
    var extra = ''
    if (attrOrOpts && typeof attrOrOpts === 'object') {
      attrs = attrOrOpts.attrs || ''
      label = attrOrOpts.text || ''
      extra = attrOrOpts.className || ''
      if (attrOrOpts.danger) extra = (extra ? extra + ' ' : '') + 'hy-btn--danger'
    } else {
      attrs = String(attrOrOpts || '') + '="' + String(id == null ? '' : id) + '"'
      label = text || ''
      extra = extraClass || ''
    }
    if (!/\bhy-btn--danger\b/.test(extra) && isDangerActionText(label)) {
      extra = (extra ? extra + ' ' : '') + 'hy-btn--danger'
    }
    return (
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm' +
      (extra ? ' ' + extra : '') +
      '" ' +
      attrs +
      '>' +
      label +
      '</button>'
    )
  }

  /**
   * 危险操作二次确认
   * - confirmDanger('作废', '该医嘱', onConfirm)
   * - confirmDanger({ action, title, message, okText, onConfirm, modalId })
   */
  function confirmDanger(actionOrOpts, targetOrCb, maybeCb) {
    var opts = {}
    if (actionOrOpts && typeof actionOrOpts === 'object' && !Array.isArray(actionOrOpts)) {
      opts = actionOrOpts
    } else {
      opts.action = actionOrOpts
      if (typeof targetOrCb === 'function') {
        opts.onConfirm = targetOrCb
      } else {
        opts.target = targetOrCb
        opts.onConfirm = maybeCb
      }
    }
    var action = String(opts.action || '确认').trim() || '确认'
    var title = opts.title || '确认' + action
    var message =
      opts.message ||
      (opts.target ? '确定' + action + opts.target + '吗？' : '确定' + action + '吗？')
    var okText = opts.okText || '确认' + action
    var modalId = opts.modalId || 'hy-confirm-danger'
    var modal = document.getElementById(modalId)
    if (!modal) {
      modal = document.createElement('div')
      modal.id = modalId
      modal.className = 'hy-modal'
      modal.hidden = true
      document.body.appendChild(modal)
    }
    var closeIcon = icon('close', 16) || '×'
    var okDanger = isDangerActionText(action) || opts.danger !== false
    modal.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title"></h3>' +
      '<button type="button" class="hy-modal__close" data-hy-confirm-cancel aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body"><p data-hy-confirm-msg></p></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-hy-confirm-cancel>取消</button>' +
      '<button type="button" class="hy-btn ' +
      (okDanger ? 'hy-btn--danger' : 'hy-btn--primary') +
      '" data-hy-confirm-ok></button>' +
      '</div></div>'
    modal.querySelector('.hy-modal__title').textContent = title
    modal.querySelector('[data-hy-confirm-msg]').textContent = message
    modal.querySelector('[data-hy-confirm-ok]').textContent = okText
    modal.hidden = false
    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-hy-confirm-cancel]')) {
        modal.hidden = true
        return
      }
      if (e.target.closest('[data-hy-confirm-ok]')) {
        modal.hidden = true
        if (typeof opts.onConfirm === 'function') opts.onConfirm()
      }
    }
  }

  /** 通用确认（非危险默认主色按钮） */
  function confirm(opts) {
    opts = opts || {}
    return confirmDanger({
      action: opts.action || '确认',
      title: opts.title || '确认',
      message: opts.message || '确定执行该操作吗？',
      okText: opts.okText || '确认',
      danger: !!opts.danger,
      modalId: opts.modalId || 'hy-confirm',
      onConfirm: opts.onConfirm,
    })
  }

  global.HyWidgets = {
    mountSelect: mountSelect,
    mountDate: mountDate,
    mountTags: mountTags,
    mountMultiSelect: mountMultiSelect,
    autoMount: autoMount,
    getValue: getValue,
    setValue: setValue,
    toast: toast,
    upgradeTitleTips: upgradeTitleTips,
    linkBtn: linkBtn,
    isDangerActionText: isDangerActionText,
    confirmDanger: confirmDanger,
    confirm: confirm,
    lockNonEditableFields: lockNonEditableFields,
    syncTableCellTips: syncTableCellTips,
  }

  document.addEventListener('DOMContentLoaded', function () {
    autoMount()
    bindTooltips()
    upgradeTitleTips()
  })
})(window)
