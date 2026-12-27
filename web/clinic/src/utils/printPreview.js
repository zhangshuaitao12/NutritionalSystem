function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderFields(fields) {
  if (!fields || !fields.length) return ''
  return '<div class="fields">' + fields.map((f) => (
    '<div class="field"><em>' + escapeHtml(f.label) + '</em><span>' +
    (f.pre ? '<pre>' + escapeHtml(f.value) + '</pre>' : escapeHtml(f.value)) +
    '</span></div>'
  )).join('') + '</div>'
}

function renderTable(table) {
  if (!table || !table.columns || !table.rows) return ''
  const head = table.columns.map((c) => '<th>' + escapeHtml(c.label) + '</th>').join('')
  const body = table.rows.map((row) => (
    '<tr>' + table.columns.map((c) => '<td>' + escapeHtml(row[c.key]) + '</td>').join('') + '</tr>'
  )).join('')
  return '<table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>'
}

/**
 * 打开打印预览窗口（对齐原型演示打印）
 * @param {{ title: string, subtitle?: string, fields?: Array<{label:string,value:any,pre?:boolean}>, table?: {columns:Array<{key:string,label:string}>, rows:Array}, sections?: Array<{title?:string, fields?:any, table?:any, html?:string}> }} opts
 */
export function openPrintPreview(opts) {
  const title = (opts && opts.title) || '打印预览'
  const subtitle = (opts && opts.subtitle) || ''
  const sections = (opts && opts.sections) || []
  let bodyHtml = ''
  if (opts && (opts.fields || opts.table)) {
    bodyHtml += renderFields(opts.fields)
    bodyHtml += renderTable(opts.table)
  }
  sections.forEach((sec) => {
    if (sec.title) bodyHtml += '<h2>' + escapeHtml(sec.title) + '</h2>'
    if (sec.html) bodyHtml += sec.html
    bodyHtml += renderFields(sec.fields)
    bodyHtml += renderTable(sec.table)
  })

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; color: #1f1f1f; margin: 24px; font-size: 13px; }
  h1 { font-size: 18px; margin: 0 0 8px; color: #00a478; text-align: center; font-weight: 600; }
  .sub { color: #666; margin-bottom: 16px; font-size: 12px; text-align: center; }
  h2 { font-size: 14px; margin: 18px 0 8px; border-left: 3px solid #00a478; padding-left: 8px; }
  .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-bottom: 12px; }
  .field { display: flex; gap: 8px; padding: 4px 0; border-bottom: 1px dashed #e8e8e8; }
  .field em { font-style: normal; color: #888; min-width: 72px; flex: none; }
  .field span, .field pre { margin: 0; white-space: pre-wrap; line-height: 1.5; flex: 1; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #d9d9d9; padding: 6px 8px; text-align: left; font-size: 12px; }
  th { background: #f5f7f6; }
  .toolbar { margin-bottom: 16px; }
  .toolbar button { background: #00a478; color: #fff; border: 0; border-radius: 4px; padding: 6px 14px; cursor: pointer; }
  @media print { .toolbar { display: none; } body { margin: 12px; } }
</style></head><body>
  <div class="toolbar"><button onclick="window.print()">打印</button></div>
  <h1>${escapeHtml(title)}</h1>
  ${subtitle ? '<div class="sub">' + escapeHtml(subtitle) + '</div>' : ''}
  ${bodyHtml}
</body></html>`

  return openPrintHtmlDocument(html)
}

/** 用 Blob URL 打开 HTML（避免 noopener 导致 document.write 空白页） */
export function openPrintHtmlDocument(html) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank')
  if (!win) {
    URL.revokeObjectURL(url)
    return false
  }
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url)
    } catch (e) {
      /* ignore */
    }
  }, 120000)
  return true
}

/** 列表型打印：标题 + 表格 */
export function openPrintTable(title, columns, rows, subtitle) {
  return openPrintPreview({
    title,
    subtitle: subtitle || ('共 ' + (rows || []).length + ' 条'),
    table: { columns, rows }
  })
}
