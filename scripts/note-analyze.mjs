/**
 * note.com/@fishnn1226 自動分析スクリプト
 *
 * 機能:
 *   - RSSフィード → 記事一覧・公開日・スキ数取得
 *   - note公開API → 記事詳細・価格情報取得
 *   - ターミナルに見やすい表形式で出力
 *   - node-cron で毎朝9時に自動実行
 *
 * 使い方:
 *   node scripts/note-analyze.mjs          # 即時実行
 *   node scripts/note-analyze.mjs --watch  # 毎朝9時に自動実行
 */

import https from 'https';
import { parseString } from 'xml2js';
import cron from 'node-cron';

const USERNAME = 'fishnn1226';
const RSS_URL  = `https://note.com/${USERNAME}/rss`;
const API_URL  = `https://note.com/api/v2/creators/${USERNAME}/contents?kind=note&page=`;

// ────────────────────────────────────────
// ユーティリティ
// ────────────────────────────────────────
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NoteAnalyzer/1.0)',
        'Accept': 'application/json, text/xml, */*',
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 403) {
          reject(new Error(`403 Forbidden: ${url}\nnote.com がブロックされています。環境の Egress allowlist に note.com を追加してください。`));
        } else if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${url}`));
        } else {
          resolve(data);
        }
      });
    }).on('error', reject);
  });
}

function parseXml(xml) {
  return new Promise((resolve, reject) =>
    parseString(xml, { explicitArray: false }, (err, result) => err ? reject(err) : resolve(result))
  );
}

// ────────────────────────────────────────
// RSS から記事一覧取得
// ────────────────────────────────────────
async function fetchFromRss() {
  const xml = await fetchUrl(RSS_URL);
  const parsed = await parseXml(xml);
  const items = parsed?.rss?.channel?.item || [];
  const list = Array.isArray(items) ? items : [items];

  return list.map(item => ({
    title:   item.title || '',
    url:     item.link  || '',
    pubDate: item.pubDate ? new Date(item.pubDate).toLocaleDateString('ja-JP') : '',
    likes:   null, // RSSにはスキ数なし
    price:   null,
    paid:    false,
  }));
}

// ────────────────────────────────────────
// note API から詳細取得（スキ数・価格）
// ────────────────────────────────────────
async function fetchFromApi(maxPages = 3) {
  const articles = [];

  for (let page = 1; page <= maxPages; page++) {
    const json = await fetchUrl(API_URL + page);
    const data = JSON.parse(json);
    const notes = data?.data?.contents || [];

    if (notes.length === 0) break;

    for (const note of notes) {
      articles.push({
        title:   note.name || '',
        url:     note.noteUrl || `https://note.com/${USERNAME}/n/${note.key}`,
        pubDate: note.publishAt
          ? new Date(note.publishAt).toLocaleDateString('ja-JP')
          : '',
        likes:   note.likeCount   ?? 0,
        views:   note.readCount   ?? null,
        price:   note.price       ?? 0,
        paid:    (note.price ?? 0) > 0,
      });
    }
  }

  return articles;
}

// ────────────────────────────────────────
// ターミナル出力
// ────────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  cyan:   '\x1b[36m',
  yellow: '\x1b[33m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  gray:   '\x1b[90m',
};

function pad(str, len) {
  const s = String(str ?? '');
  // 全角文字は2文字分として計算
  let w = 0;
  for (const c of s) w += c.charCodeAt(0) > 0x7e ? 2 : 1;
  return s + ' '.repeat(Math.max(0, len - w));
}

