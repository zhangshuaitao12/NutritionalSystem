/**
 * 系统共用：存为模板 / 引入模板弹框
 * - 存为：分类 + 名称 + 描述，底栏 取消 / 确定
 * - 引入：左 个人/公共 + 搜索 + 分类树；右 名称/描述/内容预览；底栏 取消 / 不要覆盖引入 / 确定
 */
;(function (global) {
  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) global.HyWidgets.toast(msg, type || 'info')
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
    var el = document.getElementById(id)
    if (!el) {
      el = document.createElement('div')
      el.id = id
      document.body.appendChild(el)
    }
    el.className = 'hy-modal thr-modal'
    return el
  }

  function closeModal(modal) {
    if (modal) modal.hidden = true
  }

  function closeIconHtml() {
    return global.hyIcon ? global.hyIcon('close', 16) : '×'
  }

  function chevronHtml() {
    return global.hyIcon ? global.hyIcon('chevronDown', 14) : '▾'
  }

  function getSelectValue(id) {
    if (global.HyWidgets && global.HyWidgets.getValue) {
      var v = global.HyWidgets.getValue(id)
      if (v !== '' && v != null) return v
    }
    var el = document.getElementById(id)
    return (el && el.getAttribute('data-value')) || ''
  }

  /** 右侧标准预览：名称 + 描述 + 可选元信息 + 内容块 */
  function renderDetailShell(opts) {
    opts = opts || {}
    if (!opts.name) {
      return '<div class="thr-tpl-empty">' + escapeHtml(opts.emptyText || '暂未选择模板') + '</div>'
    }
    var meta = opts.metaHtml || ''
    var body = opts.bodyHtml || ''
    return (
      '<div class="thr-tpl-detail">' +
      '<h4 class="thr-tpl-detail__title">' +
      escapeHtml(opts.name) +
      '</h4>' +
      '<div class="thr-tpl-detail__desc">模板描述：' +
      escapeHtml(opts.desc || '-') +
      '</div>' +
      meta +
      body +
      '</div>'
    )
  }

  function renderPreviewBlock(label, contentHtml) {
    return (
      '<div class="thr-tpl-preview-block">' +
      '<div class="thr-tpl-preview-block__label">' +
      escapeHtml(label) +
      '</div>' +
      '<div class="thr-tpl-preview-block__body">' +
      contentHtml +
      '</div></div>'
    )
  }

  /**
   * 存为模板
   * opts: modalId, title, categories[{value,label}|string], defaultCategory, defaultName,
   *       defaultDesc, nameMax, descMax, onConfirm({category,name,desc})
   */
  function openSave(opts) {
    var o = opts || {}
    var modal = ensureModal(o.modalId || 'hy-save-tpl-modal')
    var categories = (o.categories || []).map(function (c) {
      if (typeof c === 'string') return { value: c, label: c }
      return c
    })
    var catId = (o.modalId || 'hy-save-tpl') + '-category'
    var nameId = (o.modalId || 'hy-save-tpl') + '-name'
    var descId = (o.modalId || 'hy-save-tpl') + '-desc'
    var defaultCategory = o.defaultCategory || (categories[0] && categories[0].value) || ''
    var nameMax = o.nameMax || 40
    var descMax = o.descMax || 120

    modal.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">' +
      escapeHtml(o.title || '存为模板') +
      '</h3>' +
      '<button type="button" class="hy-modal__close" data-tpl-save-close aria-label="关闭">' +
      closeIconHtml() +
      '</button></div>' +
      '<div class="hy-modal__body thr-save-tpl-body">' +
      '<div class="hy-field">' +
      '<span class="hy-field__label"><span class="is-required">*</span>模板分类</span>' +
      '<div id="' +
      catId +
      '" data-hy-select data-placeholder="请选择模板分类" data-clearable="false" data-filterable="false" data-options="' +
      escapeAttr(JSON.stringify(categories)) +
      '"' +
      (defaultCategory ? ' data-value="' + escapeAttr(defaultCategory) + '"' : '') +
      '></div></div>' +
      '<div class="hy-field">' +
      '<span class="hy-field__label"><span class="is-required">*</span>模板名称</span>' +
      '<label class="hy-input hy-input--block"><input type="text" id="' +
      nameId +
      '" maxlength="' +
      nameMax +
      '" value="' +
      escapeAttr(o.defaultName || '') +
      '" placeholder="模板名称" /></label></div>' +
      '<div class="hy-field">' +
      '<span class="hy-field__label">模板描述</span>' +
      '<textarea class="hy-textarea" id="' +
      descId +
      '" rows="3" maxlength="' +
      descMax +
      '" placeholder="模板描述">' +
      escapeHtml(o.defaultDesc || '') +
      '</textarea>' +
      '</div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-tpl-save-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-tpl-save-ok>确定</button>' +
      '</div></div>'

    modal.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) global.HyWidgets.autoMount(modal)

    var nameInput = document.getElementById(nameId)
    var descInput = document.getElementById(descId)
    if (nameInput) {
      nameInput.focus()
      if (o.defaultName) nameInput.select()
    }

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-tpl-save-close]')) {
        closeModal(modal)
        return
      }
      if (!e.target.closest('[data-tpl-save-ok]')) return
      var category = getSelectValue(catId)
      var name = (nameInput && nameInput.value.trim()) || ''
      var desc = (descInput && descInput.value.trim()) || ''
      if (!category) {
        toast('请选择模板分类', 'warning')
        return
      }
      if (!name) {
        toast('请填写模板名称', 'warning')
        return
      }
      var ok = true
      if (typeof o.onConfirm === 'function') {
        ok = o.onConfirm({ category: category, name: name, desc: desc, modal: modal })
      }
      if (ok === false) return
      closeModal(modal)
    }
  }

  /**
   * 引入模板
   * opts:
   *  modalId, title,
   *  getList(scope) => [{id,name,category,desc?...}],
   *  getById(id),
   *  renderDetail(tpl) => html,
   *  matchKeyword?(tpl, kwLower) => bool,
   *  onImport(tpl, mode) // mode: 'merge' | 'replace'
   *  onAfterPick?(tpl),
   *  bindExtra?(modal, api) // api: { getPickedId, setPickedId, refreshMain, refreshSide, close, toast }
   */
  function openImport(opts) {
    var o = opts || {}
    var scope = 'public'
    var keyword = ''
    var pickedId = null
    var collapsedCats = {}
    var extraBound = false
    var modal = ensureModal(o.modalId || 'hy-import-tpl-modal')
    var treeId = (o.modalId || 'hy-import-tpl') + '-tree'
    var mainId = (o.modalId || 'hy-import-tpl') + '-main'
    var kwId = (o.modalId || 'hy-import-tpl') + '-kw'
    var chevron = chevronHtml()

    function scopeCount(s) {
      return (o.getList(s) || []).length
    }

    function filteredList() {
      var list = o.getList(scope) || []
      var kw = String(keyword || '').trim().toLowerCase()
      if (!kw) return list
      return list.filter(function (t) {
        if (typeof o.matchKeyword === 'function') return o.matchKeyword(t, kw)
        return (
          String(t.name || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.category || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.desc || '').toLowerCase().indexOf(kw) >= 0
        )
      })
    }

    function paintSide() {
      var list = filteredList()
      var cats = {}
      list.forEach(function (t) {
        var c = t.category || '其他'
        if (!cats[c]) cats[c] = []
        cats[c].push(t)
      })
      var keys = Object.keys(cats)
      if (!keys.length) return '<div class="thr-tpl-side-empty">暂无匹配模板</div>'
      return (
        '<div class="thr-tpl-tree-list">' +
        keys
          .map(function (c) {
            var collapsed = !!collapsedCats[c]
            return (
              '<div class="thr-tpl-node' +
              (collapsed ? ' is-collapsed' : '') +
              '">' +
              '<button type="button" class="thr-tpl-node__branch" data-tpl-import-toggle="' +
              escapeAttr(c) +
              '">' +
              '<span class="thr-tpl-node__arrow">' +
              chevron +
              '</span>' +
              '<span class="thr-tpl-node__label">' +
              escapeHtml(c) +
              '</span>' +
              '<b class="thr-tpl-node__count">' +
              cats[c].length +
              '</b></button>' +
              '<div class="thr-tpl-node__children">' +
              cats[c]
                .map(function (t) {
                  return (
                    '<button type="button" class="thr-tpl-item' +
                    (pickedId === t.id ? ' is-active' : '') +
                    '" data-tpl-import-pick="' +
                    escapeAttr(t.id) +
                    '">' +
                    escapeHtml(t.name) +
                    '</button>'
                  )
                })
                .join('') +
              '</div></div>'
            )
          })
          .join('') +
        '</div>'
      )
    }

    function ensurePick(list) {
      if (pickedId && list.some(function (t) { return t.id === pickedId })) return
      pickedId = list.length ? list[0].id : null
      if (typeof o.onAfterPick === 'function') {
        o.onAfterPick(pickedId ? o.getById(pickedId) : null)
      }
    }

    function paintMain() {
      var main = document.getElementById(mainId)
      if (!main) return
      var tpl = pickedId ? o.getById(pickedId) : null
      main.innerHTML = o.renderDetail(tpl)
    }

    function paintSideOnly() {
      var tree = document.getElementById(treeId)
      if (tree) tree.innerHTML = paintSide()
    }

    function api() {
      return {
        getPickedId: function () {
          return pickedId
        },
        setPickedId: function (id) {
          pickedId = id
        },
        refreshMain: paintMain,
        refreshSide: paintSideOnly,
        close: function () {
          closeModal(modal)
        },
        toast: toast,
        getModal: function () {
          return modal
        },
      }
    }

    function paint() {
      var list = filteredList()
      ensurePick(list)
      modal.innerHTML =
        '<div class="hy-modal__dialog thr-tpl-dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">' +
        escapeHtml(o.title || '引入模板') +
        '</h3>' +
        '<button type="button" class="hy-modal__close" data-tpl-import-close aria-label="关闭">' +
        closeIconHtml() +
        '</button></div>' +
        '<div class="hy-modal__body thr-tpl-body">' +
        '<aside class="thr-tpl-side">' +
        '<div class="stats thr-tpl-filter">' +
        '<button type="button" class="stat' +
        (scope === 'personal' ? ' is-active' : '') +
        '" data-tpl-import-scope="personal">个人 <b>' +
        scopeCount('personal') +
        '</b></button>' +
        '<button type="button" class="stat' +
        (scope === 'public' ? ' is-active' : '') +
        '" data-tpl-import-scope="public">公共 <b>' +
        scopeCount('public') +
        '</b></button></div>' +
        '<label class="hy-input hy-input--block thr-tpl-search"><input id="' +
        kwId +
        '" type="search" placeholder="搜索模板" value="' +
        escapeAttr(keyword) +
        '" /></label>' +
        '<div class="thr-tpl-tree" id="' +
        treeId +
        '">' +
        paintSide() +
        '</div></aside>' +
        '<div class="thr-tpl-main" id="' +
        mainId +
        '"></div></div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-tpl-import-close>取消</button>' +
        '<button type="button" class="hy-btn hy-btn--secondary" data-tpl-import-mode="merge">不要覆盖引入</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-tpl-import-mode="replace">确定</button>' +
        '</div></div>'
      modal.hidden = false
      paintMain()

      var kwInput = document.getElementById(kwId)
      if (kwInput) {
        kwInput.oninput = function () {
          keyword = kwInput.value || ''
          var next = filteredList()
          ensurePick(next)
          paintSideOnly()
          paintMain()
        }
      }

      if (!extraBound && typeof o.bindExtra === 'function') {
        extraBound = true
        o.bindExtra(modal, api())
      }
    }

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-tpl-import-close]')) {
        closeModal(modal)
        return
      }
      var sc = e.target.closest('[data-tpl-import-scope]')
      if (sc) {
        scope = sc.getAttribute('data-tpl-import-scope')
        keyword = ''
        pickedId = null
        collapsedCats = {}
        paint()
        return
      }
      var toggle = e.target.closest('[data-tpl-import-toggle]')
      if (toggle) {
        var cat = toggle.getAttribute('data-tpl-import-toggle')
        collapsedCats[cat] = !collapsedCats[cat]
        paintSideOnly()
        return
      }
      var pick = e.target.closest('[data-tpl-import-pick]')
      if (pick) {
        pickedId = pick.getAttribute('data-tpl-import-pick')
        if (typeof o.onAfterPick === 'function') {
          o.onAfterPick(o.getById(pickedId))
        }
        modal.querySelectorAll('.thr-tpl-item').forEach(function (el) {
          el.classList.toggle(
            'is-active',
            el.getAttribute('data-tpl-import-pick') === pickedId,
          )
        })
        paintMain()
        return
      }
      var imp = e.target.closest('[data-tpl-import-mode]')
      if (imp) {
        if (!pickedId) {
          toast('请先选择模板', 'warning')
          return
        }
        var tpl = o.getById(pickedId)
        if (!tpl) {
          toast('请先选择模板', 'warning')
          return
        }
        var mode = imp.getAttribute('data-tpl-import-mode') || 'replace'
        var result
        if (typeof o.onImport === 'function') {
          result = o.onImport(tpl, mode)
        }
        if (result === false) return
        closeModal(modal)
      }
    }

    paint()
    return api()
  }

  global.TplModalUI = {
    openSave: openSave,
    openImport: openImport,
    renderDetailShell: renderDetailShell,
    renderPreviewBlock: renderPreviewBlock,
    escapeHtml: escapeHtml,
    escapeAttr: escapeAttr,
  }
})(window)
