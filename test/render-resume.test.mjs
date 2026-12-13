import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderResumeHtml } from '../src/render-resume.mjs';

const baseData = {
  personal: {
    name: '就活 太郎',
    name_kana: 'しゅうかつ たろう',
    birthday: '1992-04-05',
    sex: '',
    zip_code: '100-0001',
    address: '東京都千代田区サンプル 1-2-3',
    address_kana: 'とうきょうとちよだくさんぷる',
    phone: '090-1234-5678',
    mail: 'taro@example.com',
  },
  histories: [
    {
      name: '学歴',
      histories: [{ year: 2015, month: 3, detail: 'サンプル大学 卒業' }],
    },
    {
      name: '職歴',
      histories: [
        { year: 2015, month: 4, detail: '株式会社アルファ 入社' },
        { year: null, month: null, detail: '現在に至る' },
      ],
    },
  ],
  licenses: [{ year: 2017, month: 6, name: '応用情報技術者試験 合格' }],
  requests: {
    reasons: ['貴社の方針に共感しました。'],
    PR: ['フロントエンド設計が得意です。'],
    requests: ['貴社の規定に従います。'],
  },
  photoDataUri: '',
};

describe('renderResumeHtml', () => {
  it('renders MHLW 2-page A4 structure with optional blank gender and footnote', () => {
    const html = renderResumeHtml(baseData, { now: '2026-04-05' });
    assert.match(html, /<!DOCTYPE html>/);
    assert.match(html, /@page\s*\{/);
    assert.match(html, /2026年 4月 5日現在/);
    assert.match(html, /1992年 4月 5日生（満 34 歳）/);
    assert.match(html, /※性別/);
    assert.match(html, /記載は任意です/);
    assert.match(html, /class="sheet resume-page-1"/);
    assert.match(html, /class="sheet resume-page-2"/);
    assert.doesNotMatch(html, /通勤時間/);
    assert.doesNotMatch(html, /扶養家族/);
  });

  it('displays gender value when explicitly provided', () => {
    const html = renderResumeHtml(
      { ...baseData, personal: { ...baseData.personal, sex: '女' } },
      { now: '2026-04-05' },
    );
    assert.match(html, /<div class="gender-value">女<\/div>/);
  });

  it('escapes all user-provided fields against XSS', () => {
    const malicious = {
      ...baseData,
      personal: {
        ...baseData.personal,
        name: '<img src=x onerror=alert(1)>',
        address: '<b>Tokyo</b>',
      },
      histories: [
        {
          name: '<script>evil()</script>',
          histories: [{ year: 2020, month: 1, detail: '<svg onload=1>' }],
        },
      ],
      licenses: [{ year: 2020, month: 2, name: '<a href="javascript:1">x</a>' }],
      requests: {
        reasons: ['<script>r()</script>'],
        PR: ['<script>p()</script>'],
        requests: ['<script>q()</script>'],
      },
    };
    const html = renderResumeHtml(malicious, { now: '2026-04-05' });
    assert.doesNotMatch(html, /<script>evil\(\)<\/script>/);
    assert.doesNotMatch(html, /<img src=x onerror=alert\(1\)>/);
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(html, /&lt;svg onload=1&gt;/);
  });

  it('renders photo img tag when photoDataUri is provided and placeholder otherwise', () => {
    const withoutPhoto = renderResumeHtml(baseData, { now: '2026-04-05' });
    assert.match(withoutPhoto, /写真をはる位置/);

    const withPhoto = renderResumeHtml(
      { ...baseData, photoDataUri: 'data:image/jpeg;base64,AAAA' },
      { now: '2026-04-05' },
    );
    assert.match(withPhoto, /<img class="photo-image" src="data:image\/jpeg;base64,AAAA"/);
  });

  it('paginates long histories cleanly across page 1 and page 2', () => {
    const manyEntries = Array.from({ length: 16 }, (_, i) => ({
      year: 2005 + i,
      month: 4,
      detail: `履歴項目 ${i + 1}`,
    }));
    const html = renderResumeHtml(
      { ...baseData, histories: [{ name: '職歴', histories: manyEntries }] },
      { now: '2026-04-05' },
    );
    const page2 = html.split('class="sheet resume-page-2"')[1];
    assert.ok(page2, 'page 2 should exist');
    assert.match(page2, /履歴項目 16/);
    assert.match(page2, /以上/);
  });
});
