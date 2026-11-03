// Notion Data Sync Script
// Run via: npm run sync (or node scripts/sync-notion.mjs)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔄 [Notion Sync] Updating dashboard data...');
// Re-executes the build-data script
import('./build-data.mjs').then(() => {
  console.log('✅ [Notion Sync] Successfully updated dashboard data!');
}).catch(err => {
  console.error('❌ [Notion Sync] Error updating data:', err);
});
