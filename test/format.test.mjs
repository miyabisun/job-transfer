import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  parseDate,
  formatJapaneseDate,
  calculateAge,
  getSeasonalGreeting,
} from '../src/format.mjs';

describe('escapeHtml', () => {
  it('escapes HTML special characters to prevent XSS', () => {
    assert.equal(
      escapeHtml('<script>alert("x" & \'y\')</script>'),
      '&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;',
    );
  });

  it('handles null, undefined, and numbers safely', () => {
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(2026), '2026');
  });
});

describe('parseDate', () => {
  it('parses YYYY-MM-DD and YYYY/MM/DD strings without timezone drift', () => {
    assert.deepEqual(parseDate('1992-04-05'), { year: 1992, month: 4, day: 5 });
    assert.deepEqual(parseDate('1992/4/5'), { year: 1992, month: 4, day: 5 });
  });

  it('extracts local date parts from a Date instance', () => {
    const date = new Date(2026, 3, 15);
    assert.deepEqual(parseDate(date), { year: 2026, month: 4, day: 15 });
  });

  it('throws on invalid date input', () => {
    assert.throws(() => parseDate('not-a-date'), /Invalid date/);
    assert.throws(() => parseDate('2026-13-01'), /Invalid date/);
    assert.throws(() => parseDate('2026-02-30'), /Invalid date/);
  });
});

describe('formatJapaneseDate', () => {
  it('formats date as YYYY年M月D日', () => {
    assert.equal(formatJapaneseDate('2026-04-05'), '2026年 4月 5日');
    assert.equal(formatJapaneseDate('2026-12-25', { space: false }), '2026年12月25日');
  });
});

describe('calculateAge', () => {
  it('calculates exact full age before, on, and after birthday', () => {
    assert.equal(calculateAge('1992-04-05', '2026-04-04'), 33);
    assert.equal(calculateAge('1992-04-05', '2026-04-05'), 34);
    assert.equal(calculateAge('1992-04-05', '2026-04-06'), 34);
  });

  it('handles leap-day birthdays on non-leap years', () => {
    assert.equal(calculateAge('2000-02-29', '2026-02-28'), 25);
    assert.equal(calculateAge('2000-02-29', '2026-03-01'), 26);
  });
});

describe('getSeasonalGreeting', () => {
  it('returns greeting for the given month from dictionary', () => {
    const greetings = { '4': '春風の候', '12': '師走の候' };
    assert.equal(getSeasonalGreeting(greetings, '2026-04-10'), '春風の候');
    assert.equal(getSeasonalGreeting(greetings, '2026-12-01'), '師走の候');
  });

  it('returns empty string when month is missing', () => {
    assert.equal(getSeasonalGreeting({}, '2026-05-01'), '');
  });
});
