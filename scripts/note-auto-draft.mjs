/**
 * note.com 自動下書き投稿スクリプト
 *
 * 使い方:
 *   node scripts/note-auto-draft.mjs "記事のテーマ"
 *
 * 事前準備:
 *   .env に NOTE_EMAIL と NOTE_PASSWORD を設定
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

// .env 読み込み
function loadEnv() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...rest] = line.split('=');
    if (key && rest.length) {
      process.env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
    }
  }
}
loadEnv();

const EMAIL    = process.env.NOTE_EMAIL;
const PASSWORD = process.env.NOTE_PASSWORD;
const THEME    = process.argv[2] || 'AIを使った副業の始め方';

if (!EMAIL || !PASSWORD) {
  console.error('❌ .env に NOTE_EMAIL と NOTE_PASSWORD を設定してください');
  process.exit(1);
}

// ────────────────────────────────────────
// 記事を自動生成する関数
// ────────────────────────────────────────
function generateArticle(theme) {
  const title = `【初心者向け】${theme}｜やってみてわかった3つのこと`;

  const body = `# ${title}

こんにちは。AI×副業に挑戦中のふいっしゅんです。

今回は「**${theme}**」について、実際にやってみてわかったことをリアルにお伝えします。

---

## なぜこの記事を書こうと思ったか

副業を始めたばかりのころ、「${theme}」についての情報がネット上にたくさんあるのに、**初心者目線でリアルに書いてある記事**がなかなか見つかりませんでした。

成功者の話は参考になるけど、「自分にできるかどうか」がわからない。

そんな悩みを持つ方へ向けて、等身大で書きます。

---

## やってみてわかった3つのこと

### 1. 最初の1歩が一番難しい

「${theme}」を始める前は、ハードルが高いと思っていました。
でも実際にやってみると、最初の設定さえ乗り越えれば、あとは意外とスムーズでした。

**ポイント：** まず30分だけ時間を取って、とにかく触ってみること。

---

### 2. AIをうまく使うと作業時間が半分になった

最初は全部自分でやろうとして疲弊しました。
ChatGPTなどのAIに補助してもらうようにしてから、作業効率が大幅にアップ。

**具体的にやったこと：**
- アイデア出し → AIに相談
- 文章の下書き → AIに叩き台を作らせる
- タイトル案 → 5〜10個出してもらって選ぶ

---

### 3. 「完璧」を待っていると永遠に始まらない

最初の記事は正直クオリティが低かったです。
でも、**公開してみて初めてわかること**がたくさんありました。

スキがつかなくても、見てもらえるだけで学びがある。

まず出す → フィードバックを見る → 改善する

このサイクルを回すことが一番の近道でした。

---

## まとめ

「${theme}」は、難しく考えすぎず、まず動いてみることが大事です。

この記事を読んで「自分にもできそう」と思ってもらえたら嬉しいです。

次回は、具体的な手順をもっと詳しく書きます。

---

もしスキ（♡）してもらえると励みになります！フォローもお待ちしています。

**#AI副業 #note副業 #初心者 #副業 #ChatGPT**
`;

  return { title, body };
}

// ────────────────────────────────────────
// note.com に自動ログイン → 下書き保存
// ────────────────────────────────────────
async function postDraft(title, body) {
  console.log(`\n📝 記事を生成しました`);
  console.log(`タイトル: ${title}\n`);

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    args: ['--ignore-certificate-errors', '--no-sandbox', '--disable-dev-shm-usage'],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'ja-JP',
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();

  try {
    // ① ログイン
    console.log('🔐 ログイン中...');
    await page.goto('https://note.com/login', { waitUntil: 'networkidle', timeout: 30000 });
    await page.screenshot({ path: 'scripts/step1-login.png' });

    await page.fill('input[name="email"], input[type="email"]', EMAIL);
    await page.fill('input[name="password"], input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'scripts/step2-after-login.png' });

    const currentUrl = page.url();
    console.log(`ログイン後URL: ${currentUrl}`);

    if (currentUrl.includes('login')) {
      throw new Error('ログインに失敗しました。メール・パスワードを確認してください。');
    }
    console.log('✅ ログイン成功');

    // ② 新規記事作成ページへ
    console.log('📄 記事作成ページへ移動中...');
    await page.goto('https://note.com/notes/new', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'scripts/step3-new-article.png' });

    // ③ タイトル入力
    console.log('✏️  タイトルを入力中...');
    const titleSelector = 'textarea[placeholder*="タイトル"], input[placeholder*="タイトル"], [data-placeholder*="タイトル"]';
    await page.waitForSelector(titleSelector, { timeout: 10000 });
    await page.click(titleSelector);
    await page.fill(titleSelector, title);
    await page.waitForTimeout(1000);

    // ④ 本文入力
    console.log('📝 本文を入力中...');
    const bodySelector = '[contenteditable="true"]:not([placeholder*="タイトル"]), textarea:not([placeholder*="タイトル"])';
    const bodyEl = await page.$(bodySelector);
    if (bodyEl) {
      await bodyEl.click();
      await page.keyboard.type(body, { delay: 10 });
    } else {
      // エディタが見つからない場合はクリップボード経由
      await page.evaluate((text) => {
        const el = document.querySelector('[contenteditable="true"]:not([data-placeholder*="タイトル"])');
        if (el) el.innerText = text;
      }, body);
    }
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'scripts/step4-filled.png' });

    // ⑤ 下書き保存
    console.log('💾 下書き保存中...');
    const saveBtn = await page.$('button:has-text("下書き"), [aria-label*="下書き"]');
    if (saveBtn) {
      await saveBtn.click();
      await page.waitForTimeout(2000);
    } else {
      // Ctrl+S で保存
      await page.keyboard.press('Control+s');
      await page.waitForTimeout(2000);
    }

    await page.screenshot({ path: 'scripts/step5-saved.png' });

    const finalUrl = page.url();
    console.log(`\n✅ 下書き保存完了！`);
    console.log(`📌 URL: ${finalUrl}`);
    console.log(`\n👆 note.com を開いて、下書きを確認してから「公開」ボタンを押してください。`);

  } catch (err) {
    await page.screenshot({ path: 'scripts/error.png' });
    console.error('❌ エラー:', err.message);
    throw err;
  } finally {
    await browser.close();
  }
}

// ────────────────────────────────────────
// メイン実行
// ────────────────────────────────────────
const { title, body } = generateArticle(THEME);
await postDraft(title, body);
