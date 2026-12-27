import { basisPlainText } from '@/utils/diagnosisBasis'

export const CLINICAL_TAB_LABELS = {
  basics: '基本信息',
  histories: '病史记录',
  screenings: '筛查记录',
  assessments: '评估记录',
  consults: '会诊记录',
  diagnoses: '营养诊断',
  labReports: '检验检查',
  settings: '营养设定'
}

function formatClinicalTimeLite(t) {
  const s = String(t == null ? '' : t).trim()
  if (!s) return ''
  const m = s.match(/(\d{2})?(\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/)
  if (!m) return s
  const yy = m[2]
  const mm = ('0' + m[3]).slice(-2)
  const dd = ('0' + m[4]).slice(-2)
  if (m[5] != null && m[6] != null) {
    return yy + '/' + mm + '/' + dd + ' ' + ('0' + m[5]).slice(-2) + ':' + m[6]
  }
  return yy + '/' + mm + '/' + dd
}

/**
 * @param {Array<{id,text,tab,groupKey?,groupTitle?,reportTitle?,reportTime?}>} picked
 * @param {string} existingHtml
 */
export function collectClinicalInsertTexts(picked, existingHtml) {
  const plainExisting = basisPlainText(existingHtml)
  const existingLines = {}
  plainExisting.split(/\n/).forEach((line) => {
    const t = String(line || '').trim()
    if (t) existingLines[t] = true
  })

  function isDuplicate(text) {
    if (!text) return true
    if (plainExisting.indexOf(text) >= 0 || String(existingHtml || '').indexOf(text) >= 0) return true
    const lines = text.split(/\n/)
    let hit = 0
    for (let i = 0; i < lines.length; i++) {
      const t = String(lines[i] || '').trim()
      if (t && existingLines[t]) hit++
    }
    return hit > 0 && hit >= Math.ceil(lines.length * 0.6)
  }

  const groups = []
  const map = {}
  ;(picked || []).forEach((p) => {
    const key = p.tab || 'other'
    if (!map[key]) {
      map[key] = {
        key,
        title: CLINICAL_TAB_LABELS[key] || p.groupTitle || '已选',
        items: []
      }
      groups.push(map[key])
    }
    map[key].items.push(p)
  })

  const fresh = []
  const seenText = {}

  groups.forEach((g) => {
    const subMap = {}
    const subList = []
    g.items.forEach((p) => {
      const sk = p.groupKey || p.id
      if (!subMap[sk]) {
        const gk = String(p.groupKey || '')
        subMap[sk] = {
          title: p.reportTitle || p.groupTitle || '',
          time: p.reportTime || '',
          kind: gk.indexOf('exam:') === 0 ? 'exam' : 'lab',
          items: []
        }
        subList.push(subMap[sk])
      }
      subMap[sk].items.push(p)
    })

    const parts = []
    subList.forEach((sub) => {
      const gk0 = String((sub.items[0] && sub.items[0].groupKey) || '')
      const isReportSub = gk0.indexOf('lab:') === 0 || gk0.indexOf('exam:') === 0
      const body = []
      sub.items.forEach((p) => {
        let text = String(p.text || '').trim()
        if (!text || seenText[text] || isDuplicate(text)) return
        seenText[text] = true
        if (isReportSub && sub.title) {
          const lines = text.split('\n')
          if (lines[0] === sub.title) {
            text = lines.slice(1).join('\n').trim()
          }
          text = text
            .split('\n')
            .filter((ln) => !/^(检验时间|检查时间)：/.test(String(ln || '').trim()))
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
      const chunk = []
      if (sub.title) chunk.push(sub.title)
      chunk.push(body.join('\n'))
      const timeStr = formatClinicalTimeLite(sub.time)
      if (timeStr) {
        chunk.push((sub.kind === 'exam' ? '检查时间：' : '检验时间：') + timeStr)
      }
      parts.push(chunk.join('\n'))
    })

    if (!parts.length) return
    const block = '【' + g.title + '】\n' + parts.join('\n\n')
    if (isDuplicate(block)) return
    fresh.push(block)
  })

  return fresh
}

export function formatSnippetTime(at) {
  return formatClinicalTimeLite(at)
}

export function isScaleRisk(row) {
  if (!row) return false
  if (row.risk === 'high' || row.risk === 'mid') return true
  const t = String(row.result || '')
  return /营养风险|高风险|营养不良|肌少症/.test(t)
}