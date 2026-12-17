import crypto from 'crypto';

/**
 * Google Sheets Live Data Fetcher & RFC-4180 CSV Parser
 * Target: 부총장 관할 영역별 지표 (고정과제 현황)
 * Spreadsheet ID: 1iBqiB7NgpUx2IicQ93HQDs5Ns8XX1NA5BXEhZcGpnHY
 * Sheet GID: 1115838130 ([Evaluation:고정과제])
 * Header: B8:L8, Data: B9:L+
 *
 * Supported Live Auth / Fetch Modes (in priority order):
 * 1. Google Service Account (GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY) — private sheets
 * 2. Custom Published CSV / Apps Script Web App URL (FIXED_TASKS_CSV_URL or FIXED_TASKS_APPS_SCRIPT_URL) — private or tab-published
 * 3. Public Google Sheets CSV / GViz export ("링크가 있는 모든 사용자: 뷰어")
 */

export const SHEET_CONFIG = {
  spreadsheetId: process.env.FIXED_TASKS_SHEET_ID || '1iBqiB7NgpUx2IicQ93HQDs5Ns8XX1NA5BXEhZcGpnHY',
  gid: process.env.FIXED_TASKS_SHEET_GID || '1115838130',
  sheetName: process.env.FIXED_TASKS_SHEET_NAME || '[Evaluation:고정과제]',
};

export function getGoogleOAuthClientId() {
  return (process.env.GOOGLE_OAUTH_CLIENT_ID || process.env.VITE_GOOGLE_OAUTH_CLIENT_ID || '').trim();
}

export function getSheetCsvUrls(config = SHEET_CONFIG) {
  const { spreadsheetId, gid } = config;
  const customUrl = (process.env.FIXED_TASKS_CSV_URL || process.env.FIXED_TASKS_APPS_SCRIPT_URL || '').trim();
  const urls = [];
  if (customUrl) urls.push(customUrl);
  urls.push(
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`,
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&gid=${gid}`
  );
  return urls;
}

export const DOMAIN_ORDER = ['전체', '서울', '국제', '의무', '대외', '기획'];

export const DOMAIN_LABELS = {
  '전체': '대학 전체 (총괄)',
  '서울': '학무부총장(서울)',
  '국제': '학무부총장(국제)',
  '의무': '의무부총장',
  '대외': '대외부총장',
  '기획': '기획조정',
};

export const TYPE_LABELS = {
  '돈': '재정 · 연구비',
  '논문': '학술 · 논문',
  '비율': '취업 · 진학률',
  '사람': '인력 · 국제화',
  '일반': '학술영향력',
};

/**
 * Robust RFC-4180 CSV parser supporting quoted multiline fields,
 * escaped quotes (""), CRLF/LF endings, and UTF-8 BOM.
 */
export function parseCSV(csvText) {
  if (!csvText || typeof csvText !== 'string') return [];
  const clean = csvText.charCodeAt(0) === 0xfeff ? csvText.slice(1) : csvText;
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // Ignore CR; LF will terminate the row
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function cleanText(value) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/\r\n/g, '\n').trim();
}

function isErrorToken(str) {
  return /^#(VALUE|REF|DIV\/0|N\/A|NAME|NUM)!$/i.test(str);
}

/**
 * Parse a display value like "2,264.4억 원", "56.0%", "973.12편", "1,395"
 * into numeric value + normalized unit string.
 */
export function parseNumericValue(raw, typeHint = '') {
  const text = cleanText(raw);
  if (!text || text === '-' || text === '—' || isErrorToken(text)) {
    return { value: null, unit: '' };
  }

  const normalized = text.replace(/,/g, '');
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  if (!match) {
    return { value: null, unit: '' };
  }

  const value = Number.parseFloat(match[0]);
  if (!Number.isFinite(value)) {
    return { value: null, unit: '' };
  }

  let unit = normalized.replace(match[0], '').trim();
  if (!unit && typeHint === '사람') unit = '명';
  if (unit === '억원') unit = '억 원';

  return { value, unit };
}

/**
 * Strictly parse the sheet's "목표 달성 비율" column value.
 * Preserves the exact percentage from Google Sheets without recalculating.
 */
