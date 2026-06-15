import { chromium } from 'playwright';
import fs from 'fs';

const TARGET_URL = 'https://note.com/fishnn1226';

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    args: ['--ignore-certificate-errors', '--no-sandbox', '--disable-dev-shm-usage'],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    locale: 'ja-JP',
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  // コンソールログをキャプチャ
  page.on('console', msg => console.log('BROWSER:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  try {
    console.log('ページ読み込み中...');
    const response = await page.goto(TARGET_URL, {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });
    console.log(`HTTP Status: ${response?.status()}`);

    await page.waitForTimeout(5000);

    const title = await page.title();
    console.log(`タイトル: ${title}`);

    const url = page.url();
    console.log(`現在URL: ${url}`);

    // スクリーンショット
    await page.screenshot({ path: 'scripts/debug-screenshot.png', fullPage: false });
    console.log('スクリーンショット保存完了');

    // HTML保存
    const content = await page.content();
    fs.writeFileSync('scripts/page-content.html', content);
    console.log(`HTML長さ: ${content.length}`);

    // テキスト内容を確認
    const bodyText = await page.evaluate(() => document.body?.innerText || '');
    console.log(`ボディテキスト (先頭500文字):\n${bodyText.substring(0, 500)}`);

    // すべてのaタグ
    const links = await page.$$eval('a', els => els.slice(0, 20).map(el => ({
      href: el.href,
      text: el.innerText.substring(0, 50)
    })));
    console.log('\nリンク:');
    links.forEach(l => console.log(`  ${l.href} | ${l.text}`));

  } finally {
    await browser.close();
  }
}

main().catch(console.error);
