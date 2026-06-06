import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import Module from 'node:module'

const root = process.cwd()
const inputPath = path.resolve(root, process.argv[2] ?? 'data/input-theme.json')
const outputPath = path.resolve(root, process.argv[3] ?? 'report-one-prompt.md')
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
    if (request.startsWith('./')) return loadTs(path.join(path.dirname(relativePath), request) + '.ts')
    return originalRequire(request)
  }
  mod._compile(output, filename)
  return mod.exports
}

function readInput() {
  const raw = fs.readFileSync(inputPath, 'utf8')
  const parsed = JSON.parse(raw)
  if (!parsed.theme || typeof parsed.theme !== 'string') {
    throw new Error('input JSON needs a string "theme" field')
  }
  return parsed
}

const {
  RECOMMENDED_FORMAT,
  detectCategory,
  detectFigureTypes,
  generatePrompt,
} = loadTs('lib/generatePrompt.ts')

const input = readInput()
const type = input.figureType ?? detectFigureTypes(input.theme)[0].type
const outputFormat = input.outputFormat ?? RECOMMENDED_FORMAT[type]
const category = detectCategory(input.theme, type)
const prompt = generatePrompt({
  theme: input.theme,
  figureType: type,
  outputFormat,
  categoryId: input.categoryId,
})

const markdown = `# 日本語テーマ安全生成

- 入力ファイル: \`${path.relative(root, inputPath)}\`
- テーマ: ${input.theme}
- 図解型: ${type}
- カテゴリ: ${category.label}
- 出力形式: ${outputFormat}

## 生成プロンプト

\`\`\`text
${prompt}
\`\`\`
`

fs.writeFileSync(outputPath, markdown, 'utf8')

console.log(`Input: ${input.theme}`)
console.log(`Output: ${outputPath}`)
