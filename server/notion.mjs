// Notion API Integration Service
// Uses native Node fetch without external dependencies

export const DB_IDS = {
  // Verified Notion Database IDs (from Notion Database URLs)
  monthlyReports: process.env.NOTION_MONTHLY_REPORT_DB_ID || '3fc72503-127e-800d-90b3-d87b0efbc8a5',
  upperTasks: process.env.NOTION_UPPER_TASKS_DB_ID || '3fc72503-127e-8006-8754-c87b6dc0290d',
  tasks: process.env.NOTION_TASKS_DB_ID || '3fc72503-127e-80d0-a379-eba959ba6c0e',
  departments: process.env.NOTION_DEPT_DB_ID || '3fc72503-127e-8014-9419-c8485a340b3b',

  // Alternate collection IDs fallback
  monthlyReportsAlt: '3fc72503-127e-8099-a27b-000b811ca8df',
  upperTasksAlt: '3fc72503-127e-8004-9b6c-000b65ddc754',
  tasksAlt: '3fc72503-127e-807c-a90c-000b5b9d78ef',
  departmentsAlt: '3fc72503-127e-8092-bb6e-000bb354e0cd',
};

// Helper: Extract plain text from Notion property
export function getPlainText(prop) {
  if (!prop) return '';
  if (prop.type === 'title') {
    return prop.title?.map(t => t.plain_text).join('') || '';
  }
  if (prop.type === 'rich_text') {
    return prop.rich_text?.map(t => t.plain_text).join('') || '';
  }
  if (prop.type === 'number') {
    return prop.number;
  }
  if (prop.type === 'select') {
    return prop.select?.name || '';
  }
  if (prop.type === 'date') {
    return prop.date?.start || '';
  }
  if (prop.type === 'relation') {
    return prop.relation?.map(r => r.id) || [];
  }
  return '';
}

// Fetch all pages from a database via Notion REST API with alternative ID fallback
export async function queryNotionDatabase(apiKey, databaseId, filter = null, altId = null) {
  const tryIds = [databaseId];
  if (altId && altId !== databaseId) tryIds.push(altId);

  let lastError = null;

  for (const idToTry of tryIds) {
    const cleanId = idToTry.replace(/-/g, '');
    const url = `https://api.notion.com/v1/databases/${cleanId}/query`;
    
    let results = [];
    let hasMore = true;
    let startCursor = undefined;

    try {
      while (hasMore) {
        const body = {
          page_size: 100,
          ...(startCursor ? { start_cursor: startCursor } : {}),
          ...(filter ? { filter } : {})
        };

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Notion-Version': '2022-06-28',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.message || response.statusText;
          throw new Error(`Notion API error (${response.status}): ${errMsg}`);
        }

        const data = await response.json();
        results = results.concat(data.results || []);
        hasMore = data.has_more;
        startCursor = data.next_cursor;
      }
      return results;
    } catch (err) {
      lastError = err;
      if (err.message.includes('404') && tryIds.indexOf(idToTry) < tryIds.length - 1) {
        console.log(`⚠️ ID ${idToTry} returned 404, attempting alternate ID ${altId}...`);
        continue;
      }
    }
  }

  throw lastError;
}

