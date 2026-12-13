import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderDecisionAcceptanceHtml } from '../src/render-decision-acceptance.mjs';

const baseData = {
  personal: {
    name: '就活 太郎',
    zip_code: '100-0001',
    address: '東京都千代田区サンプル 1-2-3',
    phone: '090-1234-5678',
    mail: 'taro@example.com',
  },
  target: {
    name: '株式会社サンプル',
    charge: '人事部 採用担当 鈴木 花子',
    joining_date: '2026-06-01',
    items: ['内定承諾書'],
  },
  seasonalGreetings: {
    '4': '春風の候',
  },
};

describe('renderDecisionAcceptanceHtml', () => {
  it('renders a single A4 portrait formal acceptance letter with seasonal greeting', () => {
    const html = renderDecisionAcceptanceHtml(baseData, { now: '2026-04-05' });
    assert.match(html, /<!DOCTYPE html>/);
    assert.match(html, /@page\s*\{/);
    assert.match(html, /内定承諾書/);
    assert.match(html, /2026年 4月 5日/);
    assert.match(html, /株式会社サンプル/);
    assert.match(html, /人事部 採用担当 鈴木 花子\s*様/);
    assert.match(html, /春風の候/);
    assert.match(html, /2026年 6月 1日/);
    assert.match(html, /内定承諾書\s*1部/);
    assert.equal((html.match(/class="sheet decision-page"/g) ?? []).length, 1);
  });

  it('omits optional charge, joining_date, and items cleanly when absent', () => {
    const html = renderDecisionAcceptanceHtml(
      {
        personal: baseData.personal,
        target: { name: '株式会社ミニマル' },
        seasonalGreetings: {},
      },
      { now: '2026-05-01' },
    );
    assert.match(html, /株式会社ミニマル\s*御中/);
    assert.doesNotMatch(html, /入社予定日/);
    assert.doesNotMatch(html, /同封書類/);
  });

  it('escapes HTML special characters in target and personal fields', () => {
    const html = renderDecisionAcceptanceHtml(
      {
        personal: { ...baseData.personal, name: '<script>x()</script>' },
        target: { name: '<b>Corp</b>', charge: '<i>HR</i>', items: ['<svg>'] },
        seasonalGreetings: { '4': '<em>春</em>' },
      },
      { now: '2026-04-05' },
    );
    assert.doesNotMatch(html, /<script>x\(\)<\/script>/);
    assert.match(html, /&lt;script&gt;x\(\)&lt;\/script&gt;/);
    assert.match(html, /&lt;b&gt;Corp&lt;\/b&gt;/);
  });
});
