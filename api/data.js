import { fetchLiveDashboardData } from '../server/notion.mjs';
import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const apiKey = process.env.NOTION_API_KEY || process.env.NOTION_TOKEN;

  if (apiKey) {
    try {
      const data = await fetchLiveDashboardData(apiKey);
      return res.status(200).json(data);
    } catch (err) {
      console.error('Notion API error in serverless function:', err);
    }
  }

  // Fallback to static data
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'dashboard-data.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return res.status(200).json(JSON.parse(content));
    }
  } catch (e) {
    console.error('Fallback read error:', e);
  }

  return res.status(500).json({ error: 'Failed to load dashboard data' });
}
