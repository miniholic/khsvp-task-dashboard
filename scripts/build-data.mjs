import fs from 'fs';
import path from 'path';

const monthlyRaw = fs.readFileSync('/Users/miniholic/.gemini/antigravity/brain/1dcab281-dd79-40c5-a686-7f7508edbb70/.system_generated/steps/36/output.txt', 'utf8');
const monthlyReports = JSON.parse(monthlyRaw).results;

const tasksRaw = fs.readFileSync('/Users/miniholic/.gemini/antigravity/brain/1dcab281-dd79-40c5-a686-7f7508edbb70/.system_generated/steps/78/output.txt', 'utf8');
const tasks = JSON.parse(tasksRaw).results;

// Departments from earlier query
const deptResults = [
  {"id":"3fc72503-127e-8042-aef9-de60363b7430","url":"https://app.notion.com/3fc72503127e8042aef9de60363b7430","상위조직":"연구처","부서ID":"HQ-RESEARCH01","부서명":"연구진흥팀"},
  {"id":"3ff72503-127e-8019-9412-e14f4314ce5d","url":"https://app.notion.com/3ff72503127e80199412e14f4314ce5d","상위조직":"미래혁신단","부서ID":"HQ-STUDENT","부서명":"학생지원센터"},
  {"id":"3ff72503-127e-802b-9691-fce6e12b3ede","url":"https://app.notion.com/3ff72503127e802b9691fce6e12b3ede","상위조직":"교무처","부서ID":"HQ-FACULTY","부서명":"교무팀"},
  {"id":"3ff72503-127e-802f-b45a-ee3fd93d7eb2","url":"https://app.notion.com/3ff72503127e802fb45aee3fd93d7eb2","상위조직":"교수학습개발원","부서ID":"ATT-CTL","부서명":"교수학습개발원"},
  {"id":"3ff72503-127e-8030-aa5f-e18f732fb150","url":"https://app.notion.com/3ff72503127e8030aa5fe18f732fb150","상위조직":"미래혁신단","부서ID":"HQ-CONSULTING","부서명":"심리상담센터"},
  {"id":"3ff72503-127e-8031-9301-e1524db1ad1b","url":"https://app.notion.com/3ff72503127e80319301e1524db1ad1b","상위조직":"미래혁신단","부서ID":"HQ-JOBS","부서명":"미래인재센터"},
  {"id":"3ff72503-127e-804c-b0f3-fb6e04a2e6ec","url":"https://app.notion.com/3ff72503127e804cb0f3fb6e04a2e6ec","상위조직":"일반대학원","부서ID":"GR-GSKHU","부서명":"일반대학원"},
  {"id":"3ff72503-127e-806f-973f-c85374371508","url":"https://app.notion.com/3ff72503127e806f973fc85374371508","상위조직":"교육혁신사업단","부서ID":"HQ-EDU","부서명":"교육혁신사업단"},
  {"id":"3ff72503-127e-8071-8133-c7dfb1e2c564","url":"https://app.notion.com/3ff72503127e80718133c7dfb1e2c564","상위조직":"교무처","부서ID":"HQ-ACADEMIC","부서명":"학사지원팀"},
  {"id":"3ff72503-127e-8088-9efa-d908598cece7","url":"https://app.notion.com/3ff72503127e80889efad908598cece7","상위조직":"산학협력단","부서ID":"HQ-RESEARCH02","부서명":"산학협력단"},
  {"id":"3ff72503-127e-809d-b143-c4d23c7d0a6e","url":"https://app.notion.com/3ff72503127e809db143c4d23c7d0a6e","상위조직":"창업지원단","부서ID":"HQ-STARTUP","부서명":"창업교육센터"},
  {"id":"3ff72503-127e-809f-934f-ed4ca75bc929","url":"https://app.notion.com/3ff72503127e809f934fed4ca75bc929","상위조직":"미래혁신단","부서ID":"HQ-HANDICAP","부서명":"장애학생지원센터"},
  {"id":"3ff72503-127e-809f-9b10-c84c228dd39c","url":"https://app.notion.com/3ff72503127e809f9b10c84c228dd39c","상위조직":"입학처","부서ID":"HQ-ADMISSION","부서명":"입학처"},
  {"id":"3ff72503-127e-80b9-9f23-cafdc6a20f78","url":"https://app.notion.com/3ff72503127e80b99f23cafdc6a20f78","상위조직":"미래혁신단","부서ID":"HQ-INTERN","부서명":"현장실습지원센터"},
  {"id":"3ff72503-127e-80c7-8ffa-eb6082312c93","url":"https://app.notion.com/3ff72503127e80c78ffaeb6082312c93","상위조직":"앵커사업단","부서ID":"HQ-ANKER","부서명":"앵커사업단"},
  {"id":"3ff72503-127e-80cf-88c3-e09b387ab415","url":"https://app.notion.com/3ff72503127e80cf88c3e09b387ab415","상위조직":"창업지원단","부서ID":"HQ-INCUBATING","부서명":"창업보육센터"}
];

