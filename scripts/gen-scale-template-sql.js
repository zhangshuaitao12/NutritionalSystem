const fs = require('fs')
const path = require('path')

const SCALE_DIR = path.join(__dirname, '..', 'server', 'src', 'main', 'resources', 'scales')
const files = fs.readdirSync(SCALE_DIR).filter((f) => f.endsWith('.json'))

function esc(s) {
  return String(s || '').replace(/'/g, "''")
}

const values = []
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(SCALE_DIR, f), 'utf8'))
  const id = (j.bizType === 'screening' ? 'sc-' : 'as-') + j.code.replace(/[^a-z0-9-]/gi, '-')
  values.push(`(
  '${id}', '${esc(j.code)}', '${esc(j.name)}', '${esc(j.fullName || j.name)}',
  '${esc(j.category)}', '${esc(j.version)}', '${esc(j.refSource)}', '${esc(j.description)}',
  '${j.bizType}', '${esc(j.scoreUnit || '分')}', 1, ${j.needAnthropometry ? 1 : 0}, 'prod'
)`)
}

const sql = `-- M04：全量量表目录（对齐 1216 定稿 9+8）
USE nutritional_system;

INSERT INTO scale_template (
  id, code, name, full_name, category, version, ref_source, description,
  biz_type, score_unit, enabled, need_anthropometry, content_tier
) VALUES
${values.join(',\n')}
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  full_name = VALUES(full_name),
  category = VALUES(category),
  version = VALUES(version),
  ref_source = VALUES(ref_source),
  description = VALUES(description),
  biz_type = VALUES(biz_type),
  score_unit = VALUES(score_unit),
  enabled = VALUES(enabled),
  need_anthropometry = VALUES(need_anthropometry),
  content_tier = VALUES(content_tier);
`

const out = path.join(__dirname, '..', 'sql', 'clinic_026_scales_full_catalog.sql')
fs.writeFileSync(out, sql, 'utf8')
console.log('wrote', out, values.length, 'rows')