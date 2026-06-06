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
    if (request.startsWith('./')) {
      const target = path.join(path.dirname(relativePath), request) + '.ts'
      return loadTs(target)
    }
    return originalRequire(request)
  }
  mod._compile(output, filename)
  return mod.exports
}

const { diagnoseThemes } = loadTs('lib/batchDiagnosis.ts')
const results = diagnoseThemes()
const passed = results.filter((result) => result.passed).length

for (const result of results) {
  const mark = result.passed ? 'PASS' : 'FAIL'
  console.log(`\n${mark} [${result.genre}] ${result.theme}`)
  console.log(`  推奨型: ${result.detectedType} (expected: ${result.expectedType})`)
  console.log(`  カテゴリ: ${result.detectedCategoryLabel} / ${result.detectedCategoryId} (expected: ${result.expectedCategoryId})`)
  console.log(`  出力形式: ${result.detectedFormat} (expected: ${result.expectedFormat})`)
  console.log(`  タイトル案: ${result.titleIdeas.join(' / ')}`)
  if (!result.passed) console.log(result.checks)
}

console.log(`\nBatch diagnosis: ${passed}/${results.length} passed`)
process.exitCode = passed === results.length ? 0 : 1
