const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Escapes untrusted text for safe insertion into HTML text or attribute values.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

/**
 * Parses a YYYY-MM-DD, YYYY/MM/DD string, or Date instance into { year, month, day }.
 * Avoids UTC midnight timezone drift by parsing numeric date parts directly.
 */
export function parseDate(input) {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new Error('Invalid date: NaN Date');
    }
    return {
      year: input.getFullYear(),
      month: input.getMonth() + 1,
      day: input.getDate(),
    };
  }

  if (typeof input === 'string') {
    const match = input.trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (!match) {
      throw new Error(`Invalid date: "${input}"`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const probe = new Date(year, month - 1, day);
    if (
      probe.getFullYear() !== year ||
      probe.getMonth() + 1 !== month ||
      probe.getDate() !== day
    ) {
      throw new Error(`Invalid date: "${input}"`);
    }
    return { year, month, day };
  }

  throw new Error(`Invalid date: unsupported type ${typeof input}`);
}

/**
 * Formats a date as Japanese year/month/day string.
 */
export function formatJapaneseDate(input, { space = true } = {}) {
  const { year, month, day } = parseDate(input);
  const sep = space ? ' ' : '';
  return `${year}年${sep}${month}月${sep}${day}日`;
}

/**
 * Calculates full age in years as of the reference date.
 */
export function calculateAge(birthdayInput, referenceInput = new Date()) {
  const birth = parseDate(birthdayInput);
  const ref = parseDate(referenceInput);

  let age = ref.year - birth.year;
  if (ref.month < birth.month || (ref.month === birth.month && ref.day < birth.day)) {
    age -= 1;
  }
  return age;
}

/**
 * Looks up the seasonal greeting string for the month of the given date.
 */
export function getSeasonalGreeting(greetings, dateInput = new Date()) {
  if (!greetings || typeof greetings !== 'object') {
    return '';
  }
  const { month } = parseDate(dateInput);
  return greetings[String(month)] ?? '';
}