export function parseAchievementRate(raw) {
  const text = cleanText(raw);
  if (!text || text === '-' || isErrorToken(text) || text.includes('목표 없음')) {
    return null;
  }
  const match = text.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = Number.parseFloat(match[0]);
  if (!Number.isFinite(num)) return null;
  return Math.round(num * 100) / 100;
}

/**
 * 3-tier KHU status classification for Fixed Tasks (고정과제 현황):
 * 양호 (80%+) -> Kyung Hee Blue (#0D326F)
 * 주의 (50~80%) -> Kyung Hee Gold (#C0A353)
 * 미흡 (<50%) -> Kyung Hee Red (#A40F16)
 * 목표없음 -> Cool Gray (#717171)
 */
export function getStatusTier(rate) {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) {
    return '목표없음';
  }
  if (rate >= 80) return '양호';
  if (rate >= 50) return '주의';
  return '미흡';
}

function parseDeltaDirection(raw) {
  const text = cleanText(raw);
  if (!text || text === '-' || isErrorToken(text)) return 'flat';
  if (text.includes('↑') || text.includes('▲') || text.startsWith('+')) return 'up';
  if (text.includes('↓') || text.includes('▼') || text.startsWith('-')) return 'down';
  return 'flat';
}

function computeStats(list) {
  const rated = list.filter((item) => item.achievementRate !== null);
  const avg = rated.length
    ? Math.round((rated.reduce((sum, item) => sum + item.achievementRate, 0) / rated.length) * 10) / 10
    : 0;

  const statusDistribution = {
    '양호': 0,
    '주의': 0,
    '미흡': 0,
    '목표없음': 0,
  };
  let exceededCount = 0;

  for (const item of list) {
    statusDistribution[item.statusTier] = (statusDistribution[item.statusTier] || 0) + 1;
    if (item.achievementRate !== null && item.achievementRate >= 100) {
      exceededCount++;
    }
  }

  return {
    totalCount: list.length,
    ratedCount: rated.length,
    avgAchievementRate: avg,
    exceededCount,
    statusDistribution,
  };
}

/**
 * Transform 2D row array (from CSV parser, Google Sheets API v4, or Apps Script JSON)
 * into structured JSON for the Fixed Tasks Status Dashboard.
 */
