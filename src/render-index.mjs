import fs from 'node:fs';
import { escapeHtml } from './format.mjs';

const INDEX_CSS = fs.readFileSync(new URL('./styles/index.css', import.meta.url), 'utf8');

/**
 * Renders the navigation index page for local preview and built static HTML.
 */
export function renderIndexHtml({ resumeHref = 'resume.html', decisionHref = 'decision-acceptance.html', dataLabel = '' } = {}) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>job-transfer — 履歴書・内定承諾書プレビュー</title>
  <style>${INDEX_CSS}</style>
</head>
<body>
  <main>
    <h1>job-transfer</h1>
    <p class="subtitle">HTML/CSS（@page print CSS）で生成した応募書類のプレビューです。各ページはブラウザの印刷（Ctrl+P / Cmd+P）または <code>npm run pdf</code> でそのまま PDF 化できます。</p>
    <div class="cards">
      <a class="card" href="${escapeHtml(resumeHref)}">
        <p class="card-title">履歴書（厚生労働省様式例）</p>
        <p class="card-meta">A4 縦 2 枚構成・性別任意記載対応</p>
      </a>
      <a class="card" href="${escapeHtml(decisionHref)}">
        <p class="card-title">内定承諾書</p>
        <p class="card-meta">A4 縦 1 枚構成・ビジネス文書様式</p>
      </a>
    </div>
    ${dataLabel ? `<p class="hint">読み込み元データ: <code>${escapeHtml(dataLabel)}</code></p>` : ''}
  </main>
</body>
</html>
`;
}
