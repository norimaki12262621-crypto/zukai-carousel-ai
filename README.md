# 図解カルーセルAI

条件を入力するだけで、ChatGPT に貼り付けられる図解プロンプトを自動生成するツールです。

## 特徴

- **APIキー不要** — 外部APIを使用しないため、即座に動作します
- **5種類の投稿タイプ**：比較型 / ランキング型 / 解説型 / 手順型 / 診断型
- **6つの条件指定**：テーマ・ターゲット・枚数・トーン・目的
- **SNS最適化プロンプト**：保存率が上がるタイトル案3つを自動生成
- **Canva用出力フォーマット**付き
- **図解形式を明示**：比較表 / ランキング / STEP / チェックリスト など
- Canva風デザイン（白・ベージュ・ピンク）
- スマホ最適化（モバイルファースト）

## 使い方

1. テーマ・ターゲット・投稿タイプなど6項目を入力
2. **「ChatGPT用プロンプトを生成する」** をクリック
3. 生成されたプロンプトをコピー
4. ChatGPT に貼り付けて図解カルーセルを生成

## セットアップ

```bash
cd zukai-carousel-ai
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

> **APIキーは不要です。** 環境変数の設定も不要です。

## Vercel へのデプロイ

### 方法 1：Vercel CLI

```bash
npm i -g vercel
vercel
```

### 方法 2：GitHub 連携

1. このプロジェクトを GitHub にプッシュ
2. [vercel.com](https://vercel.com) でリポジトリをインポート
3. そのまま Deploy をクリック（環境変数の設定不要）

## 技術スタック

| 技術 | バージョン |
|------|-----------|
| Next.js | 16.x |
| React | 18 |
| TypeScript | 5 |
| Tailwind CSS | 3.4 |
| 外部API | **なし** |

## ディレクトリ構成

```
zukai-carousel-ai/
├── app/
│   ├── layout.tsx          # ルートレイアウト
│   ├── page.tsx            # メインページ（フォーム＋出力）
│   └── globals.css
├── components/
│   └── PromptOutput.tsx    # プロンプト表示＋コピーボタン
├── lib/
│   └── generatePrompt.ts   # プロンプト生成ロジック（API不要）
├── tailwind.config.ts
└── next.config.js
```
# 日本語文字化け対策

PowerShellで日本語テーマを扱う場合は、実行前に以下を設定してください。

```powershell
$OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new()
```

通常の診断では、PowerShellのパイプやCLI引数で日本語を渡さず、UTF-8のJSONファイルを優先して読み込みます。

- `data/test-themes.json`
- `data/stress-themes.json`

推奨コマンド:

```powershell
npm run test:prompts:safe
npm run stress:test:safe
```

日本語テーマを1件だけ生成する場合は、CLI引数やパイプで渡さず、`data/input-theme.json`にUTF-8で保存してから実行してください。

```json
{
  "theme": "副業収益の仕組み"
}
```

```powershell
npm run prompt:one:safe
```

生成結果は `report-one-prompt.md` に保存されます。
