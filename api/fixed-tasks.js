import { fetchLiveFixedTasksData } from '../server/sheets.mjs';
import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  let liveError = null;

  try {
    const data = await fetchLiveFixedTasksData();
    return res.status(200).json({
      ...data,
      source: 'live-google-sheets',
      liveConfigured: true,
    });
  } catch (err) {
    liveError = err?.message || 'Unknown Google Sheets fetch error';
    console.error('Google Sheets API error in serverless function:', err);
  }

  // Fallback to local snapshot JSON
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'fixed-tasks-data.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      return res.status(200).json({
        ...parsed,
        source: 'local-snapshot',
        liveConfigured: true,
        liveError,
      });
    }
  } catch (e) {
    console.error('Fixed tasks fallback read error:', e);
  }

  return res.status(500).json({
    error: 'Failed to load fixed tasks data',
    liveConfigured: true,
    liveError,
  });
}
