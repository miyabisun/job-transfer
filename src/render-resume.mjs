import fs from 'node:fs';
import { calculateAge, escapeHtml, formatJapaneseDate } from './format.mjs';

const RESUME_CSS = fs.readFileSync(new URL('./styles/resume.css', import.meta.url), 'utf8');

const PAGE1_HISTORY_ROWS = 14;
const PAGE2_HISTORY_ROWS = 6;
const LICENSE_ROWS = 7;

function flattenHistories(histories) {
  const rows = [];
  const validGroups = Array.isArray(histories)
    ? histories.filter((group) => group && (group.name || (group.histories && group.histories.length > 0)))
    : [];

  validGroups.forEach((group, groupIndex) => {
    if (group.name) {
      rows.push({ kind: 'heading', year: '', month: '', detail: group.name });
    }
    const items = Array.isArray(group.histories) ? group.histories : [];
    for (const item of items) {
      rows.push({
        kind: 'entry',
        year: item?.year ?? '',
        month: item?.month ?? '',
        detail: item?.detail ?? '',
      });
    }
    if (groupIndex < validGroups.length - 1) {
      rows.push({ kind: 'blank', year: '', month: '', detail: '' });
    }
  });

  if (rows.length > 0) {
    rows.push({ kind: 'end', year: '', month: '', detail: '以上' });
  }

  return rows;
}

function padRows(rows, minCount) {
  const padded = [...rows];
  while (padded.length < minCount) {
    padded.push({ kind: 'blank', year: '', month: '', detail: '' });
  }
  return padded;
}

function renderHistoryRows(rows) {
  return rows
    .map((row) => {
      if (row.kind === 'heading') {
        return `<tr>
          <td class="cell-year"></td>
          <td class="cell-month"></td>
          <td class="cell-heading">${escapeHtml(row.detail)}</td>
        </tr>`;
      }
      if (row.kind === 'end') {
        return `<tr>
          <td class="cell-year"></td>
          <td class="cell-month"></td>
          <td class="cell-end">${escapeHtml(row.detail)}</td>
        </tr>`;
      }
      return `<tr>
        <td class="cell-year">${escapeHtml(row.year)}</td>
        <td class="cell-month">${escapeHtml(row.month)}</td>
        <td class="cell-detail">${escapeHtml(row.detail)}</td>
      </tr>`;
    })
    .join('\n');
}

function renderLicenseRows(licenses) {
  const rows = Array.isArray(licenses)
    ? licenses.map((item) => ({
        kind: 'entry',
        year: item?.year ?? '',
        month: item?.month ?? '',
        detail: item?.name ?? '',
      }))
    : [];

  return renderHistoryRows(padRows(rows, LICENSE_ROWS));
}

function nonEmptyStrings(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => String(item ?? '').trim()).filter(Boolean);
}

function renderParagraphs(items) {
  return items.map((text) => `<p class="content-paragraph">${escapeHtml(text)}</p>`).join('\n');
}

function renderMotivationBody(requests = {}) {
  const reasons = nonEmptyStrings(requests.reasons);
  const pr = nonEmptyStrings(requests.PR ?? requests.pr);
  const blocks = [];

  if (reasons.length > 0) {
    blocks.push(
      `<div class="content-group">
        ${pr.length > 0 ? '<p class="content-subheading">【志望の動機】</p>' : ''}
        ${renderParagraphs(reasons)}
      </div>`,
    );
  }

  if (pr.length > 0) {
    blocks.push(
      `<div class="content-group">
        ${reasons.length > 0 ? '<p class="content-subheading">【自己PR・アピールポイント】</p>' : ''}
        ${renderParagraphs(pr)}
      </div>`,
    );
  }

  return blocks.join('\n');
}

/**
 * Renders an MHLW-compliant 2-page A4 resume as a standalone HTML document.
 */
