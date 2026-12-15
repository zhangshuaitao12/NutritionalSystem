/**
 * 选中诊疗数据弹框（筛/评/诊/检验等）
 * Diagnosis / 营养宣教等共用；可通过 excludeTabs 屏蔽自引用 Tab
 */
;(function (global) {
  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;')
  }

  function ensureModal(id) {
    var modal = document.getElementById(id)
    if (!modal) {
      modal = document.createElement('div')
      modal.id = id
      modal.className = 'hy-modal'
      modal.hidden = true
      document.body.appendChild(modal)
    }
    return modal
  }

  function closeModal(modal) {
    if (modal) modal.hidden = true
  }

  /**
   * @param {object} opts
   * @param {object} opts.patient
   * @param {string[]} [opts.excludeTabs] 例如诊断模块排除 ['diagnosis']
   * @param {string} [opts.existingText] 已有正文，用于去重
   * @param {string} [opts.modalId]
   * @param {function(string[], object)} opts.onConfirm 入参为去重后的文案数组
   */
  function open(opts) {
    opts = opts || {}
    if (!global.DiagnosisMock || !global.DiagnosisMock.clinicalTabs) {
      toast('诊疗数据源未加载', 'warning')
      return
    }

    var exclude = opts.excludeTabs || []
    var excludeMap = {}
    exclude.forEach(function (k) {
      excludeMap[k] = true
    })
    var modal = ensureModal(opts.modalId || 'clinical-picker-modal')
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'
    var tabs = global.DiagnosisMock.clinicalTabs().filter(function (t) {
      return !excludeMap[t.key]
    })
    var data = global.DiagnosisMock.buildClinicalData(opts.patient)
    var activeTab = tabs.length ? tabs[0].key : 'basic'
    var reportId = ''
    var picked = []
    var existingText = String(opts.existingText || '')

    function findPicked(id) {
      for (var i = 0; i < picked.length; i++) if (picked[i].id === id) return i
      return -1
    }

    function getTabLabel(key) {
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].key === key) return tabs[i].label
      }
      return ''
    }

    function enrichPick(base) {
      var block = data[activeTab]
      var label = getTabLabel(activeTab)
      var item = {
        id: base.id,
        text: base.text,
        tab: activeTab,
        groupKey: activeTab,
        groupTitle: label,
      }
      if (!block) return item

      if (block.type === 'lab' || block.type === 'labexam') {
        var reports = block.reports || []
        for (var i = 0; i < reports.length; i++) {
          var report = reports[i]
          var items = report.items || []
          for (var j = 0; j < items.length; j++) {
            if (items[j].id === base.id) {
              item.groupKey = 'lab:' + report.id
              item.groupTitle = report.title || label
              item.reportTitle = report.title || ''
              item.reportTime = report.time || ''
              item.text = items[j].text || base.text
              return item
            }
          }
          var lines = report.lines || []
          for (var k = 0; k < lines.length; k++) {
            if (lines[k].id === base.id) {
              item.groupKey = 'exam:' + report.id
              item.groupTitle = report.title || label
              item.reportTitle = report.title || ''
              item.reportTime = report.time || ''
              item.text = lines[k].text || base.text
              return item
            }
          }
        }
      }

      return item
    }

    function togglePick(item) {
      var enriched = enrichPick(item)
      var idx = findPicked(enriched.id)
      if (idx >= 0) picked.splice(idx, 1)
      else picked.push(enriched)
    }

    function setPickedOn(item, on) {
      var enriched = enrichPick(item)
      var idx = findPicked(enriched.id)
      if (on) {
        if (idx < 0) picked.push(enriched)
      } else if (idx >= 0) {
        picked.splice(idx, 1)
      }
    }

    function allIdsPicked(ids) {
      if (!ids.length) return false
      for (var i = 0; i < ids.length; i++) {
        if (findPicked(ids[i]) < 0) return false
      }
      return true
    }

    function toggleSelectAll(kind) {
      if (kind === 'scale') {
        var rows = (data[activeTab] && data[activeTab].rows) || []
        var scaleIds = rows.map(function (r) {
          return r.id
        })
        var scaleOn = !allIdsPicked(scaleIds)
        rows.forEach(function (r) {
          setPickedOn({ id: r.id, text: r.text }, scaleOn)
        })
        return
      }
      if (kind === 'lab') {
        ensureReportId()
        var reports = activeReportList()
        var current = null
        for (var i = 0; i < reports.length; i++) {
          if (reports[i].id === reportId) current = reports[i]
        }
        if (!current) current = reports[0]
        if (!current) return
        var items = current.items || []
        if (!items.length) return
        var labIds = items.map(function (it) {
          return it.id
        })
        var labOn = !allIdsPicked(labIds)
        items.forEach(function (it) {
          var tip = it.tip ? '（' + it.tip + '）' : ''
          setPickedOn(
            {
              id: it.id,
              text:
                it.text ||
                it.name +
                  '：' +
                  it.value +
                  (it.unit ? ' ' + it.unit : '') +
                  tip +
                  (it.ref ? '\n参考：' + it.ref : ''),
            },
            labOn,
          )
        })
      }
    }

    function unpickGroup(groupKey) {
      picked = picked.filter(function (p) {
        return (p.groupKey || p.tab || 'other') !== groupKey
      })
    }

    function isReportBlock(block) {
      return (
        !!block &&
        (block.type === 'reports' || block.type === 'lab' || block.type === 'labexam')
      )
    }

    function isLabDetail(report) {
      return !!(report && report.items && report.items.length)
    }

    function activeReportList() {
      var block = data[activeTab]
      if (!isReportBlock(block)) return []
      return block.reports || []
    }

    function ensureReportId() {
      var reports = activeReportList()
      if (!reports.length) {
        reportId = ''
        return
      }
      var ok = reports.some(function (r) {
        return r.id === reportId
      })
      if (!ok) reportId = reports[0].id
    }

    function renderSelectedPanel() {
      if (!picked.length) {
        return '<div class="diag-clinical-empty">暂无已选内容</div>'
      }
      var groups = []
      var map = {}
      for (var i = 0; i < picked.length; i++) {
        var p = picked[i]
        var key = p.groupKey || p.tab || 'other'
        if (!map[key]) {
          map[key] = {
            key: key,
            title: p.groupTitle || getTabLabel(p.tab) || '已选',
            items: [],
          }
          groups.push(map[key])
        }
        map[key].items.push(p)
      }
      return groups
        .map(function (g) {
          return (
            '<div class="diag-clinical-group">' +
            '<div class="diag-clinical-group__hd">' +
            '<span class="diag-clinical-group__title">' +
            escapeHtml(g.title) +
            '</span>' +
            '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-clinical-unpick-group="' +
            escapeAttr(g.key) +
            '">移除</button></div>' +
            '<div class="diag-clinical-group__body">' +
            g.items
              .map(function (item) {
                return (
                  '<div class="diag-clinical-group__text">' +
                  escapeHtml(item.text) +
                  '</div>'
                )
              })
              .join('') +
            '</div></div>'
          )
        })
        .join('')
    }

    function isRiskResult(row) {
      if (!row) return false
      if (row.risk === 'high' || row.risk === 'mid') return true
      var t = String(row.result || '')
      return /营养风险|高风险|营养不良|肌少症/.test(t)
    }

    function checkMark(on) {
      return (
        '<span class="hy-checkbox diag-clinical-check" aria-hidden="true">' +
        '<input type="checkbox" tabindex="-1"' +
        (on ? ' checked' : '') +
        '><span class="hy-checkbox__box"></span></span>'
      )
    }

    function renderMain() {
      var block = data[activeTab] || { type: 'kv', rows: [] }
      if (block.type === 'kv') {
        if (!block.rows || !block.rows.length) {
          return '<div class="diag-clinical-empty">暂无数据</div>'
        }
        return (
          '<div class="diag-clinical-kv">' +
          block.rows
            .map(function (row) {
              var on = findPicked(row.id) >= 0
              return (
                '<button type="button" class="diag-clinical-kv__item' +
                (on ? ' is-on' : '') +
                '" data-clinical-pick="' +
                escapeAttr(row.id) +
                '">' +
                checkMark(on) +
                '<span class="diag-clinical-kv__label">' +
                escapeHtml(row.label) +
                '</span><span class="diag-clinical-kv__val">' +
                escapeHtml(String(row.text).replace(row.label + '：', '')) +
                '</span></button>'
              )
            })
            .join('') +
          '</div>'
        )
      }

      if (block.type === 'scale-table') {
        var scaleRows = block.rows || []
        if (!scaleRows.length) {
          return '<div class="diag-clinical-empty">暂无记录</div>'
        }
        var cols = block.columns || []
        var scaleAllOn = allIdsPicked(
          scaleRows.map(function (r) {
            return r.id
          }),
        )
        return (
          '<div class="diag-clinical-scale-wrap"><table class="hy-table diag-clinical-scale-table"><thead><tr>' +
          '<th class="diag-clinical-check-col">' +
          '<button type="button" class="diag-clinical-check-btn" data-clinical-select-all="scale" title="全选">' +
          checkMark(scaleAllOn) +
          '</button></th>' +
          cols
            .map(function (c) {
              return '<th>' + escapeHtml(c.label) + '</th>'
            })
            .join('') +
          '</tr></thead><tbody>' +
          scaleRows
            .map(function (row) {
              var on = findPicked(row.id) >= 0
              var riskCls = isRiskResult(row) ? ' is-risk' : ''
              return (
                '<tr class="diag-clinical-scale-row' +
                (on ? ' is-on' : '') +
                '" data-clinical-scale="' +
                escapeAttr(row.id) +
                '" data-clinical-text="' +
                escapeAttr(row.text || '') +
                '"><td class="diag-clinical-check-col">' +
                checkMark(on) +
                '</td><td class="diag-clinical-scale-tool" title="' +
                escapeAttr(row.tool || '') +
                '">' +
                escapeHtml(row.tool || '-') +
                '</td><td class="diag-clinical-scale-score">' +
                escapeHtml(row.score || '-') +
                '</td><td class="diag-clinical-scale-result' +
                riskCls +
                '" title="' +
                escapeAttr(row.result || '') +
                '">' +
                escapeHtml(row.result || '-') +
                '</td><td class="diag-clinical-scale-time">' +
                escapeHtml(row.time || '-') +
                '</td></tr>'
              )
            })
            .join('') +
          '</tbody></table></div>'
        )
      }

      ensureReportId()
      var reports = block.reports || []
      if (!reports.length) {
        return '<div class="diag-clinical-empty">暂无记录</div>'
      }
      var current = null
      for (var i = 0; i < reports.length; i++) {
        if (reports[i].id === reportId) current = reports[i]
      }
      if (!current) current = reports[0]

      var listHtml =
        '<div class="diag-clinical-reports">' +
        reports
          .map(function (r) {
            return (
              '<button type="button" class="diag-clinical-report' +
              (r.id === current.id ? ' is-active' : '') +
              '" data-clinical-report="' +
              escapeAttr(r.id) +
              '"><div class="diag-clinical-report__title">' +
              escapeHtml(r.title) +
              '</div><div class="diag-clinical-report__time">' +
              escapeHtml(r.time) +
              '</div></button>'
            )
          })
          .join('') +
        '</div>'

      var detailHtml = ''
      if (isLabDetail(current)) {
        var labItems = current.items || []
        var labAllOn = allIdsPicked(
          labItems.map(function (it) {
            return it.id
          }),
        )
        detailHtml =
          '<div class="diag-clinical-lab-wrap"><table class="hy-table diag-clinical-lab-table"><thead><tr>' +
          '<th class="diag-clinical-check-col">' +
          '<button type="button" class="diag-clinical-check-btn" data-clinical-select-all="lab" title="全选">' +
          checkMark(labAllOn) +
          '</button></th>' +
          '<th>项目</th><th>结果</th><th>提示</th><th>参考范围</th><th>单位</th></tr></thead><tbody>' +
          labItems
            .map(function (it) {
              var tip = it.tip ? '（' + it.tip + '）' : ''
              var text =
                it.text ||
                it.name +
                  '：' +
                  it.value +
                  (it.unit ? ' ' + it.unit : '') +
                  tip +
                  (it.ref ? '\n参考：' + it.ref : '')
              var on = findPicked(it.id) >= 0
              return (
                '<tr class="diag-clinical-lab-row' +
                (on ? ' is-on' : '') +
                '" data-clinical-lab="' +
                escapeAttr(it.id) +
                '" data-clinical-text="' +
                escapeAttr(text) +
                '"><td class="diag-clinical-check-col">' +
                checkMark(on) +
                '</td><td>' +
                escapeHtml(it.name) +
                '</td><td>' +
                escapeHtml(it.value) +
                '</td><td class="' +
                (it.tip === '偏低' || it.tip === '偏高' ? 'is-abn' : '') +
                '">' +
                escapeHtml(it.tip || '-') +
                '</td><td>' +
                escapeHtml(it.ref || '-') +
                '</td><td>' +
                escapeHtml(it.unit || '-') +
                '</td></tr>'
              )
            })
            .join('') +
          '</tbody></table></div>'
      } else {
        detailHtml =
          '<div class="diag-clinical-lines">' +
          (current.lines || [])
            .map(function (line) {
              var on = findPicked(line.id) >= 0
              return (
                '<button type="button" class="diag-clinical-line' +
                (on ? ' is-on' : '') +
                '" data-clinical-pick="' +
                escapeAttr(line.id) +
                '">' +
                checkMark(on) +
                '<span class="diag-clinical-line__text">' +
                escapeHtml(line.text) +
                '</span></button>'
              )
            })
            .join('') +
          '</div>'
      }

      return (
        '<div class="diag-clinical-split">' +
        listHtml +
        '<div class="diag-clinical-detail">' +
        detailHtml +
        '</div></div>'
      )
    }

    function paint() {
      var tabHtml = tabs
        .map(function (t) {
          return (
            '<button type="button" class="diag-clinical-tab' +
            (t.key === activeTab ? ' is-active' : '') +
            '" data-clinical-tab="' +
            escapeAttr(t.key) +
            '">' +
            escapeHtml(t.label) +
            '</button>'
          )
        })
        .join('')

      modal.innerHTML =
        '<div class="hy-modal__dialog diag-clinical-dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">选中诊疗数据</h3>' +
        '<button type="button" class="hy-modal__close" data-clinical-close aria-label="关闭">' +
        closeIcon +
        '</button></div>' +
        '<div class="hy-modal__body diag-clinical-body">' +
        '<div class="diag-clinical-tabs">' +
        tabHtml +
        '</div>' +
        '<div class="diag-clinical-layout">' +
        '<div class="diag-clinical-main">' +
        renderMain() +
        '</div>' +
        '<div class="diag-clinical-side">' +
        '<div class="diag-clinical-side__title">已选内容</div>' +
        '<div class="diag-clinical-side__body" id="clinical-picker-picked">' +
        renderSelectedPanel() +
        '</div></div></div></div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-clinical-close>取消</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-clinical-ok>确定</button>' +
        '</div></div>'
    }

    function resolvePickId(id) {
      var block = data[activeTab]
      if (!block) return null
      if (block.type === 'kv' || block.type === 'scale-table') {
        for (var i = 0; i < (block.rows || []).length; i++) {
          if (block.rows[i].id === id) return block.rows[i]
        }
      }
      if (isReportBlock(block)) {
        var reports = block.reports || []
        for (var r = 0; r < reports.length; r++) {
          var lines = reports[r].lines || reports[r].items || []
          for (var j = 0; j < lines.length; j++) {
            var line = lines[j]
            if (line.id === id) {
              if (line.text) return line
              var tip = line.tip ? '（' + line.tip + '）' : ''
              return {
                id: line.id,
                text:
                  (line.name || line.label || '项目') +
                  '：' +
                  (line.value != null ? line.value : '-') +
                  (line.unit ? ' ' + line.unit : '') +
                  tip +
                  (line.ref ? '\n参考：' + line.ref : ''),
              }
            }
          }
        }
      }
      return null
    }

    function collectFreshTexts() {
      var plainExisting = existingText
        .replace(/<[^>]+>/g, '\n')
        .replace(/&nbsp;/g, ' ')
      var existingLines = {}
      plainExisting.split(/\n/).forEach(function (line) {
        var t = String(line || '').trim()
        if (t) existingLines[t] = true
      })

      function isDuplicate(text) {
        if (!text) return true
        if (plainExisting.indexOf(text) >= 0 || existingText.indexOf(text) >= 0) return true
        var lines = text.split(/\n/)
        var hit = 0
        for (var i = 0; i < lines.length; i++) {
          var t = String(lines[i] || '').trim()
          if (t && existingLines[t]) hit++
        }
        return hit > 0 && hit >= Math.ceil(lines.length * 0.6)
      }

      // 按 Tab 归组，输出【筛查记录】等多行块
      var groups = []
      var map = {}
      picked.forEach(function (p) {
        var key = p.tab || 'other'
        if (!map[key]) {
          map[key] = {
            key: key,
            title: getTabLabel(p.tab) || p.groupTitle || '已选',
            items: [],
          }
          groups.push(map[key])
        }
        map[key].items.push(p)
      })

      function formatClinicalTimeLite(t) {
        var s = String(t || '').trim()
        if (!s) return ''
        var m = s.match(/(\d{2})?(\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/)
        if (!m) return s
        var yy = m[2]
        var mm = ('0' + m[3]).slice(-2)
        var dd = ('0' + m[4]).slice(-2)
        if (m[5] != null && m[6] != null) {
          return yy + '/' + mm + '/' + dd + ' ' + ('0' + m[5]).slice(-2) + ':' + m[6]
        }
        return yy + '/' + mm + '/' + dd
      }

      var fresh = []
      var seenText = {}
      groups.forEach(function (g) {
        // 检验检查：按报告归组，标题只写一次
        var subMap = {}
        var subList = []
        g.items.forEach(function (p) {
          var sk = p.groupKey || p.id
          if (!subMap[sk]) {
            subMap[sk] = {
              title: p.reportTitle || p.groupTitle || '',
              time: p.reportTime || '',
              kind: String(p.groupKey || '').indexOf('exam:') === 0 ? 'exam' : 'lab',
              items: [],
            }
            subList.push(subMap[sk])
          }
          subMap[sk].items.push(p)
        })

        var parts = []
        subList.forEach(function (sub) {
          var isReportSub =
            String(sub.items[0] && sub.items[0].groupKey || '').indexOf('lab:') === 0 ||
            String(sub.items[0] && sub.items[0].groupKey || '').indexOf('exam:') === 0
          var body = []
          sub.items.forEach(function (p) {
            var text = String(p.text || '').trim()
            if (!text || seenText[text] || isDuplicate(text)) return
            seenText[text] = true
            if (isReportSub && sub.title) {
              var lines = text.split('\n')
              if (lines[0] === sub.title) {
                text = lines.slice(1).join('\n').trim()
              }
              // 去掉条目内重复的时间行（改由报告级统一输出）
              text = text
                .split('\n')
                .filter(function (ln) {
                  return !/^(检验时间|检查时间)：/.test(String(ln || '').trim())
                })
                .join('\n')
                .trim()
            }
            if (text) body.push(text)
          })
          if (!body.length) return
          if (!isReportSub) {
            parts.push(body.join('\n\n'))
            return
          }
          var chunk = []
          if (sub.title) chunk.push(sub.title)
          chunk.push(body.join('\n'))
          var timeStr = formatClinicalTimeLite(sub.time)
          if (timeStr) {
            chunk.push((sub.kind === 'exam' ? '检查时间：' : '检验时间：') + timeStr)
          }
          parts.push(chunk.join('\n'))
        })
        if (!parts.length) return
        var block = '【' + g.title + '】\n' + parts.join('\n\n')
        if (isDuplicate(block)) return
        fresh.push(block)
      })
      return fresh
    }

    paint()
    modal.hidden = false

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-clinical-close]')) {
        closeModal(modal)
        return
      }
      if (e.target.closest('[data-clinical-ok]')) {
        if (!picked.length) {
          toast('请先选择要插入的诊疗数据', 'warning')
          return
        }
        var fresh = collectFreshTexts()
        if (!fresh.length) {
          toast('所选内容已存在，未重复插入', 'warning')
          closeModal(modal)
          return
        }
        closeModal(modal)
        toast(fresh.length < picked.length ? '已插入新内容（已跳过重复项）' : '已插入诊疗数据')
        if (typeof opts.onConfirm === 'function') {
          opts.onConfirm(fresh, { picked: picked.slice() })
        }
        return
      }
      var tabBtn = e.target.closest('[data-clinical-tab]')
      if (tabBtn) {
        activeTab = tabBtn.getAttribute('data-clinical-tab')
        reportId = ''
        paint()
        return
      }
      var unpickGroupBtn = e.target.closest('[data-clinical-unpick-group]')
      if (unpickGroupBtn) {
        var unpickKey = unpickGroupBtn.getAttribute('data-clinical-unpick-group')
        if (global.HyWidgets && global.HyWidgets.confirmDanger) {
          global.HyWidgets.confirmDanger('移除', '该组已选项目', function () {
            unpickGroup(unpickKey)
            paint()
          })
        } else {
          unpickGroup(unpickKey)
          paint()
        }
        return
      }
      var selectAllBtn = e.target.closest('[data-clinical-select-all]')
      if (selectAllBtn) {
        e.preventDefault()
        e.stopPropagation()
        toggleSelectAll(selectAllBtn.getAttribute('data-clinical-select-all'))
        paint()
        return
      }
      var reportBtn = e.target.closest('[data-clinical-report]')
      if (reportBtn) {
        reportId = reportBtn.getAttribute('data-clinical-report')
        paint()
        return
      }
      var labRow = e.target.closest('[data-clinical-lab]')
      if (labRow) {
        togglePick({
          id: labRow.getAttribute('data-clinical-lab'),
          text: labRow.getAttribute('data-clinical-text'),
        })
        paint()
        return
      }
      var scaleRow = e.target.closest('[data-clinical-scale]')
      if (scaleRow) {
        togglePick({
          id: scaleRow.getAttribute('data-clinical-scale'),
          text: scaleRow.getAttribute('data-clinical-text'),
        })
        paint()
        return
      }
      var pickBtn = e.target.closest('[data-clinical-pick]')
      if (pickBtn) {
        var item = resolvePickId(pickBtn.getAttribute('data-clinical-pick'))
        if (item) togglePick(item)
        paint()
      }
    }
  }

  global.ClinicalPickerUI = {
    open: open,
  }
})(window)