function printTable(articles) {
  const now = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
  console.log(`\n${C.bold}${C.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}`);
  console.log(`${C.bold}  📊 note.com/@${USERNAME} 記事分析レポート${C.reset}`);
  console.log(`${C.gray}  実行日時: ${now}${C.reset}`);
  console.log(`${C.bold}${C.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}\n`);

  // ── 記事一覧 ──
  console.log(`${C.bold}📝 記事一覧 (${articles.length}件)${C.reset}`);
  console.log(`${C.gray}${'─'.repeat(80)}${C.reset}`);
  console.log(
    `${C.bold}${pad('#', 3)}${pad('タイトル', 36)}${pad('公開日', 12)}${pad('スキ', 6)}${pad('価格', 8)}${C.reset}`
  );
  console.log(`${C.gray}${'─'.repeat(80)}${C.reset}`);

  articles.forEach((a, i) => {
    const title = a.title.length > 26 ? a.title.slice(0, 25) + '…' : a.title;
    const likes = a.likes !== null ? `♡${a.likes}` : '–';
    const price = a.paid ? `${C.yellow}¥${a.price}${C.reset}` : `${C.green}無料${C.reset}`;
    const num   = `${C.gray}${pad(i + 1, 3)}${C.reset}`;
    console.log(`${num}${pad(title, 36)}${pad(a.pubDate, 12)}${pad(likes, 6)}${price}`);
  });

  // ── スキ数 TOP3 ──
  const withLikes = articles.filter(a => a.likes !== null).sort((a, b) => b.likes - a.likes);
  if (withLikes.length > 0) {
    console.log(`\n${C.bold}🏆 スキ数 TOP3${C.reset}`);
    console.log(`${C.gray}${'─'.repeat(60)}${C.reset}`);
    withLikes.slice(0, 3).forEach((a, i) => {
      const medal = ['🥇', '🥈', '🥉'][i];
      console.log(`  ${medal} ${C.bold}♡${a.likes}${C.reset}  ${a.title.slice(0, 40)}`);
    });
  }

  // ── 有料記事 ──
  const paid = articles.filter(a => a.paid);
  if (paid.length > 0) {
    console.log(`\n${C.bold}💰 有料記事 (${paid.length}件)${C.reset}`);
    console.log(`${C.gray}${'─'.repeat(60)}${C.reset}`);
    paid.forEach(a => {
      console.log(`  ${C.yellow}¥${a.price}${C.reset}  ${a.title.slice(0, 44)}`);
    });
    const avg = Math.round(paid.reduce((s, a) => s + a.price, 0) / paid.length);
    console.log(`  ${C.gray}平均価格: ¥${avg}${C.reset}`);
  } else {
    console.log(`\n${C.gray}  有料記事なし${C.reset}`);
  }

  // ── 投稿頻度 ──
  const withDate = articles
    .map(a => new Date(a.pubDate.replace(/\//g, '-')))
    .filter(d => !isNaN(d))
    .sort((a, b) => b - a);

  if (withDate.length >= 2) {
    const days = (withDate[0] - withDate[withDate.length - 1]) / (1000 * 60 * 60 * 24);
    const freq = days > 0 ? (withDate.length / days * 7).toFixed(1) : '–';
    console.log(`\n${C.bold}📅 投稿頻度${C.reset}`);
    console.log(`  週 ${C.bold}${C.cyan}${freq}件${C.reset} ペース（直近${withDate.length}記事ベース）`);
  }

  console.log(`\n${C.bold}${C.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}\n`);
}

// ────────────────────────────────────────
// メイン分析
// ────────────────────────────────────────
async function analyze() {
  console.log(`\n${C.gray}⏳ note.com/@${USERNAME} のデータを取得中...${C.reset}`);

  let articles = [];

  // API を優先（スキ数・価格あり）
  try {
    articles = await fetchFromApi(5);
    console.log(`${C.green}✅ API から ${articles.length} 件取得${C.reset}`);
  } catch (e) {
    // API が失敗したら RSS にフォールバック
    console.log(`${C.yellow}⚠ API 失敗 → RSS で再試行: ${e.message.split('\n')[0]}${C.reset}`);
    try {
      articles = await fetchFromRss();
      console.log(`${C.green}✅ RSS から ${articles.length} 件取得${C.reset}`);
    } catch (e2) {
      console.error(`${C.red}❌ RSS も失敗: ${e2.message}${C.reset}`);
      return;
    }
  }

  if (articles.length === 0) {
    console.log(`${C.yellow}記事が見つかりませんでした。${C.reset}`);
    return;
  }

  printTable(articles);
}

// ────────────────────────────────────────
// 起動モード判定
// ────────────────────────────────────────
const watchMode = process.argv.includes('--watch');

if (watchMode) {
  console.log(`${C.bold}${C.green}⏰ 毎朝9:00 (JST) に自動実行モードで起動${C.reset}`);
  console.log(`${C.gray}  停止するには Ctrl+C${C.reset}\n`);

  // 起動時に1回即実行
  await analyze();

  // 毎朝9時 (JST = UTC+9 → サーバーがUTCなら "0 0 * * *")
  // サーバーのタイムゾーンに応じて調整
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const schedule = tz === 'Asia/Tokyo' ? '0 9 * * *' : '0 0 * * *';
  console.log(`${C.gray}  cron スケジュール: "${schedule}" (TZ: ${tz})${C.reset}\n`);

  cron.schedule(schedule, async () => {
    console.log(`\n${C.bold}🔔 定時実行 (${new Date().toLocaleString('ja-JP')})${C.reset}`);
    await analyze();
  });
} else {
  // 即時実行
  await analyze();
}
