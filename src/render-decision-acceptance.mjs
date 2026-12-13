import fs from 'node:fs';
import { escapeHtml, formatJapaneseDate, getSeasonalGreeting } from './format.mjs';

const DECISION_CSS = fs.readFileSync(
  new URL('./styles/decision-acceptance.css', import.meta.url),
  'utf8',
);

/**
 * Renders a 1-page A4 portrait Japanese formal decision acceptance letter.
 */
export function renderDecisionAcceptanceHtml(data, { now = new Date() } = {}) {
  const personal = data.personal ?? {};
  const target = data.target ?? {};
  const dateText = formatJapaneseDate(now);
  const greeting = getSeasonalGreeting(data.seasonalGreetings, now);

  const chargeText = String(target.charge ?? '').trim();
  const recipientHtml = chargeText
    ? `<p class="recipient-company">${escapeHtml(target.name)}</p>
       <p class="recipient-charge">${escapeHtml(chargeText)} 様</p>`
    : `<p class="recipient-company">${escapeHtml(target.name)} 御中</p>`;

  const openingLine = greeting
    ? `拝啓　${escapeHtml(greeting)}、貴社におかれましては益々ご清栄のこととお慶び申し上げます。`
    : '拝啓　貴社におかれましては益々ご清栄のこととお慶び申し上げます。';

  const joiningDateText = target.joining_date ? formatJapaneseDate(target.joining_date) : '';
  const items = Array.isArray(target.items)
    ? target.items.map((item) => String(item ?? '').trim()).filter(Boolean)
    : [];

  const detailRows = [];
  if (joiningDateText) {
    detailRows.push(`<tr>
      <th scope="row">入社予定日</th>
      <td>${escapeHtml(joiningDateText)}</td>
    </tr>`);
  }
  if (items.length > 0) {
    const listHtml = items.map((item) => `<li>${escapeHtml(item)}　1部</li>`).join('\n');
    detailRows.push(`<tr>
      <th scope="row">同封書類</th>
      <td><ul class="details-items">${listHtml}</ul></td>
    </tr>`);
  }

  const detailsSectionHtml =
    detailRows.length > 0
      ? `<section class="details-section">
          <h2 class="details-heading">記</h2>
          <table class="details-list">
            <tbody>
              ${detailRows.join('\n')}
            </tbody>
          </table>
          <p class="details-end">以上</p>
        </section>`
      : '';

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>内定承諾書 - ${escapeHtml(personal.name ?? '')}</title>
  <style>${DECISION_CSS}</style>
</head>
<body>
  <article class="sheet decision-page">
    <p class="doc-date">${escapeHtml(dateText)}</p>

    <header class="recipient">
      ${recipientHtml}
    </header>

    <h1 class="doc-title">内定承諾書</h1>

    <section class="doc-body">
      <p class="salutation">${openingLine}</p>
      <p>このたびは、貴社より採用内定のご通知をいただき、誠にありがとうございました。</p>
      <p>つきましては、ご提示いただいた労働条件等を承諾のうえ、貴社に入社することを誓約いたします。正当な理由なく本承諾を取り消すことはいたしません。</p>
      <p class="closing">敬具</p>
    </section>

    ${detailsSectionHtml}

    <section class="sender-section">
      <table class="sender-table">
        <tbody>
          <tr>
            <th scope="row">住　　所</th>
            <td>
              ${personal.zip_code ? `〒${escapeHtml(personal.zip_code)}<br>` : ''}${escapeHtml(personal.address)}
            </td>
          </tr>
          <tr>
            <th scope="row">氏　　名</th>
            <td>
              <div class="sender-name-cell">
                <span class="sender-name">${escapeHtml(personal.name)}</span>
                <span class="seal-box" aria-label="押印欄">印</span>
              </div>
            </td>
          </tr>
          <tr>
            <th scope="row">電話番号</th>
            <td>${escapeHtml(personal.phone)}</td>
          </tr>
          <tr>
            <th scope="row">E-mail</th>
            <td>${escapeHtml(personal.mail)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </article>
</body>
</html>
`;
}