// Upper tasks from earlier query
const upperTaskResults = [
  {"id":"3ff72503-127e-8032-ac21-d5f2749dedbf","url":"https://app.notion.com/3ff72503127e8032ac21d5f2749dedbf","상위과제 ID":"INIT-2026-02-02","영역":"교육","상위과제명":"교육혁신모델 수립 및 추진"},
  {"id":"3ff72503-127e-8034-bb19-c9af379a64cf","url":"https://app.notion.com/3ff72503127e8034bb19c9af379a64cf","상위과제 ID":"INIT-2026-02-03","영역":"교육","상위과제명":"온라인 플랫폼 활용 평생교육 기여"},
  {"id":"3ff72503-127e-8038-b524-ee5bcac85258","url":"https://app.notion.com/3ff72503127e8038b524ee5bcac85258","상위과제 ID":"INIT-2026-06-01","영역":"재정","상위과제명":"재정규모 확대(재정수익 다변화)"},
  {"id":"3ff72503-127e-803d-a39a-f04c0c22c93c","url":"https://app.notion.com/3ff72503127e803da39af04c0c22c93c","상위과제 ID":"INIT-2026-06-02","영역":"재정","상위과제명":"부서별 고유업무+Enterprise 기능 강화"},
  {"id":"3ff72503-127e-8056-b614-e35729d02300","url":"https://app.notion.com/3ff72503127e8056b614e35729d02300","상위과제 ID":"INIT-2026-05-03","영역":"행정","상위과제명":"대학-대학원 행정 통합"},
  {"id":"3ff72503-127e-805a-821e-cf083d09bc8b","url":"https://app.notion.com/3ff72503127e805a821ecf083d09bc8b","상위과제 ID":"INIT-2026-03-02","영역":"연구","상위과제명":"산학협력 고도화"},
  {"id":"3ff72503-127e-809d-9ec1-c0de2f071996","url":"https://app.notion.com/3ff72503127e809d9ec1c0de2f071996","상위과제 ID":"INIT-2026-04-01","영역":"인사","상위과제명":"교원 및 직원 인사제도 혁신"},
  {"id":"3ff72503-127e-80a3-862f-f2fd270ff737","url":"https://app.notion.com/3ff72503127e80a3862ff2fd270ff737","상위과제 ID":"INIT-2026-03-01","영역":"연구","상위과제명":"포괄적/융합적 연구로의 혁신"},
  {"id":"3ff72503-127e-80b3-8da9-f795d6f7c1da","url":"https://app.notion.com/3ff72503127e80b38da9f795d6f7c1da","상위과제 ID":"INIT-2026-02-01","영역":"교육","상위과제명":"학문분야, 대학 캠퍼스 간 경계 허물기"},
  {"id":"3ff72503-127e-80cc-b313-ca2ee6df034a","url":"https://app.notion.com/3ff72503127e80ccb313ca2ee6df034a","상위과제 ID":"INIT-2026-01-03","영역":"경희가치","상위과제명":"구성원 공유·공감·협력문화 강화"}
];

const parseFirstUrl = (val) => {
  if (!val) return null;
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
  } catch (e) {}
  return typeof val === 'string' && val.startsWith('http') ? val : null;
};

const normalizeId = (url) => {
  if (!url) return '';
  const match = url.match(/[0-9a-f]{32}/i);
  return match ? match[0].toLowerCase() : url;
};

const deptMap = new Map();
deptResults.forEach(d => {
  deptMap.set(normalizeId(d.url), d);
  deptMap.set(d.id, d);
});

const upperTaskMap = new Map();
upperTaskResults.forEach(u => {
  upperTaskMap.set(normalizeId(u.url), u);
  upperTaskMap.set(u.id, u);
});

const taskMap = new Map();
tasks.forEach(t => {
  taskMap.set(normalizeId(t.url), t);
  taskMap.set(t.id, t);
});