export function transformFixedTasksRows(rows, meta = {}) {
  if (!Array.isArray(rows) || rows.length < 9) {
    throw new Error(`시트 행 수가 부족합니다 (감지된 행: ${rows?.length || 0})`);
  }

  // Locate header row (expected index 7 -> row 8: B8:L8)
  let headerRowIdx = 7;
  const checkHeader = (r) => {
    if (!r || r.length < 12) return false;
    const b = cleanText(r[1]);
    const l = cleanText(r[11]);
    return b.includes('지표') && (l.includes('달성') || l.includes('비율'));
  };

  if (!checkHeader(rows[headerRowIdx])) {
    const found = rows.findIndex((r, idx) => idx < 20 && checkHeader(r));
    if (found === -1) {
      throw new Error('시트 헤더(B8:L8 — 지표 / 목표 달성 비율)를 찾을 수 없습니다.');
    }
    headerRowIdx = found;
  }

  const headerRow = rows[headerRowIdx];
  const headersBtoL = headerRow.slice(1, 12).map((h) => cleanText(h).replace(/\n+/g, ' '));

  // Extract metadata from rows above header
  const sheetTitle = cleanText(rows[1]?.[1]) || '대학 경영목표별 추진 현황';
  const contactTeam = cleanText(rows[3]?.[2]) || '학술진흥팀';
  const updateWeek = cleanText(rows[3]?.[4]) || cleanText(rows[3]?.[5]) || '';
  const notice = cleanText(rows[4]?.[1]) || '';

  // Identify 2026 academic year bi-weekly trend columns (year row === '2026', e.g. 2603_2주차 .. 2612_2주차)
  const yearRow = rows[headerRowIdx - 1] || [];
  const trendColumns = [];
  for (let col = 14; col < headerRow.length; col++) {
    const label = cleanText(headerRow[col]);
    const yearTag = cleanText(yearRow[col]);
    if (yearTag === '2026' && /^\d{4}_\d주차$/.test(label)) {
      trendColumns.push({ col, label });
    }
  }

  // Parse data rows from headerRowIdx + 1 onward (B9:L+) with forward-fill for merged cells
  const rawIndicators = [];
  let prevType = '';
  let prevIndicator = '';
  let prevDept = '';

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 6) continue;

    const rawType = cleanText(r[0]);
    const rawIndicator = cleanText(r[1]);
    const rawDept = cleanText(r[2]);
    const scope = cleanText(r[3]);
    const domain = cleanText(r[4]);
    const currentRaw = cleanText(r[5]);
    const deltaRawOriginal = cleanText(r[6]);
    const prevYearRaw = cleanText(r[7]);
    const topUniversityRaw = cleanText(r[8]);
    const targetRaw = cleanText(r[9]);
    const note = cleanText(r[10]);
    const rateRaw = cleanText(r[11]);
    const inputMode = cleanText(r[12]);

    // Skip completely blank trailing rows
    if (!rawIndicator && !scope && !currentRaw && !targetRaw) continue;

    // Forward-fill merged cells when indicator cell is blank in sub-rows
    const type = rawType || prevType;
    const indicator = rawIndicator || prevIndicator;
    if (!indicator) continue;

    if (rawType) prevType = rawType;
    if (rawIndicator) prevIndicator = rawIndicator;
    if (rawDept) prevDept = rawDept;

    const department = rawDept || (scope === '전체' ? '복수 부서 (총괄)' : prevDept || '-');
    const normalizedDomain = domain || '전체';
    const normalizedScope = scope || normalizedDomain;

    const deltaRaw = isErrorToken(deltaRawOriginal) ? '-' : (deltaRawOriginal || '-');
    const currentParsed = parseNumericValue(currentRaw, type);
    const targetParsed = parseNumericValue(targetRaw, type);
    const prevYearParsed = parseNumericValue(prevYearRaw, type);
    const achievementRate = parseAchievementRate(rateRaw);
    const statusTier = getStatusTier(achievementRate);
    const unit = currentParsed.unit || targetParsed.unit || prevYearParsed.unit || '';

    // Extract 2026 weekly trend points (only non-empty numeric values; stop before trailing 0.0 placeholders)
    const rawTrend = [];
    for (const tc of trendColumns) {
      const cell = cleanText(r[tc.col]);
      if (!cell || cell === '-' || isErrorToken(cell)) continue;
      const parsed = parseNumericValue(cell, type);
      if (parsed.value !== null) {
        rawTrend.push({
          label: tc.label.replace(/^26/, '').replace('_', ' '),
          fullLabel: tc.label,
          raw: cell,
          value: parsed.value,
        });
      }
    }

    // Trim trailing zero placeholders after the active update week
    let lastPositiveIdx = rawTrend.length - 1;
    while (lastPositiveIdx > 0 && rawTrend[lastPositiveIdx].value === 0) {
      lastPositiveIdx--;
    }
    const trend2026 = rawTrend.slice(0, lastPositiveIdx + 1);

    rawIndicators.push({
      id: `ft-${i + 1}`,
      rowNumber: i + 1,
      type,
      typeLabel: TYPE_LABELS[type] || type || '기타',
      indicator,
      department,
      scope: normalizedScope,
      domain: normalizedDomain,
      isOverall: normalizedScope === '전체',
      currentRaw: isErrorToken(currentRaw) ? '-' : (currentRaw || '-'),
      currentValue: currentParsed.value,
      unit,
      deltaRaw,
      deltaDirection: parseDeltaDirection(deltaRaw),
      prevYearRaw: isErrorToken(prevYearRaw) ? '-' : (prevYearRaw || '-'),
      prevYearValue: prevYearParsed.value,
      topUniversity: topUniversityRaw && topUniversityRaw !== '-' ? topUniversityRaw : '',
      targetRaw: isErrorToken(targetRaw) ? '-' : (targetRaw || '-'),
      targetValue: targetParsed.value,
      note,
      achievementRateRaw: rateRaw || (achievementRate === null ? '목표 미설정' : `${achievementRate}%`),
      achievementRate,
      statusTier,
      inputMode: inputMode || '연계',
      trend2026,
    });
  }

  // Deduplicate exact identical rows (e.g., FWCI & 기술이전수입 appear as both 연계 & 수기입력)
  // Prefer '연계' over '수기입력'.
  const deduped = [];
  const seenKeys = new Map();

  for (const item of rawIndicators) {
    const exactKey = `${item.indicator}||${item.scope}||${item.domain}||${item.department}`;
    if (seenKeys.has(exactKey)) {
      const existingIdx = seenKeys.get(exactKey);
      if (deduped[existingIdx].inputMode !== '연계' && item.inputMode === '연계') {
        deduped[existingIdx] = item;
      }
      continue;
    }

    // Also collapse redundant child row when domain === scope and an identical scope='전체' row
    // already exists in the exact same domain (e.g., 자금수입 in 기획)
    const overallSameDomain = deduped.find(
      (prev) =>
        prev.indicator === item.indicator &&
        prev.domain === item.domain &&
        prev.scope === '전체' &&
        item.scope === item.domain &&
        prev.currentRaw === item.currentRaw &&
        prev.targetRaw === item.targetRaw
    );
    if (overallSameDomain) {
      continue;
    }

    seenKeys.set(exactKey, deduped.length);
    deduped.push(item);
  }

  // Overall university-level KPIs (scope === '전체')
  const overallIndicators = deduped.filter((item) => item.isOverall);
  const summaryStats = computeStats(overallIndicators);

  // Domain-level aggregations
  const domains = DOMAIN_ORDER.map((domainName) => {
    const items =
      domainName === '전체'
        ? overallIndicators
        : deduped.filter((item) => item.domain === domainName);
    const stats = computeStats(items);
    return {
      name: domainName,
      label: DOMAIN_LABELS[domainName] || domainName,
      ...stats,
    };
  }).filter((d) => d.totalCount > 0);

  // Category (Type) aggregations across overall indicators
  const typeOrder = ['돈', '논문', '비율', '사람', '일반'];
  const categories = typeOrder
    .map((typeKey) => {
      const items = overallIndicators.filter((item) => item.type === typeKey);
      if (items.length === 0) return null;
      return {
        type: typeKey,
        label: TYPE_LABELS[typeKey] || typeKey,
        ...computeStats(items),
      };
    })
    .filter(Boolean);

  return {
    title: sheetTitle,
    contactTeam,
    updateWeek,
    notice,
    headers: headersBtoL,
    spreadsheetId: SHEET_CONFIG.spreadsheetId,
    gid: SHEET_CONFIG.gid,
    sheetName: SHEET_CONFIG.sheetName,
    lastUpdated: new Date().toISOString(),
    source: meta.source || 'live-google-sheets',
    liveConfigured: true,
    summary: {
      totalIndicators: summaryStats.totalCount,
      totalAllRows: deduped.length,
      ratedIndicators: summaryStats.ratedCount,
      avgAchievementRate: summaryStats.avgAchievementRate,
      exceededCount: summaryStats.exceededCount,
      statusDistribution: summaryStats.statusDistribution,
    },
    domains,
    categories,
    indicators: deduped,
  };
}