export function renderResumeHtml(data, { now = new Date() } = {}) {
  const personal = data.personal ?? {};
  const contact = personal.contact ?? {};
  const genderValue = String(personal.sex ?? personal.gender ?? '').trim();

  const todayText = `${formatJapaneseDate(now)}現在`;
  const birthText = personal.birthday
    ? `${formatJapaneseDate(personal.birthday)}生（満 ${calculateAge(personal.birthday, now)} 歳）`
    : '';

  const allHistoryRows = flattenHistories(data.histories);
  const page1History = padRows(allHistoryRows.slice(0, PAGE1_HISTORY_ROWS), PAGE1_HISTORY_ROWS);
  const page2History = padRows(allHistoryRows.slice(PAGE1_HISTORY_ROWS), PAGE2_HISTORY_ROWS);

  const photoHtml = data.photoDataUri
    ? `<img class="photo-image" src="${escapeHtml(data.photoDataUri)}" alt="証明写真">`
    : `<div class="photo-placeholder">
        <div>写真をはる位置</div>
        <div>縦 36〜40mm<br>横 24〜30mm</div>
      </div>`;

  const contactZip = contact.zip_code ? `〒${escapeHtml(contact.zip_code)}` : '';
  const contactAddress = contact.address ? escapeHtml(contact.address) : '';
  const requestsItems = nonEmptyStrings(data.requests?.requests);

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>履歴書 - ${escapeHtml(personal.name ?? '')}</title>
  <style>${RESUME_CSS}</style>
</head>
<body>
  <section class="sheet resume-page-1">
    <header class="resume-header">
      <h1 class="resume-title">履歴書</h1>
      <p class="resume-date">${escapeHtml(todayText)}</p>
    </header>

    <div class="personal-grid">
      <table class="form-table personal-table">
        <colgroup>
          <col class="col-label">
          <col>
          <col class="col-gender">
        </colgroup>
        <tbody>
          <tr class="row-kana">
            <th class="label-cell" scope="row">ふりがな</th>
            <td class="kana-value" colspan="2">${escapeHtml(personal.name_kana)}</td>
          </tr>
          <tr class="row-name">
            <th class="label-cell" scope="row">氏　　名</th>
            <td class="name-value" colspan="2">${escapeHtml(personal.name)}</td>
          </tr>
          <tr class="row-birth">
            <th class="label-cell" scope="row">生年月日</th>
            <td class="birth-value">${escapeHtml(birthText)}</td>
            <td class="gender-cell">
              <div class="gender-label">※性別</div>
              <div class="gender-value">${escapeHtml(genderValue)}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="photo-wrap">
        ${photoHtml}
      </div>
    </div>

    <table class="form-table address-table">
      <colgroup>
        <col class="col-label">
        <col class="col-main">
        <col class="col-side">
      </colgroup>
      <tbody>
        <tr class="row-kana">
          <th class="label-cell" scope="row">ふりがな</th>
          <td class="kana-value">${escapeHtml(personal.address_kana)}</td>
          <td>
            <div class="side-field">
              <span class="side-label">電話</span>
              <span class="side-value">${escapeHtml(personal.phone)}</span>
            </div>
          </td>
        </tr>
        <tr class="row-address">
          <th class="label-cell" scope="row">現住所</th>
          <td>
            <div class="zip-line">${personal.zip_code ? `〒${escapeHtml(personal.zip_code)}` : ''}</div>
            <div class="address-line">${escapeHtml(personal.address)}</div>
          </td>
          <td>
            <div class="side-field">
              <span class="side-label">Email</span>
              <span class="side-value">${escapeHtml(personal.mail)}</span>
            </div>
          </td>
        </tr>
        <tr class="row-kana row-divider">
          <th class="label-cell" scope="row">ふりがな</th>
          <td class="kana-value">${escapeHtml(contact.address_kana)}</td>
          <td>
            <div class="side-field">
              <span class="side-label">電話</span>
              <span class="side-value">${escapeHtml(contact.phone)}</span>
            </div>
          </td>
        </tr>
        <tr class="row-address">
          <th class="label-cell" scope="row">
            連絡先
            <span class="sub-note">（現住所以外に連絡を希望する場合のみ記入）</span>
          </th>
          <td>
            <div class="zip-line">${contactZip}</div>
            <div class="address-line">${contactAddress}</div>
          </td>
          <td>
            <div class="side-field">
              <span class="side-label">Email</span>
              <span class="side-value">${escapeHtml(contact.mail)}</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <table class="form-table history-table">
      <colgroup>
        <col class="col-year">
        <col class="col-month">
        <col>
      </colgroup>
      <thead>
        <tr>
          <th scope="col">年</th>
          <th scope="col">月</th>
          <th scope="col">学　歴　・　職　歴（各別にまとめて書く）</th>
        </tr>
      </thead>
      <tbody>
        ${renderHistoryRows(page1History)}
      </tbody>
    </table>

    <p class="mhlw-note">※「性別」欄：記載は任意です。未記載とすることも可能です。</p>
  </section>

  <section class="sheet resume-page-2">
    <table class="form-table history-table">
      <colgroup>
        <col class="col-year">
        <col class="col-month">
        <col>
      </colgroup>
      <thead>
        <tr>
          <th scope="col">年</th>
          <th scope="col">月</th>
          <th scope="col">学　歴　・　職　歴（各別にまとめて書く）</th>
        </tr>
      </thead>
      <tbody>
        ${renderHistoryRows(page2History)}
      </tbody>
    </table>

    <table class="form-table license-table">
      <colgroup>
        <col class="col-year">
        <col class="col-month">
        <col>
      </colgroup>
      <thead>
        <tr>
          <th scope="col">年</th>
          <th scope="col">月</th>
          <th scope="col">免　許　・　資　格</th>
        </tr>
      </thead>
      <tbody>
        ${renderLicenseRows(data.licenses)}
      </tbody>
    </table>

    <div class="content-box">
      <div class="content-box-header">志望の動機、特技、好きな学科、アピールポイントなど</div>
      <div class="content-box-body motivation-body">
        ${renderMotivationBody(data.requests)}
      </div>
    </div>

    <div class="content-box">
      <div class="content-box-header">本人希望記入欄（特に給料・職種・勤務時間・勤務地・その他についての希望などがあれば記入）</div>
      <div class="content-box-body requests-body">
        ${renderParagraphs(requestsItems)}
      </div>
    </div>
  </section>
</body>
</html>
`;
}
