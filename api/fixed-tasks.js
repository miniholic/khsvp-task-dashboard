import { fetchLiveFixedTasksData, getGoogleOAuthClientId } from '../server/sheets.mjs';
import fs from 'fs';
import path from 'path';

function extractBearerToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const accessToken = extractBearerToken(req);
  const googleOAuthClientId = getGoogleOAuthClientId();
  let liveError = null;
  let errorCode = null;

  try {
    const data = await fetchLiveFixedTasksData({ accessToken: accessToken || undefined });
    return res.status(200).json({
      ...data,
      source: 'live-google-sheets',
      authMode: accessToken ? 'google-oauth' : 'public-or-service',
      liveConfigured: true,
      googleOAuthClientId,
    });
  } catch (err) {
    liveError = err?.message || 'Unknown Google Sheets fetch error';
    errorCode = err?.code || null;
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
        authMode: accessToken ? 'google-oauth-failed' : 'anonymous',
        liveConfigured: true,
        googleOAuthClientId,
        liveError,
        errorCode,
      });
    }
  } catch (e) {
    console.error('Fixed tasks fallback read error:', e);
  }

  return res.status(500).json({
    error: 'Failed to load fixed tasks data',
    liveConfigured: true,
    googleOAuthClientId,
    liveError,
    errorCode,
  });
}