/**
 * Transform raw CSV text from [Evaluation:고정과제] into structured JSON.
 */
export function transformFixedTasksCsv(csvText, meta = {}) {
  const rows = parseCSV(csvText);
  return transformFixedTasksRows(rows, meta);
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function getServiceAccountCredentials() {
  const rawJson = (process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '').trim();
  if (rawJson) {
    const parsed = JSON.parse(rawJson);
    if (parsed.client_email && parsed.private_key) {
      return {
        clientEmail: parsed.client_email,
        privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
      };
    }
  }
  const clientEmail = (process.env.GOOGLE_CLIENT_EMAIL || '').trim();
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').trim().replace(/\\n/g, '\n');
  if (clientEmail && privateKey) {
    return { clientEmail, privateKey };
  }
  return null;
}

async function fetchViaServiceAccount(config, timeoutMs) {
  const creds = getServiceAccountCredentials();
  if (!creds) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: creds.clientEmail,
      scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  );
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = base64UrlEncode(signer.sign(creds.privateKey));
  const assertion = `${signingInput}.${signature}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
      signal: controller.signal,
    });
    if (!tokenRes.ok) {
      throw new Error(`Google OAuth 토큰 발급 실패 (HTTP ${tokenRes.status})`);
    }
    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    if (!accessToken) {
      throw new Error('Google OAuth access_token이 반환되지 않았습니다.');
    }

    const range = encodeURIComponent(`'${config.sheetName}'!A1:CD120`);
    const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}?valueRenderOption=FORMATTED_VALUE`;
    const sheetRes = await fetch(valuesUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    });
    if (!sheetRes.ok) {
      throw new Error(`Google Sheets API v4 조회 실패 (HTTP ${sheetRes.status})`);
    }
    const sheetJson = await sheetRes.json();
    return transformFixedTasksRows(sheetJson.values || [], { source: 'live-google-sheets' });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch live fixed tasks directly via a user-supplied Google OAuth2 access token
 * (obtained in the browser via Google Identity Services with spreadsheets.readonly scope).
 */
