import { fetchLiveDashboardData } from '../server/notion.mjs';
import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  // CORS & Disable caching for real-time Notion sync
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const apiKey = (process.env.NOTION_API_KEY || process.env.NOTION_TOKEN || '').trim();
  let liveError = null;

  if (apiKey) {
    try {
      const data = await fetchLiveDashboardData(apiKey);
      return res.status(200).json({
        ...data,
        source: 'live-notion-api',
        liveConfigured: true
      });
    } catch (err) {
      liveError = err?.message || 'Unknown Notion API error';
      console.error('Notion API error in serverless function:', err);
    }
  } else {
    liveError = 'NOTION_API_KEY 환경 변수가 서버에 설정되지 않았습니다.';
  }

  // Fallback to static data (explicitly mark as snapshot)
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'dashboard-data.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      return res.status(200).json({
        ...parsed,
        source: 'local-snapshot',
        liveConfigured: !!apiKey,
        liveError
      });
    }
  } catch (e) {
    console.error('Fallback read error:', e);
  }

  return res.status(500).json({
    error: 'Failed to load dashboard data',
    liveConfigured: !!apiKey,
    liveError
  });
}
