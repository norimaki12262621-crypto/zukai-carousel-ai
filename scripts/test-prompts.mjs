import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import Module from 'node:module'

const root = process.cwd()
const cache = new Map()

function loadTs(relativePath) {
  const filename = path.join(root, relativePath)
  if (cache.has(filename)) return cache.get(filename).exports

  const source = fs.readFileSync(filename, 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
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
    if (request === '@/lib/batchDiagnosis') return loadTs('lib/batchDiagnosis.ts')
    if (request.startsWith('./')) {
      const target = path.join(path.dirname(relativePath), request) + '.ts'
      return loadTs(target)
    }
    return originalRequire(request)
  }
  mod._compile(output, filename)
  return mod.exports
}

function escapeTable(value) {
  return String(value).replaceAll('|', '\\|').replaceAll('\n', '<br>')
}

function loadJsonCases() {
  const filename = path.join(root, 'data/test-themes.json')
  if (!fs.existsSync(filename)) return undefined
  return JSON.parse(fs.readFileSync(filename, 'utf8'))
}

function buildReport(results) {
  const counts = {
    PASS: results.filter((result) => result.status === 'PASS').length,
    WARN: results.filter((result) => result.status === 'WARN').length,
    FAIL: results.filter((result) => result.status === 'FAIL').length,
  }
  const failedFindings = results.flatMap((result) =>
    result.findings
      .filter((item) => item.status === 'FAIL')
      .map((item) => ({ ...item, theme: result.theme })),
  )
  const improvementCounts = new Map()
  for (const item of failedFindings) {
    const key = `${item.file}|||${item.improvement}`
    improvementCounts.set(key, (improvementCounts.get(key) ?? 0) + 1)
  }
  const top5 = [...improvementCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const lines = [
    '# 図解プロンプト品質診断レポート',
    '',
    `生成日時: ${new Date().toISOString()}`,
    `対象テーマ数: ${results.length}`,
    '',
    '## 集計',
    '',
    `- PASS: ${counts.PASS}`,
    `- WARN: ${counts.WARN}`,
    `- FAIL: ${counts.FAIL}`,
    '',
    '## テーマ別結果',
    '',
    '| 状態 | ジャンル | テーマ | 推奨型 | 出力形式 | FAIL理由 | 修正すべきファイル | 改善案 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ]

  for (const result of results) {
    const fails = result.findings.filter((item) => item.status === 'FAIL')
    lines.push(`| ${result.status} | ${escapeTable(result.genre)} | ${escapeTable(result.theme)} | ${result.detectedType} | ${result.detectedFormat} | ${escapeTable(fails.map((item) => item.reason).join(' / ') || '-')} | ${escapeTable([...new Set(fails.map((item) => item.file))].join(' / ') || '-')} | ${escapeTable([...new Set(fails.map((item) => item.improvement))].join(' / ') || '-')} |`)
  }

  lines.push('', '## FAIL詳細', '')
  if (failedFindings.length === 0) {
    lines.push('FAILはありません。')
  } else {
    for (const item of failedFindings) {
      lines.push(
        `### ${item.theme} - ${item.check}`,
        '',
        `- FAIL理由: ${item.reason}`,
        `- 修正すべきファイル: \`${item.file}\``,
        `- 改善案: ${item.improvement}`,
        '',
      )
    }
  }

  lines.push('## 次に修正すべきTOP5', '')
  if (top5.length === 0) {
    lines.push('現在、優先修正項目はありません。')
  } else {
    top5.forEach(([key, count], index) => {
      const [file, improvement] = key.split('|||')
      lines.push(`${index + 1}. ${improvement}（${count}件）`, `   - 修正先: \`${file}\``)
    })
  }

  return { markdown: `${lines.join('\n')}\n`, counts }
}

const { auditPromptQuality } = loadTs('lib/promptQuality.ts')
const results = auditPromptQuality(loadJsonCases())
const { markdown, counts } = buildReport(results)
const reportPath = path.join(root, 'report.md')

fs.writeFileSync(reportPath, markdown, 'utf8')

console.log(`Prompt quality report: ${reportPath}`)
console.log(`PASS: ${counts.PASS} / WARN: ${counts.WARN} / FAIL: ${counts.FAIL}`)
process.exitCode = counts.FAIL > 0 ? 1 : 0