// Fetch complete live dataset from Notion
export async function fetchLiveDashboardData(apiKey) {
  console.log('🔄 Fetching live data from Notion API...');

  // Filter for monthly reports with connected tasks
  const monthlyFilter = {
    property: '최신현황 연결과제',
    relation: {
      is_not_empty: true
    }
  };

  const [monthlyPages, deptPages, upperTaskPages, taskPages] = await Promise.all([
    queryNotionDatabase(apiKey, DB_IDS.monthlyReports, monthlyFilter, DB_IDS.monthlyReportsAlt),
    queryNotionDatabase(apiKey, DB_IDS.departments, null, DB_IDS.departmentsAlt),
    queryNotionDatabase(apiKey, DB_IDS.upperTasks, null, DB_IDS.upperTasksAlt),
    queryNotionDatabase(apiKey, DB_IDS.tasks, null, DB_IDS.tasksAlt),
  ]);

  console.log(`✅ Retrieved from Notion: ${monthlyPages.length} reports, ${taskPages.length} tasks, ${deptPages.length} depts, ${upperTaskPages.length} upper tasks`);

  const normId = (id) => (id || '').replace(/-/g, '').toLowerCase();

  const deptMap = new Map();
  deptPages.forEach(p => {
    const props = p.properties;
    const item = {
      id: p.id,
      name: getPlainText(props['부서명']) || getPlainText(props['Name']) || '미지정 부서',
      parentOrg: getPlainText(props['상위조직']) || '',
      deptId: getPlainText(props['부서ID']) || ''
    };
    deptMap.set(normId(p.id), item);
  });

  const upperTaskMap = new Map();
  upperTaskPages.forEach(p => {
    const props = p.properties;
    const item = {
      id: p.id,
      name: getPlainText(props['상위과제명']) || getPlainText(props['Name']) || '기타 상위과제',
      domain: getPlainText(props['영역']) || '기타',
      upperTaskId: getPlainText(props['상위과제 ID']) || ''
    };
    upperTaskMap.set(normId(p.id), item);
  });

  const taskMap = new Map();
  taskPages.forEach(p => {
    const props = p.properties;
    const item = {
      id: p.id,
      name: getPlainText(props['실행과제명']) || getPlainText(props['Name']) || '',
      taskId: getPlainText(props['실행과제 ID']) || '',
      status: getPlainText(props['운영상태']) || '추진',
      deptIds: (props['주관부서']?.relation || []).map(r => normId(r.id)),
      upperTaskIds: (props['상위과제']?.relation || []).map(r => normId(r.id)),
    };
    taskMap.set(normId(p.id), item);
  });

  const dataset = monthlyPages.map(page => {
    const p = page.properties;
    
    const connectedTaskIds = (p['최신현황 연결과제']?.relation || p['실행과제']?.relation || []).map(r => normId(r.id));
    const task = connectedTaskIds.length > 0 ? taskMap.get(connectedTaskIds[0]) : null;

    const reportDeptIds = (p['보고부서']?.relation || []).map(r => normId(r.id));
    const deptId = reportDeptIds.length > 0 ? reportDeptIds[0] : (task && task.deptIds.length > 0 ? task.deptIds[0] : null);
    const dept = deptId ? deptMap.get(deptId) : null;

    const upperTaskId = task && task.upperTaskIds.length > 0 ? task.upperTaskIds[0] : null;
    const upperTask = upperTaskId ? upperTaskMap.get(upperTaskId) : null;

    const progressVal = p['진행률 수치']?.number;
    const progress = typeof progressVal === 'number' ? progressVal : 0;

    let statusTier = '미흡';
    if (progress >= 70) statusTier = '양호';
    else if (progress >= 50) statusTier = '주의';

    const reportName = getPlainText(p['보고명']) || getPlainText(p['Name']);

    return {
      id: page.id,
      reportName,
      reportKey: getPlainText(p['보고키']) || '',
      reportMonth: getPlainText(p['보고월']) || '',
      progress,
      progressRaw: getPlainText(p['진행률 원문']) || `${progress}%`,
      progressType: getPlainText(p['진행률 유형']) || '단일값',
      statusTier,
      scheduleStatus: getPlainText(p['일정상태']) || '정상',
      phase: getPlainText(p['추진단계']) || '실행',
      summary: getPlainText(p['핵심요약']) || '',
      achievements: getPlainText(p['주요실적']) || '',
      futurePlans: getPlainText(p['향후계획']) || '',
      risks: getPlainText(p['문제/위험요인']) || '',
      supportRequests: getPlainText(p['의사결정/지원요청']) || '',
      reviewStatus: getPlainText(p['검토상태']) || '확정',
      reviewMemo: getPlainText(p['검토메모']) || '',
      confirmedAt: getPlainText(p['확정일시']) || '',
      taskId: task ? task.taskId : '',
      taskName: task ? task.name : reportName.replace(/^[0-9\-]+ · /, ''),
      taskStatus: task ? task.status : '추진',
      departmentId: dept ? dept.deptId : '',
      departmentName: dept ? dept.name : '미지정 부서',
      parentOrg: dept ? dept.parentOrg : '',
      upperTaskId: upperTask ? upperTask.upperTaskId : '',
      upperTaskName: upperTask ? upperTask.name : '기타 상위과제',
      upperTaskDomain: upperTask ? upperTask.domain : '기타',
    };
  });

  const depts = {};
  dataset.forEach(d => {
    const key = d.departmentName;
    if (!depts[key]) {
      depts[key] = { name: key, count: 0, totalProgress: 0, parentOrg: d.parentOrg };
    }
    depts[key].count++;
    depts[key].totalProgress += d.progress;
  });

  const upperTasks = {};
  dataset.forEach(d => {
    const key = d.upperTaskName;
    if (!upperTasks[key]) {
      upperTasks[key] = { name: key, count: 0, totalProgress: 0, domain: d.upperTaskDomain };
    }
    upperTasks[key].count++;
    upperTasks[key].totalProgress += d.progress;
  });

  const total = dataset.length;
  const avgProgress = total > 0 ? Number((dataset.reduce((acc, cur) => acc + cur.progress, 0) / total).toFixed(1)) : 0;

  return {
    source: 'live-notion-api',
    lastUpdated: new Date().toISOString(),
    totalTasks: total,
    avgProgress,
    statusDistribution: {
      '양호': dataset.filter(d => d.statusTier === '양호').length,
      '주의': dataset.filter(d => d.statusTier === '주의').length,
      '미흡': dataset.filter(d => d.statusTier === '미흡').length,
    },
    departments: Object.values(depts).map(d => ({
      name: d.name,
      parentOrg: d.parentOrg,
      count: d.count,
      avgProgress: Number((d.totalProgress / d.count).toFixed(1)),
    })),
    upperTasks: Object.values(upperTasks).map(u => ({
      name: u.name,
      domain: u.domain,
      count: u.count,
      avgProgress: Number((u.totalProgress / u.count).toFixed(1)),
    })),
    tasks: dataset
  };
}