const dataset = monthlyReports.map(r => {
  const taskUrl = parseFirstUrl(r['실행과제'] || r['최신현황 연결과제']);
  const task = taskUrl ? taskMap.get(normalizeId(taskUrl)) : null;

  const deptUrl = parseFirstUrl(r['보고부서']) || (task ? parseFirstUrl(task['주관부서']) : null);
  const dept = deptUrl ? deptMap.get(normalizeId(deptUrl)) : null;

  const upperTaskUrl = task ? parseFirstUrl(task['상위과제']) : null;
  const upperTask = upperTaskUrl ? upperTaskMap.get(normalizeId(upperTaskUrl)) : null;

  const progress = typeof r['진행률 수치'] === 'number' ? r['진행률 수치'] : (r['진행률 수치'] !== null ? parseFloat(r['진행률 수치']) : 0);
  
  let statusTier = '미흡';
  if (progress >= 70) statusTier = '양호';
  else if (progress >= 50) statusTier = '주의';

  return {
    id: r.id,
    reportName: r['보고명'],
    reportKey: r['보고키'] || '',
    reportMonth: r['date:보고월:start'] || '',
    progress: isNaN(progress) ? 0 : progress,
    progressRaw: r['진행률 원문'] || (progress + '%'),
    progressType: r['진행률 유형'] || '단일값',
    statusTier,
    scheduleStatus: r['일정상태'] || '정상',
    phase: r['추진단계'] || '실행',
    summary: r['핵심요약'] || '',
    achievements: r['주요실적'] || '',
    futurePlans: r['향후계획'] || '',
    risks: r['문제/위험요인'] || '',
    supportRequests: r['의사결정/지원요청'] || '',
    reviewStatus: r['검토상태'] || '확정',
    reviewMemo: r['검토메모'] || '',
    confirmedAt: r['date:확정일시:start'] || '',
    taskId: task ? task['실행과제 ID'] : '',
    taskName: task ? task['실행과제명'] : (r['보고명'] || '').replace(/^[0-9\-]+ · /, ''),
    taskStatus: task ? task['운영상태'] : '추진',
    departmentId: dept ? dept['부서ID'] : '',
    departmentName: dept ? dept['부서명'] : '미지정 부서',
    parentOrg: dept ? dept['상위조직'] : '',
    upperTaskId: upperTask ? upperTask['상위과제 ID'] : '',
    upperTaskName: upperTask ? upperTask['상위과제명'] : '기타 상위과제',
    upperTaskDomain: upperTask ? upperTask['영역'] : '기타'
  };
});

// Calculate department stats
const depts = {};
dataset.forEach(d => {
  const key = d.departmentName;
  if (!depts[key]) {
    depts[key] = { name: key, count: 0, totalProgress: 0, tasks: [], parentOrg: d.parentOrg };
  }
  depts[key].count++;
  depts[key].totalProgress += d.progress;
  depts[key].tasks.push(d);
});

// Calculate upper task stats
const upperTasks = {};
dataset.forEach(d => {
  const key = d.upperTaskName;
  if (!upperTasks[key]) {
    upperTasks[key] = { name: key, count: 0, totalProgress: 0, tasks: [], domain: d.upperTaskDomain };
  }
  upperTasks[key].count++;
  upperTasks[key].totalProgress += d.progress;
  upperTasks[key].tasks.push(d);
});

const summary = {
  lastUpdated: new Date().toISOString(),
  totalTasks: dataset.length,
  avgProgress: Number((dataset.reduce((acc, cur) => acc + cur.progress, 0) / dataset.length).toFixed(1)),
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
    taskIds: d.tasks.map(t => t.id)
  })),
  upperTasks: Object.values(upperTasks).map(u => ({
    name: u.name,
    domain: u.domain,
    count: u.count,
    avgProgress: Number((u.totalProgress / u.count).toFixed(1)),
    taskIds: u.tasks.map(t => t.id)
  })),
  tasks: dataset
};

console.log('Processed dataset successfully!');
console.log('Total tasks:', summary.totalTasks);
console.log('Avg progress:', summary.avgProgress + '%');
console.log('Status distribution:', summary.statusDistribution);

fs.mkdirSync('./public/data', { recursive: true });
fs.mkdirSync('./src/data', { recursive: true });
fs.writeFileSync('./public/data/dashboard-data.json', JSON.stringify(summary, null, 2));
fs.writeFileSync('./src/data/dashboard-data.json', JSON.stringify(summary, null, 2));
console.log('Generated dashboard-data.json in public/data and src/data');
