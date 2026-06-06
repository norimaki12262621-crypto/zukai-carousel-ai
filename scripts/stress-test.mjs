import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import Module from 'node:module'

const root = process.cwd()
const cache = new Map()
const requestedCount = Number(process.argv[2] ?? 100)

function loadTs(relativePath) {
  const filename = path.join(root, relativePath)
  if (cache.has(filename)) return cache.get(filename).exports
  const source = fs.readFileSync(filename, 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText
  const mod = new Module(filename)
  cache.set(filename, mod)
  mod.filename = filename
  mod.paths = Module._nodeModulePaths(path.dirname(filename))
  const originalRequire = mod.require.bind(mod)
  mod.require = (request) => {
    if (request === '@/lib/generatePrompt') return loadTs('lib/generatePrompt.ts')
    if (request === '@/lib/templates') return loadTs('lib/templates/index.ts')
    if (request === '@/lib/specifications') return loadTs('lib/specifications/index.ts')
    if (request === '@/lib/slotSchemas') return loadTs('lib/slotSchemas.ts')
    if (request === '@/lib/slotGenerator') return loadTs('lib/slotGenerator.ts')
    if (request === '@/lib/titleKnowledge') return loadTs('lib/titleKnowledge.ts')
    if (request === '@/lib/structureAnalyzer') return loadTs('lib/structureAnalyzer.ts')
    if (request.startsWith('./')) return loadTs(path.join(path.dirname(relativePath), request) + '.ts')
    return originalRequire(request)
  }
  mod._compile(output, filename)
  return mod.exports
}

const { RECOMMENDED_FORMAT, detectFigureTypes, generatePrompt, generateTitleIdeas } = loadTs('lib/generatePrompt.ts')
const { validateSlotPrompt } = loadTs('lib/slotSchemas.ts')

function loadStressThemes() {
  const filename = path.join(root, 'data/stress-themes.json')
  const groups = JSON.parse(fs.readFileSync(filename, 'utf8'))
  return Object.fromEntries(groups.map((group) => [group.category, group.themes]))
}

function buildThemes(count) {
  const source = loadStressThemes()
  const categories = Object.keys(source)
  const themes = []
  let round = 0
  while (themes.length < count) {
    for (const category of categories) {
      const list = source[category]
      themes.push({ category, theme: list[round % list.length] })
      if (themes.length >= count) break
    }
    round += 1
  }
  return themes
}

function extractSection(prompt, label) {
  const start = prompt.indexOf(label)
  if (start < 0) return ''
  const rest = prompt.slice(start + label.length)
  const next = rest.search(/\n\n[^\n]{0,8}縲/)
  return (next >= 0 ? rest.slice(0, next) : rest).trim()
}

function extractTitles(prompt) {
  return prompt.split('\n')
    .map((line) => line.match(/^\d+\.\s*(.+)$/)?.[1]?.trim())
    .filter(Boolean)
}

function hasNumber(text) {
  return /[0-9０-９一二三四五六七八九十]|STEP|TOP/.test(text)
}

function hasEmotionHook(text) {
  return /迷わ|後悔|見落と|失敗|やりがち|不安|安心|損|伸びない|選んでよかった|今日から|霑ｷ繧楯|隕玖誠縺ｨ|螟ｱ謨|莨ｸ縺ｳ縺ｪ/.test(text)
}

function hasBenefit(text) {
  return /わかる|理解|見える|できる|伸ばす|時短|収益|売上|成果|準備|選び方|ロードマップ|チェック|おすすめ|改善|防ぐ|蜿守寢|螢ｲ荳|謌先棡|謾ｹ蝟|髦ｲ縺/.test(text)
}

function titleLengthOk(text) {
  return [...text].length <= 20
}

const TYPE_MARKERS = {
  compare: ['比較軸', 'A', 'B', '豈碑ｼ・ｻｸ'],
  checklist: ['□', '完了', '2〜4項目', '笆｡', '螳御ｺ'],
  ngok: ['NG', 'OK'],
  mindmap: ['中央テーマ', '5〜7項目', '荳ｭ螟ｮ'],
  roadmap: ['START', 'GOAL', 'STEP'],
  ranking: ['順位', 'おすすめ理由', '向いている人', '鬆・ｽ', '縺翫☆縺吶ａ逅'],
  revenue: ['集客', 'クリック', '成約', '報酬', '収益', '髮・ｮ｢', '繧ｯ繝ｪ繝・け', '謌千ｴ', '蝣ｱ驟ｬ', '蜿守寢'],
  snsflow: ['投稿', 'プロフィール', 'リンク', '商品ページ', '購入', '謚慕ｨｿ'],
  improvement: ['原因', '改善策', '期待できる変化', '蜴溷屏', '謾ｹ蝟・ｭ', '譛溷ｾ・〒縺阪ｋ螟牙喧'],
  timeline: ['期間', '行動', '完了条件', '譛滄俣', '陦悟虚'],
}

function scorePrompt({ theme, category, type, format, prompt }) {
  const titles = extractTitles(prompt)
  const bestTitle = titles[0] ?? generateTitleIdeas(theme, type)[0] ?? ''
  const all = `${prompt}\n${bestTitle}`
  const reasons = []
  let score = 0
  const schemaValidation = validateSlotPrompt(type, prompt)

  if (hasNumber(bestTitle)) score += 10
  else reasons.push('数字不足')
  if (hasEmotionHook(bestTitle)) score += 10
  else reasons.push('タイトル弱い')
  if (hasBenefit(bestTitle)) score += 10
  else reasons.push('ベネフィット不足')
  if (titleLengthOk(bestTitle)) score += 5
  else reasons.push('タイトルが20文字超過')

  const markers = TYPE_MARKERS[type] ?? []
  const markerHits = markers.filter((marker) => all.includes(marker)).length
  if (markerHits >= Math.min(2, markers.length)) score += 20
  else reasons.push(type === 'roadmap' ? 'STEP不足' : type === 'compare' ? '比較軸不足' : '型仕様不足')

  const dense = /3〜|3縲・|4〜|4縲・|5〜|5縲・|2〜|2縲・|1スライド|1繧ｹ繝ｩ繧､繝・|1ブロック|1繝悶Ο繝・け/.test(all)
  if (dense) score += 10
  else reasons.push('情報量の制限不足')

  if (/矢印|視線誘導|左から右|上から下|流れ|導線|→|豬√ｌ|蟆守ｷ/.test(all)) score += 10
  else reasons.push('視線誘導不足')

  if (/保存|見落と|チェック|再確認|比較|選ぶ|注意点|完了条件|全体像|菫晏ｭ|隕玖誠|繝√ぉ繝・け/.test(all)) score += 10
  else reasons.push('保存要素不足')

  if (type === 'compare' || /比較|選び方|vs|VS|違い|ランキング|順位|豈碑ｼ|鬆・ｽ/.test(`${theme}\n${all}`)) score += 5
  else reasons.push('比較しやすさ不足')

  if (/CTA|次に取る行動|今日から|始める|最初に|完了条件|次の流れ|行動|谺｡|陦悟虚/.test(all)) score += 10
  else reasons.push('行動したくなる要素不足')

  if (!schemaValidation.passed) reasons.push('schema validation不足')

  return { category, theme, type, format, title: bestTitle, score, status: score < 70 || !schemaValidation.passed ? 'FAIL' : 'PASS', reasons, schemaValidation }
}

function average(items) {
  return items.length ? items.reduce((sum, item) => sum + item.score, 0) / items.length : 0
}

function averageBy(results, key) {
  const grouped = new Map()
  for (const result of results) grouped.set(result[key], [...(grouped.get(result[key]) ?? []), result])
  return [...grouped.entries()].map(([name, items]) => ({ name, average: average(items), count: items.length })).sort((a, b) => b.average - a.average || String(a.name).localeCompare(String(b.name), 'ja'))
}

function escapeTable(value) {
  return String(value).replaceAll('|', '\\|').replaceAll('\n', '<br>')
}

function countReasons(results) {
  const counts = new Map()
  for (const result of results) for (const reason of result.reasons) counts.set(reason, (counts.get(reason) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
}

function buildReport(results) {
  const totalAverage = average(results)
  const top10 = [...results].sort((a, b) => b.score - a.score).slice(0, 10)
  const worst10 = [...results].sort((a, b) => a.score - b.score).slice(0, 10)
  const categoryAverages = averageBy(results, 'category')
  const typeAverages = averageBy(results, 'type')
  const failed = results.filter((result) => result.status === 'FAIL')
  const topIssues = countReasons(results)
  const lines = ['# 図解プロンプト品質ストレステスト', '', `生成日時: ${new Date().toISOString()}`, `総テーマ数: ${results.length}`, `平均点: ${totalAverage.toFixed(1)}`, `FAIL: ${failed.length}`, '', '## 最高点TOP10', '', '| 順位 | 点数 | カテゴリ | テーマ | 型 | タイトル |', '| --- | --- | --- | --- | --- | --- |']
  top10.forEach((result, index) => lines.push(`| ${index + 1} | ${result.score} | ${escapeTable(result.category)} | ${escapeTable(result.theme)} | ${result.type} | ${escapeTable(result.title)} |`))
  lines.push('', '## 最低点TOP10', '', '| 順位 | 点数 | カテゴリ | テーマ | 型 | FAIL理由 |', '| --- | --- | --- | --- | --- | --- |')
  worst10.forEach((result, index) => lines.push(`| ${index + 1} | ${result.score} | ${escapeTable(result.category)} | ${escapeTable(result.theme)} | ${result.type} | ${escapeTable(result.reasons.join(' / ') || '-')} |`))
  lines.push('', '## カテゴリ別平均', '', '| カテゴリ | 平均点 | 件数 |', '| --- | --- | --- |')
  categoryAverages.forEach((item) => lines.push(`| ${escapeTable(item.name)} | ${item.average.toFixed(1)} | ${item.count} |`))
  lines.push('', '## 型別平均', '', '| 型 | 平均点 | 件数 |', '| --- | --- | --- |')
  typeAverages.forEach((item) => lines.push(`| ${item.name} | ${item.average.toFixed(1)} | ${item.count} |`))
  lines.push('', '## FAIL一覧', '', '| 点数 | カテゴリ | テーマ | 型 | FAIL理由 |', '| --- | --- | --- | --- | --- |')
  if (failed.length === 0) lines.push('| - | - | - | - | FAILなし |')
  else failed.forEach((result) => lines.push(`| ${result.score} | ${escapeTable(result.category)} | ${escapeTable(result.theme)} | ${result.type} | ${escapeTable(result.reasons.join(' / '))} |`))
  lines.push('', '## 次に改善すべきTOP5', '')
  if (topIssues.length === 0) lines.push('現時点で大きな改善項目はありません。')
  else topIssues.forEach(([reason, count], index) => lines.push(`${index + 1}. ${reason}（${count}件）`))
  return { markdown: `${lines.join('\n')}\n`, summary: { totalAverage, top10, worst10, categoryAverages, typeAverages, failed, topIssues } }
}

const themes = buildThemes(requestedCount)
const results = themes.map(({ category, theme }) => {
  const type = detectFigureTypes(theme)[0].type
  const format = RECOMMENDED_FORMAT[type]
  const prompt = generatePrompt({ theme, figureType: type, outputFormat: format })
  return scorePrompt({ theme, category, type, format, prompt })
})

const { markdown, summary } = buildReport(results)
const reportPath = path.join(root, 'report-stress.md')
fs.writeFileSync(reportPath, markdown, 'utf8')
console.log(`Stress report: ${reportPath}`)
console.log(`Total: ${results.length}`)
console.log(`Average: ${summary.totalAverage.toFixed(1)}`)
console.log(`FAIL: ${summary.failed.length}`)
console.log(`TOP10: ${summary.top10.map((item) => `${item.theme}:${item.score}`).join(' / ')}`)
console.log(`WORST10: ${summary.worst10.map((item) => `${item.theme}:${item.score}`).join(' / ')}`)
console.log(`Improve TOP5: ${summary.topIssues.map(([reason, count]) => `${reason}:${count}`).join(' / ') || 'none'}`)
process.exitCode = summary.failed.length > 0 ? 1 : 0
