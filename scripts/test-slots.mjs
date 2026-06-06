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
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText
  const mod = new Module(filename)
  cache.set(filename, mod)
  mod.filename = filename
  mod.paths = Module._nodeModulePaths(path.dirname(filename))
  const originalRequire = mod.require.bind(mod)
  mod.require = (request) => {
    if (request === '@/lib/generatePrompt') return loadTs('lib/generatePrompt.ts')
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

const { generateSlots } = loadTs('lib/slotGenerator.ts')
const { generatePrompt, RECOMMENDED_FORMAT, structureToFigureType } = loadTs('lib/generatePrompt.ts')
const { scoreStructure } = loadTs('lib/structureScorer.ts')
const { validateSlotPrompt } = loadTs('lib/slotSchemas.ts')

const cases = [
  {
    theme: 'オルカンVS S&P500',
    type: 'compare',
    required: ['A: オルカン', 'B: S&P500', 'リスク', '期待リターン'],
    forbidden: ['選択肢A', '選択肢B'],
  },
  {
    theme: '新NISAおすすめランキング',
    type: 'ranking',
    required: ['name: オルカン', 'name: S&P500', 'name: NASDAQ100'],
    forbidden: ['候補A', '候補B', '候補C'],
  },
  {
    theme: '副業チェックリスト',
    type: 'checklist',
    required: ['目標金額を決める', '作業時間を確保する'],
    forbidden: ['再確認する', '必要項目を見る'],
  },
  {
    theme: 'ChatGPT vs Geminiの違い',
    type: 'compare',
    required: ['A: ChatGPT', 'B: Gemini', '得意作業'],
    forbidden: ['選択肢A', '選択肢B'],
  },
  {
    theme: 'AIツールおすすめTOP5',
    type: 'ranking',
    required: ['name: ChatGPT', 'name: Claude', 'name: Gemini'],
    forbidden: ['候補A', '候補B', '候補C'],
  },
  {
    theme: '推し活年間コスト大公開！ファン活動内訳',
    type: 'breakdown',
    required: ['totalLabel: 年間合計', 'totalValue: 約30万円', 'name: ライブ・イベント', 'ratio: 40%', 'summary: 大きい支出はライブとグッズ'],
    forbidden: ['centralTheme:', 'branches:'],
  },
]

const results = cases.map((item) => {
  const generated = generateSlots(item.theme, item.type)
  const format = RECOMMENDED_FORMAT[item.type]
  const prompt = generatePrompt({ theme: item.theme, figureType: item.type, outputFormat: format })
  const text = `${generated.slotText}\n${prompt}`
  const missing = item.required.filter((word) => !text.includes(word))
  const forbidden = item.forbidden.filter((word) => text.includes(word))
  const schema = validateSlotPrompt(item.type, prompt)
  const passed = missing.length === 0 && forbidden.length === 0 && schema.passed
  return { ...item, passed, missing, forbidden, schema, generated }
})

for (const result of results) {
  const mark = result.passed ? 'PASS' : 'FAIL'
  console.log(`${mark}: ${result.theme} (${result.type})`)
  console.log(`  names: ${result.generated.names.join(' / ') || '-'}`)
  console.log(`  axes: ${result.generated.axes.join(' / ') || '-'}`)
  if (!result.passed) {
    if (result.missing.length) console.log(`  missing: ${result.missing.join(' / ')}`)
    if (result.forbidden.length) console.log(`  forbidden: ${result.forbidden.join(' / ')}`)
    if (!result.schema.passed) console.log(`  schema: ${result.schema.messages.join(' / ')}`)
  }
}

const failed = results.filter((result) => !result.passed)

const autoCases = [
  { theme: 'オルカン vs S&P500', expected: ['compare'] },
  { theme: '父の日プレゼントランキング', expected: ['ranking'] },
  { theme: '部屋が広く見える7つのルール', expected: ['checklist'] },
  { theme: 'ブログ収益化ロードマップ', expected: ['roadmap'] },
  { theme: '推し活年間コスト大公開！ファン活動内訳', expected: ['breakdown'] },
  { theme: 'NISAの仕組みと全体像', expected: ['mindmap'] },
  { theme: '出産後の手続き', expected: ['snsflow', 'checklist'] },
]

const autoResults = autoCases.map((item) => {
  const scored = scoreStructure(item.theme)
  const type = structureToFigureType(scored.best, item.theme)
  const prompt = generatePrompt({ theme: item.theme, figureType: 'auto' })
  const passed = item.expected.includes(type) && prompt.includes(`recommendedStructure: ${scored.best}`)
  return { ...item, scored, type, prompt, passed }
})

for (const result of autoResults) {
  const mark = result.passed ? 'PASS' : 'FAIL'
  console.log(`${mark}: auto ${result.theme} -> ${result.type} (${result.scored.best})`)
  if (!result.passed) console.log(`  expected: ${result.expected.join(' / ')}`)
}

const autoFailed = autoResults.filter((result) => !result.passed)
console.log(`Slot tests: ${results.length - failed.length}/${results.length} PASS`)
console.log(`Auto structure tests: ${autoResults.length - autoFailed.length}/${autoResults.length} PASS`)
process.exitCode = failed.length + autoFailed.length > 0 ? 1 : 0
