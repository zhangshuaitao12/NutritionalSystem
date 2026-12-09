;(function () {
  var COLLAPSE_KEY = 'hy-sider-collapsed'
  var OPEN_KEY = 'hy-menu-open'
  var TABS_KEY = 'hy-opened-tabs'
  var DEFAULT_TAB = { page: 'workbench', title: '工作站', href: 'index.html' }

  /** 原型登录会话（后续对接真实登录时替换） */
  var HySession = {
    userName: '演示',
    roleLabel: '营养师',
    dept: '营养科',
    displayName: function () {
      return this.roleLabel + '·' + this.userName
    },
  }
  window.HySession = HySession

  function qs(sel, el) {
    return (el || document).querySelector(sel)
  }

  function getOpenKeys() {
    try {
      return JSON.parse(localStorage.getItem(OPEN_KEY) || '[]')
    } catch (e) {
      return []
    }
  }

  function setOpenKeys(keys) {
    localStorage.setItem(OPEN_KEY, JSON.stringify(keys))
  }

  function currentPage() {
    return document.body.getAttribute('data-page') || ''
  }

  function currentFile() {
    var path = location.pathname || ''
    var name = path.split('/').pop() || 'index.html'
    if (!name || name.indexOf('.html') < 0) name = 'index.html'
    return name + (location.search || '')
  }

  function isPatientDetail() {
    return /patient-detail\.html/i.test(location.pathname + location.href)
  }

  function findMenuByPage(page) {
    var groups = window.menuGroups || []
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i]
      if (g.page === page) return { group: g, item: g }
      var children = g.children || []
      for (var j = 0; j < children.length; j++) {
        if (children[j].page === page) return { group: g, item: children[j] }
      }
    }
    return null
  }

  function getTabs() {
    try {
      var list = JSON.parse(localStorage.getItem(TABS_KEY) || 'null')
      if (!list || !list.length) return [Object.assign({}, DEFAULT_TAB)]
      return list
    } catch (e) {
      return [Object.assign({}, DEFAULT_TAB)]
    }
  }

  function setTabs(list) {
    if (!list.length) list = [Object.assign({}, DEFAULT_TAB)]
    localStorage.setItem(TABS_KEY, JSON.stringify(list))
  }

  function ensureCurrentTab() {
    var page = currentPage()
    var tabs = getTabs()

    // 患者详情：归入「在院患者」标签，不单独开页签
    if (isPatientDetail()) {
      page = 'patients-in'
      document.body.setAttribute('data-page', 'patients-in')
      if (!tabs.some(function (t) {
        return t.page === 'patients-in'
      })) {
        tabs.push({ page: 'patients-in', title: '在院患者', href: 'patients-in.html' })
        setTabs(tabs)
      }
      var hitIn = findMenuByPage('patients-in')
      if (hitIn && hitIn.group && hitIn.group.children) {
        var keys = getOpenKeys()
        if (keys.indexOf(hitIn.group.key) < 0) {
          keys.push(hitIn.group.key)
          setOpenKeys(keys)
        }
      }
      return tabs
    }

    if (!page || page === 'placeholder') {
      // placeholder 已在页内改写 data-page；若仍为空则用文件名
      page = currentPage() || 'workbench'
    }

    var hit = findMenuByPage(page)
    var title = hit ? hit.item.title : (document.getElementById('ph-title') || {}).textContent
    if (!title) {
      title = (document.title || '').split('·')[0].trim() || '页面'
    }
    // 工作站菜单标题是「工作站」
    if (page === 'workbench') title = '工作站'

    var href = hit && hit.item.href ? hit.item.href : currentFile()
    // 占位页带 title 参数时保留完整 href
    if (/placeholder\.html/i.test(href) === false && /placeholder\.html/i.test(currentFile())) {
      href = currentFile()
    }

    if (!tabs.some(function (t) {
      return t.page === page
    })) {
      tabs.push({ page: page, title: title, href: href })
      setTabs(tabs)
    } else {
      // 更新 href（例如占位页 query）
      tabs = tabs.map(function (t) {
        if (t.page === page) return { page: page, title: title || t.title, href: href || t.href }
        return t
      })
      setTabs(tabs)
    }

    return tabs
  }

  /** 进入当前页时展开所属一级菜单（仅调用方主动触发，不在每次渲染时强制） */
  function ensureActiveMenuOpen() {
    var hit = findMenuByPage(currentPage())
    if (!hit || !hit.group || !hit.group.children) return
    var openKeys = getOpenKeys()
    if (openKeys.indexOf(hit.group.key) < 0) {
      openKeys.push(hit.group.key)
      setOpenKeys(openKeys)
    }
  }

  function isGroupActive(group) {
    var page = currentPage()
    if (group.page === page) return true
    return (group.children || []).some(function (c) {
      return c.page === page
    })
  }

  function renderNav() {
    var openKeys = getOpenKeys()
    var page = currentPage()
    var html = ''

    window.menuGroups.forEach(function (group) {
      var activeGroup = isGroupActive(group)
      /* 展开态只听 openKeys；选中分组勿在此强制展开，否则无法收起 */
      var opened = openKeys.indexOf(group.key) >= 0

      if (group.children) {
        html +=
          '<div class="menu-group' +
          (activeGroup ? ' has-active' : '') +
          '" data-key="' +
          group.key +
          '">'
        html +=
          '<button type="button" class="menu-item menu-item--group' +
          (activeGroup ? ' has-active' : '') +
          '" data-toggle="' +
          group.key +
          '">'
        html += '<span class="menu-icon">' + window.hyIcon(group.icon, 16) + '</span>'
        html += '<span class="menu-title">' + group.title + '</span>'
        if (group.badge) html += '<span class="menu-badge">' + group.badge + '</span>'
        html +=
          '<span class="menu-arrow' +
          (opened ? ' open' : '') +
          '">' +
          window.hyIcon('chevronDown', 14) +
          '</span>'
        html += '</button>'
        html += '<div class="submenu" style="display:' + (opened ? 'block' : 'none') + '">'
        html += '<div class="submenu-pop-title">' + group.title + '</div>'
        group.children.forEach(function (child) {
          html +=
            '<a class="submenu-item' +
            (child.page === page ? ' is-active' : '') +
            '" href="' +
            child.href +
            '">' +
            child.title +
            '</a>'
        })
        html += '</div></div>'
      } else {
        html +=
          '<a class="menu-item' +
          (group.page === page ? ' is-active' : '') +
          '" href="' +
          group.href +
          '" data-menu-tip="' +
          group.title +
          '">'
        html += '<span class="menu-icon">' + window.hyIcon(group.icon, 16) + '</span>'
        html += '<span class="menu-title">' + group.title + '</span>'
        html += '</a>'
      }
    })

    setOpenKeys(openKeys)
    return html
  }

  function renderTabs(wrap) {
    var tabs = ensureCurrentTab()
    var active = currentPage()
    var bar = qs('#tabbar', wrap)
    if (!bar) return

    bar.innerHTML = tabs
      .map(function (tab) {
        return (
          '<button type="button" class="tab' +
          (tab.page === active ? ' is-active' : '') +
          '" data-tab-href="' +
          tab.href +
          '" data-tab-page="' +
          tab.page +
          '">' +
          '<span>' +
          tab.title +
          '</span>' +
          '<i class="tab-close" data-tab-close="' +
          tab.page +
          '" data-tip="关闭">' +
          window.hyIcon('close', 12) +
          '</i>' +
          '</button>'
        )
      })
      .join('')
  }

  function closeTab(page) {
    var tabs = getTabs()
    var idx = -1
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].page === page) {
        idx = i
        break
      }
    }
    if (idx < 0) return
    var closingActive = tabs[idx].page === currentPage()
    tabs.splice(idx, 1)
    if (!tabs.length) {
      setTabs([Object.assign({}, DEFAULT_TAB)])
      location.href = DEFAULT_TAB.href
      return
    }
    setTabs(tabs)
    if (closingActive) {
      var next = tabs[Math.max(0, idx - 1)]
      location.href = next.href
    } else {
      renderTabs(qs('.layout'))
    }
  }

  function syncCollapsedLeafTips(wrap) {
    var collapsed = wrap.classList.contains('is-collapsed')
    var items = wrap.querySelectorAll('#sider-nav .menu-item[data-menu-tip]')
    for (var i = 0; i < items.length; i++) {
      if (collapsed) items[i].setAttribute('data-tip', items[i].getAttribute('data-menu-tip'))
      else items[i].removeAttribute('data-tip')
    }
  }

  function mount() {
    var pageRoot = qs('#page-root')
    if (!pageRoot) return

    var collapsed = localStorage.getItem(COLLAPSE_KEY) === '1'
    var wrap = document.createElement('div')
    wrap.className = 'layout' + (collapsed ? ' is-collapsed' : '')
    wrap.innerHTML =
      '<aside class="sider">' +
      '<div class="sider__brand">' +
      '<div class="logo">华</div>' +
      '<div class="brand-text"><strong>华医汇宇</strong><span>智能营养诊疗</span></div>' +
      '</div>' +
      '<nav class="sider__nav" id="sider-nav"></nav>' +
      '</aside>' +
      '<div class="main">' +
      '<header class="header">' +
      '<button type="button" class="header__fold" id="sider-fold" data-tip="' +
      (collapsed ? '展开菜单' : '收起菜单') +
      '">' +
      window.hyIcon(collapsed ? 'menuUnfold' : 'menuFold', 16) +
      '</button>' +
      '<div class="header__right">' +
      '<button class="icon-btn" type="button" data-tip="消息">' +
      window.hyIcon('bell', 16) +
      '<em class="dot">3</em></button>' +
      '<button class="ai-btn" type="button" data-tip="智能助手">' +
      window.hyIcon('ai', 14) +
      ' 智能助手</button>' +
      '<div class="search">' +
      window.hyIcon('search', 14) +
      '<input placeholder="搜索患者 / 医嘱" /><kbd>Ctrl K</kbd></div>' +
      '<button class="dept-btn" type="button" data-tip="切换科室">当前科室：' +
      HySession.dept +
      ' ' +
      window.hyIcon('chevronDown', 14) +
      '</button>' +
      '<div class="user"><span class="avatar">' +
      window.hyIcon('user', 14) +
      '</span><span>' +
      HySession.displayName() +
      '</span></div>' +
      '</div></header>' +
      '<div class="tabbar" id="tabbar"></div>' +
      '<section class="content" id="shell-content"></section>' +
      '</div>'

    var content = pageRoot
    pageRoot.parentNode.insertBefore(wrap, pageRoot)
    qs('#shell-content', wrap).appendChild(content)
    content.removeAttribute('id')
    content.classList.add('page')

    /* 进入页面时展开当前分组；之后用户可手动收起，renderNav 不再强制展开 */
    ensureCurrentTab()
    ensureActiveMenuOpen()
    qs('#sider-nav', wrap).innerHTML = renderNav()
    syncCollapsedLeafTips(wrap)
    renderTabs(wrap)

    qs('#sider-fold', wrap).addEventListener('click', function () {
      var next = !wrap.classList.contains('is-collapsed')
      wrap.classList.toggle('is-collapsed', next)
      localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0')
      this.innerHTML = window.hyIcon(next ? 'menuUnfold' : 'menuFold', 16)
      this.setAttribute('data-tip', next ? '展开菜单' : '收起菜单')
      syncCollapsedLeafTips(wrap)
    })

    qs('#sider-nav', wrap).addEventListener('click', function (e) {
      var btn = e.target.closest('[data-toggle]')
      if (!btn) return
      // 收起态：悬停展示二级，不切换展开
      if (wrap.classList.contains('is-collapsed')) {
        e.preventDefault()
        return
      }
      var key = btn.getAttribute('data-toggle')
      var keys = getOpenKeys()
      var idx = keys.indexOf(key)
      if (idx >= 0) keys.splice(idx, 1)
      else keys.push(key)
      setOpenKeys(keys)
      qs('#sider-nav', wrap).innerHTML = renderNav()
      syncCollapsedLeafTips(wrap)
      if (window.HyWidgets && window.HyWidgets.upgradeTitleTips) {
        window.HyWidgets.upgradeTitleTips(qs('#sider-nav', wrap))
      }
    })

    qs('#tabbar', wrap).addEventListener('click', function (e) {
      var closer = e.target.closest('[data-tab-close]')
      if (closer) {
        e.preventDefault()
        e.stopPropagation()
        closeTab(closer.getAttribute('data-tab-close'))
        return
      }
      var tab = e.target.closest('[data-tab-href]')
      if (!tab) return
      var href = tab.getAttribute('data-tab-href')
      if (href) location.href = href
    })

    if (window.HyWidgets && window.HyWidgets.upgradeTitleTips) {
      window.HyWidgets.upgradeTitleTips(wrap)
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount)
  } else {
    mount()
  }
})()
