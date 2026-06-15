import { chromium } from 'playwright';

const TARGET_URL = 'https://note.com/fishnn1226';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    args: ['--ignore-certificate-errors'],
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'ja-JP',
  });
  const page = await context.newPage();

  console.log('📖 note.com/fishnn1226 を分析中...\n');

  try {
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await sleep(2000);

    // ページタイトル・プロフィール確認
    const pageTitle = await page.title();
    console.log(`ページタイトル: ${pageTitle}`);

    // 記事一覧を取得（スクロールして全件取得）
    const articles = [];
    let prevCount = 0;
    let scrollAttempts = 0;
    const maxScrolls = 10;

    while (scrollAttempts < maxScrolls) {
      // 記事カードを収集
      const items = await page.$$eval(
        'a[href*="/n/"]',
        (links) => {
          return links
            .filter(a => {
              const href = a.href;
              // /n/ パターンの記事リンクのみ
              return href.match(/note\.com\/[^/]+\/n\/[a-zA-Z0-9]+/);
            })
            .map(a => {
              const href = a.href;
              // タイトル
              const titleEl = a.querySelector('h3, h2, [class*="title"], [class*="Title"]');
              const title = titleEl ? titleEl.innerText.trim() : (a.innerText.trim().split('\n')[0] || '');

              // 日付
              const dateEl = a.querySelector('time, [class*="date"], [class*="Date"]');
              const date = dateEl ? (dateEl.getAttribute('datetime') || dateEl.innerText.trim()) : '';

              // スキ数
              const likeEl = a.querySelector('[class*="like"], [class*="Like"], [class*="heart"], [class*="Heart"]');
              const likes = likeEl ? likeEl.innerText.trim() : '';

              // 有料/無料
              const priceEl = a.querySelector('[class*="price"], [class*="Price"], [class*="paid"], [class*="Paid"]');
              const priceText = priceEl ? priceEl.innerText.trim() : '';
              const isPaid = priceText.includes('¥') || priceText.includes('円') || a.innerHTML.includes('¥') || a.innerHTML.includes('有料');

              return { href, title, date, likes, priceText, isPaid };
            })
            .filter(item => item.title.length > 2);
        }
      );

      // 重複排除してマージ
      for (const item of items) {
        if (!articles.find(a => a.href === item.href)) {
          articles.push(item);
        }
      }

      if (articles.length === prevCount) {
        scrollAttempts++;
      } else {
        scrollAttempts = 0;
        prevCount = articles.length;
      }

      // スクロール
      await page.evaluate(() => window.scrollBy(0, 800));
      await sleep(1500);
    }

    console.log(`\n取得記事数: ${articles.length}`);

    // スクリーンショット保存
    await page.screenshot({ path: '/home/user/zukai-carousel-ai/scripts/note-screenshot.png', fullPage: false });

    // HTMLダンプ（デバッグ用）
    const bodyHtml = await page.evaluate(() => document.body.innerHTML.substring(0, 5000));

    // 記事カードの構造を詳しく調べる
    const detailedItems = await page.$$eval(
      'article, [class*="NoteItem"], [class*="noteItem"], [class*="note-item"], [class*="ArticleCard"], [class*="articleCard"]',
      (els) => {
        return els.slice(0, 20).map(el => ({
          tag: el.tagName,
          className: el.className.substring(0, 100),
          text: el.innerText.substring(0, 200),
          html: el.innerHTML.substring(0, 500),
        }));
      }
    );

    console.log('\n--- 詳細アイテム構造 ---');
    detailedItems.slice(0, 5).forEach((item, i) => {
      console.log(`\n[${i}] tag=${item.tag} class=${item.className}`);
      console.log(`text: ${item.text.substring(0, 100)}`);
    });

    await browser.close();

    return { articles, detailedItems };

  } catch (err) {
    console.error('エラー:', err.message);
    await page.screenshot({ path: '/home/user/zukai-carousel-ai/scripts/note-error.png', fullPage: false });
    await browser.close();
    throw err;
  }
}

main().then(result => {
  console.log('\n=== 取得結果 ===');
  result.articles.slice(0, 10).forEach((a, i) => {
    console.log(`${i + 1}. ${a.title} | ${a.date} | likes=${a.likes} | paid=${a.isPaid} | price=${a.priceText}`);
  });
}).catch(console.error);