export async function fetchViaOAuthToken(accessToken, config = SHEET_CONFIG, timeoutMs = 10000) {
  const token = (accessToken || '').trim();
  if (!token) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const range = encodeURIComponent(`'${config.sheetName}'!A1:CD120`);
    const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}?valueRenderOption=FORMATTED_VALUE`;
    const sheetRes = await fetch(valuesUrl, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });

    if (sheetRes.status === 401) {
      const err = new Error('Google 로그인 세션이 만료되었습니다. 다시 로그인해 주세요.');
      err.code = 'GOOGLE_TOKEN_EXPIRED';
      throw err;
    }
    if (sheetRes.status === 403) {
      const err = new Error('로그인한 Google 계정에 해당 시트 열람 권한이 없습니다. 시트 접근 권한이 있는 @khu.ac.kr 계정으로 다시 로그인해 주세요.');
      err.code = 'GOOGLE_ACCESS_DENIED';
      throw err;
    }
    if (!sheetRes.ok) {
      throw new Error(`Google Sheets API 조회 실패 (HTTP ${sheetRes.status})`);
    }

    const sheetJson = await sheetRes.json();
    return transformFixedTasksRows(sheetJson.values || [], { source: 'live-google-sheets' });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch live fixed tasks data via user OAuth token (if supplied), Service Account (if configured),
 * Published CSV / Apps Script URL (if configured), or public Google Sheets CSV/GViz.
 */
export async function fetchLiveFixedTasksData(options = {}) {
  const timeoutMs = options.timeoutMs || 10000;
  const config = options.config || SHEET_CONFIG;

  // 0. User-authenticated Google OAuth2 Bearer token (browser Google Sign-In popup)
  if (options.accessToken) {
    return await fetchViaOAuthToken(options.accessToken, config, timeoutMs);
  }

  // 1. Private sheet via Google Service Account (if env vars are configured)
  const saResult = await fetchViaServiceAccount(config, timeoutMs);
  if (saResult) return saResult;

  // 2. Published CSV / Apps Script URL / Public CSV / GViz endpoints
  const urls = getSheetCsvUrls(config);
  const errors = [];

  for (const url of urls) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'KHU-Dashboard/2.0',
          'Accept': 'application/json,text/csv,text/plain,*/*',
        },
      });
      clearTimeout(timer);

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error(`시트 접근 권한 없음 (HTTP ${res.status}) — 시트가 비공개 상태입니다.`);
        }
        throw new Error(`HTTP ${res.status} (${url})`);
      }

      const text = await res.text();
      const trimmed = text.trim();

      // Guard against HTML login redirect pages when sheet is not publicly accessible
      if (/^<!doctype html/i.test(trimmed) || /<html[\s>]/i.test(trimmed.slice(0, 500))) {
        throw new Error('Google 로그인 페이지가 반환되었습니다 — 시트가 비공개 상태입니다.');
      }

      // Support JSON responses (e.g., Google Apps Script Web App returning { values: [[...]] } or [[...]])
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        const parsed = JSON.parse(trimmed);
        const rows = Array.isArray(parsed) ? parsed : parsed?.values;
        if (Array.isArray(rows)) {
          return transformFixedTasksRows(rows, { source: 'live-google-sheets' });
        }
      }

      return transformFixedTasksCsv(text, { source: 'live-google-sheets' });
    } catch (err) {
      clearTimeout(timer);
      errors.push(err?.message || String(err));
    }
  }

  throw new Error(errors[0] || 'Google Sheets 데이터를 가져오지 못했습니다.');
}
