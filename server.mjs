import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchLiveDashboardData } from './server/notion.mjs';
import { fetchLiveFixedTasksData, getGoogleOAuthClientId } from './server/sheets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple native .env loader without external dependencies
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^['"](.*)['"]$/, '$1');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

const PORT = process.env.PORT || 3030;
const NOTION_API_KEY = process.env.NOTION_API_KEY || process.env.NOTION_TOKEN;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

// In-memory cache for fast response (TTL: 60s)
let cachedData = null;
let lastCacheTime = 0;
let cachedFixedTasks = null;
let lastFixedTasksCacheTime = 0;
const CACHE_TTL_MS = 60 * 1000;

async function getFixedTasksData(forceRefresh = false, accessToken = '') {
  const now = Date.now();
  const googleOAuthClientId = getGoogleOAuthClientId();

  if (!accessToken && !forceRefresh && cachedFixedTasks && (now - lastFixedTasksCacheTime < CACHE_TTL_MS)) {
    return { ...cachedFixedTasks, googleOAuthClientId };
  }

  let liveError = null;
  let errorCode = null;
  try {
    const live = await fetchLiveFixedTasksData({ accessToken: accessToken || undefined });
    const enriched = {
      ...live,
      source: 'live-google-sheets',
      authMode: accessToken ? 'google-oauth' : 'public-or-service',
      liveConfigured: true,
      googleOAuthClientId,
    };

    if (!accessToken) {
      cachedFixedTasks = enriched;
      lastFixedTasksCacheTime = now;
    }

    // Persist to local JSON snapshot as fallback
    const dataPath = path.join(__dirname, 'public', 'data', 'fixed-tasks-data.json');
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFileSync(dataPath, JSON.stringify(live, null, 2));
    return enriched;
  } catch (err) {
    liveError = err?.message || 'Google Sheets live fetch failed';
    errorCode = err?.code || null;
    console.error('⚠️ Google Sheets Live Fetch Error:', liveError);
    console.log('Falling back to fixed-tasks local snapshot...');
  }

  const fallbackPath = path.join(__dirname, 'public', 'data', 'fixed-tasks-data.json');
  if (fs.existsSync(fallbackPath)) {
    const raw = fs.readFileSync(fallbackPath, 'utf8');
    const parsed = JSON.parse(raw);
    parsed.source = 'local-snapshot';
    parsed.authMode = accessToken ? 'google-oauth-failed' : 'anonymous';
    parsed.liveConfigured = true;
    parsed.googleOAuthClientId = googleOAuthClientId;
    parsed.liveError = liveError;
    parsed.errorCode = errorCode;
    if (!accessToken) {
      cachedFixedTasks = parsed;
      lastFixedTasksCacheTime = now;
    }
    return parsed;
  }

  throw new Error('No fixed tasks data found');
}

async function getDashboardData(forceRefresh = false) {
  const now = Date.now();
  
  // Return cached in-memory if fresh and not forced
  if (!forceRefresh && cachedData && (now - lastCacheTime < CACHE_TTL_MS)) {
    return cachedData;
  }

  // 1. If Notion API Key is available, fetch live
  if (NOTION_API_KEY) {
    try {
      const live = await fetchLiveDashboardData(NOTION_API_KEY);
      cachedData = live;
      lastCacheTime = now;
      
      // Persist to local JSON as fallback
      const dataPath = path.join(__dirname, 'public', 'data', 'dashboard-data.json');
      fs.mkdirSync(path.dirname(dataPath), { recursive: true });
      fs.writeFileSync(dataPath, JSON.stringify(live, null, 2));
      return live;
    } catch (err) {
      console.error('⚠️ Notion Live API Error:', err.message);
      console.log('Falling back to local snapshot...');
    }
  }

  // 2. Fallback to local snapshot file
  const fallbackPath = path.join(__dirname, 'public', 'data', 'dashboard-data.json');
  if (fs.existsSync(fallbackPath)) {
    const raw = fs.readFileSync(fallbackPath, 'utf8');
    const parsed = JSON.parse(raw);
    parsed.source = 'local-snapshot';
    parsed.liveConfigured = !!NOTION_API_KEY;
    cachedData = parsed;
    lastCacheTime = now;
    return parsed;
  }

  throw new Error('No dashboard data found');
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  let pathname = reqUrl.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API: Status check
  if (pathname === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      liveEnabled: !!NOTION_API_KEY,
      lastUpdated: cachedData?.lastUpdated || null,
      totalTasks: cachedData?.totalTasks || 0
    }));
    return;
  }

  // API: Fixed Tasks (Google Sheets Live + Snapshot Fallback)
  if (pathname === '/api/fixed-tasks' || pathname === '/data/fixed-tasks-data.json') {
    const forceRefresh = reqUrl.searchParams.get('refresh') === 'true';
    const authHeader = req.headers.authorization || '';
    const accessToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    try {
      const data = await getFixedTasksData(forceRefresh, accessToken);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // API: Get Data or Live Sync
  if (pathname === '/api/data' || pathname === '/api/sync' || pathname === '/data/dashboard-data.json') {
    const forceRefresh = reqUrl.searchParams.get('refresh') === 'true' || pathname === '/api/sync';
    try {
      const data = await getDashboardData(forceRefresh);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Root or HTML
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  let filePath = path.join(__dirname, pathname);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(__dirname, 'public', pathname);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  } else {
    // SPA fallback: return index.html
    const indexPath = path.join(__dirname, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(indexPath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
    }
  }
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 [04. 월간보고 현황 대시보드] 가 시작되었습니다!`);
  console.log(`🌐 로컬 접속 주소: http://localhost:${PORT}`);
  if (NOTION_API_KEY) {
    console.log(`⚡ [실시간 연동] Notion API 실시간 연동 활성화 (Live Mode)`);
  } else {
    console.log(`📁 [스냅샷 모드] 로컬 데이터 로드됨 (.env에 NOTION_API_KEY 설정 시 실시간 연동 활성화)`);
  }
  console.log(`==================================================\n`);
});
