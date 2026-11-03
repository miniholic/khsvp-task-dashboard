import React, { useState, useEffect, useMemo } from 'react';
import initialData from './data/dashboard-data.json';

const DEPT_ORDER = [
  '전체',
  '교무팀',
  '학사지원팀',
  '연구진흥팀',
  '산학협력단',
  '일반대학원',
  '입학처',
  '미래인재센터',
  '교수학습개발원'
];

const IconClose = () => (
  <svg className="w-5 h-5 text-stone hover:text-ink-black transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const IconRefresh = ({ spinning = false }) => (
  <svg className={`w-3.5 h-3.5 ${spinning ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const IconBarChart = () => (
  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const IconGrid = () => (
  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ProgressRing = ({ progress = 0, size = 52, strokeWidth = 4.5 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(Math.max(progress, 0), 100) / 100) * circumference;

  let strokeColor = '#0075de';
  if (progress >= 70) strokeColor = '#10b981';
  else if (progress >= 50) strokeColor = '#ffb110';
  else strokeColor = '#f64932';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="text-black/[0.06]"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          style={{ strokeDashoffset, strokeDasharray: circumference }}
          className="transition-all duration-700 ease-out"
          strokeWidth={strokeWidth}
          stroke={strokeColor}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <span className="absolute font-sans text-xs font-semibold text-black">
        {progress}%
      </span>
    </div>
  );
};

const StatusBadge = ({ tier }) => {
  if (tier === '양호') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-600/15">
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-500"></span>
        양호 (70%+)
      </span>
    );
  }
  if (tier === '주의') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-500/20">
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-amber-500"></span>
        주의 (50~70%)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-[11px] font-medium bg-rose-50 text-rose-800 border border-rose-500/20">
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-rose-500"></span>
      미흡 (&lt;50%)
    </span>
  );
};

export default function App() {
  const [data, setData] = useState(initialData);
  const [selectedDept, setSelectedDept] = useState('전체');
  const [deptViewMode, setDeptViewMode] = useState('chart');
  const [selectedUpperTask, setSelectedUpperTask] = useState('전체');
  const [upperTaskViewMode, setUpperTaskViewMode] = useState('chart');
  
  const [statusFilterModal, setStatusFilterModal] = useState(null);
  const [detailModalTask, setDetailModalTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sorted Departments based on exact requested order
  const sortedDepartments = useMemo(() => {
    const rawDepts = [...(data.departments || [])];
    const deptMap = new Map();
    rawDepts.forEach(d => deptMap.set(d.name, d));

    const ordered = [];
    DEPT_ORDER.slice(1).forEach(name => {
      if (deptMap.has(name)) {
        ordered.push(deptMap.get(name));
        deptMap.delete(name);
      }
    });
    deptMap.forEach(d => ordered.push(d));
    return ordered;
  }, [data.departments]);

  // Sorted Upper Tasks by Task Count Descending
  const sortedUpperTasks = useMemo(() => {
    const list = [...(data.upperTasks || [])];
    return list.sort((a, b) => b.count - a.count);
  }, [data.upperTasks]);

  // Filtered tasks for Department Section
  const deptFilteredTasks = useMemo(() => {
    let list = data.tasks || [];
    if (selectedDept !== '전체') {
      list = list.filter(t => t.departmentName === selectedDept);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.taskName.toLowerCase().includes(q) ||
        t.taskId.toLowerCase().includes(q) ||
        t.departmentName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [data.tasks, selectedDept, searchQuery]);

  // Filtered tasks for Upper Task Section
  const upperTaskFilteredTasks = useMemo(() => {
    let list = data.tasks || [];
    if (selectedUpperTask !== '전체') {
      list = list.filter(t => t.upperTaskName === selectedUpperTask);
    }
    return list;
  }, [data.tasks, selectedUpperTask]);

  // Tasks filtered by status tier (for Hero Modal)
  const statusFilteredTasks = useMemo(() => {
    if (!statusFilterModal) return [];
    return (data.tasks || []).filter(t => t.statusTier === statusFilterModal);
  }, [data.tasks, statusFilterModal]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-warmth text-ink-black selection:bg-sky-tint selection:text-notion-blue">
      
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-pure-white/95 backdrop-blur-sm border-b border-black/[0.08] shadow-nav">
        <div className="max-w-[1360px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-notion-blue"></span>
            <span className="text-base sm:text-lg font-semibold tracking-tight text-ink-black">
              학무부총장(서울) 생성과제 관리
            </span>
            <span className="hidden sm:inline-block text-xs text-stone border-l border-black/[0.08] pl-3">
              실행과제 대시보드
            </span>
          </div>

          <nav className="flex items-center space-x-1 sm:space-x-2">
            <a href="#overview" className="px-3 py-1.5 rounded-btn text-xs text-stone hover:text-ink-black hover:bg-black/[0.04] transition-colors">
              전체 개요
            </a>
            <a href="#departments" className="px-3 py-1.5 rounded-btn text-xs text-stone hover:text-ink-black hover:bg-black/[0.04] transition-colors">
              부서별 현황
            </a>
            <a href="#upper-tasks" className="px-3 py-1.5 rounded-btn text-xs text-stone hover:text-ink-black hover:bg-black/[0.04] transition-colors">
              상위과제별 현황
            </a>
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-pill bg-black/[0.04] text-xs text-stone border border-black/[0.06] ml-2">
              최신 과제 {data.totalTasks}건
            </span>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10 space-y-16">
        
        {/* SECTION 1: OVERVIEW / HERO */}
        <section id="overview" className="space-y-6 scroll-mt-20">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 text-xs font-medium text-stone tracking-wide">
              <span>경희대학교</span>
              <span>·</span>
              <span>학무부총장(서울) 생성과제 관리</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ink-black">
                실행과제 진행현황
              </h1>
              <span className="inline-block px-4 py-1 rounded-pill bg-blush-peach text-ink-black text-2xl sm:text-3xl font-semibold tracking-tight">
                모니터링
              </span>
            </div>

            <p className="text-slate text-sm font-normal truncate max-w-full">
              최신현황 연결과제에 값이 등록된 주요 실행과제를 대상으로 전체 평균 진행률과 부서별·상위과제별 달성률을 종합 분석합니다.
            </p>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Average Progress */}
            <div className="bg-pure-white rounded-card p-6 border border-black/[0.08] flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-stone font-medium">전체 평균 진행률</span>
                <div className="mt-3 flex items-baseline space-x-2">
                  <span className="text-5xl font-bold tracking-tight text-ink-black">
                    {data.avgProgress}%
                  </span>
                  <span className="text-xs text-stone font-medium">
                    / 총 {data.totalTasks}과제
                  </span>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-black/[0.06]">
                <div className="w-full bg-black/[0.05] h-2 rounded-pill overflow-hidden">
                  <div 
                    className="bg-notion-blue h-full rounded-pill transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min(data.avgProgress, 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-xs text-stone mt-2">
                  <span>0%</span>
                  <span>목표 100%</span>
                </div>
              </div>
            </div>

            {/* 양호 Card */}
            <div 
              onClick={() => setStatusFilterModal('양호')}
              className="bg-pure-white rounded-card p-6 border border-black/[0.08] cursor-pointer hover:border-emerald-400 transition-all group flex flex-col justify-between hover:bg-emerald-50/20"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    양호 · 70% 이상
                  </span>
                  <div className="mt-3 flex items-baseline space-x-2">
                    <span className="text-4xl font-bold text-ink-black group-hover:text-emerald-700 transition-colors">
                      {data.statusDistribution['양호']}
                    </span>
                    <span className="text-xs text-stone">과제 ({data.totalTasks ? Math.round(data.statusDistribution['양호'] / data.totalTasks * 100) : 0}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-xs">
                  ✓
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs text-stone">
                <span>정상 순항 중인 과제</span>
                <span className="text-notion-blue font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

            {/* 주의 Card */}
            <div 
              onClick={() => setStatusFilterModal('주의')}
              className="bg-pure-white rounded-card p-6 border border-black/[0.08] cursor-pointer hover:border-amber-400 transition-all group flex flex-col justify-between hover:bg-amber-50/20"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                    주의 · 50% ~ 70%
                  </span>
                  <div className="mt-3 flex items-baseline space-x-2">
                    <span className="text-4xl font-bold text-ink-black group-hover:text-amber-700 transition-colors">
                      {data.statusDistribution['주의']}
                    </span>
                    <span className="text-xs text-stone">과제 ({data.totalTasks ? Math.round(data.statusDistribution['주의'] / data.totalTasks * 100) : 0}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-700 font-bold text-xs">
                  !
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs text-stone">
                <span>집중 점검 대상</span>
                <span className="text-amber-700 font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

            {/* 미흡 Card */}
            <div 
              onClick={() => setStatusFilterModal('미흡')}
              className="bg-pure-white rounded-card p-6 border border-black/[0.08] cursor-pointer hover:border-rose-400 transition-all group flex flex-col justify-between hover:bg-rose-50/20"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                    미흡 · 50% 미만
                  </span>
                  <div className="mt-3 flex items-baseline space-x-2">
                    <span className="text-4xl font-bold text-ink-black group-hover:text-rose-700 transition-colors">
                      {data.statusDistribution['미흡']}
                    </span>
                    <span className="text-xs text-stone">과제 ({data.totalTasks ? Math.round(data.statusDistribution['미흡'] / data.totalTasks * 100) : 0}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 font-bold text-xs">
                  ⚠
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs text-stone">
                <span>지원 요청 및 보완 필요</span>
                <span className="text-rose-600 font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 2: DEPARTMENT BREAKDOWN */}
        <section id="departments" className="space-y-6 pt-8 border-t border-black/[0.08] scroll-mt-20">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wider text-stone font-semibold">Department Breakdown</div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-black">
                보고부서별 실행과제 현황
              </h2>
              <p className="text-slate text-sm">
                조회하고자 하는 부서를 선택하거나, 가로 막대 차트와 비주얼 카드 모드를 전환하여 진행률을 확인하세요.
              </p>
            </div>

            <div className="inline-flex items-center p-1 rounded-btn bg-black/[0.04] border border-black/[0.06] self-start md:self-auto">
              <button
                onClick={() => setDeptViewMode('chart')}
                className={`flex items-center px-3 py-1.5 rounded-btn text-xs font-medium transition-all ${
                  deptViewMode === 'chart' 
                    ? 'bg-pure-white text-ink-black shadow-sm font-semibold' 
                    : 'text-stone hover:text-ink-black'
                }`}
              >
                <IconBarChart /> 차트 + 상세목록
              </button>
              <button
                onClick={() => setDeptViewMode('grid')}
                className={`flex items-center px-3 py-1.5 rounded-btn text-xs font-medium transition-all ${
                  deptViewMode === 'grid' 
                    ? 'bg-pure-white text-ink-black shadow-sm font-semibold' 
                    : 'text-stone hover:text-ink-black'
                }`}
              >
                <IconGrid /> 비주얼 카드 그리드
              </button>
            </div>
          </div>

          {/* Department Selector Pill Menu (Order: 전체, 교무팀, 학사지원팀, 연구진흥팀, 산학협력단, 일반대학원, 입학처, 미래인재센터, 교수학습개발원) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedDept('전체')}
              className={`px-3.5 py-1.5 rounded-pill text-xs font-medium whitespace-nowrap transition-all border ${
                selectedDept === '전체'
                  ? 'bg-ink-black text-pure-white border-transparent'
                  : 'bg-pure-white text-stone border-black/[0.08] hover:text-ink-black hover:border-black/20'
              }`}
            >
              전체부서 ({data.totalTasks})
            </button>
            {sortedDepartments.map(dept => (
              <button
                key={dept.name}
                onClick={() => setSelectedDept(dept.name)}
                className={`px-3.5 py-1.5 rounded-pill text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 border ${
                  selectedDept === dept.name
                    ? 'bg-ink-black text-pure-white border-transparent'
                    : 'bg-pure-white text-stone border-black/[0.08] hover:text-ink-black hover:border-black/20'
                }`}
              >
                <span>{dept.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedDept === dept.name ? 'bg-white/20 text-white' : 'bg-black/[0.05] text-stone'
                }`}>
                  {dept.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="실행과제명 또는 과제 ID 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-pure-white border border-black/[0.08] rounded-btn px-4 py-2 text-xs text-ink-black placeholder-stone/60 focus:outline-none focus:border-notion-blue focus:ring-1 focus:ring-notion-blue transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-stone hover:text-ink-black"
              >
                ✕
              </button>
            )}
          </div>

          {deptViewMode === 'chart' ? (
            <div className="space-y-6">
              <div className="bg-pure-white rounded-card p-6 border border-black/[0.08]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.06]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone">
                    진행률 비교 차트 · {selectedDept}
                  </span>
                  <span className="text-xs text-stone font-medium">
                    총 {deptFilteredTasks.length}건
                  </span>
                </div>

                <div className="space-y-3.5">
                  {deptFilteredTasks.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setDetailModalTask(task)}
                      className="group cursor-pointer p-2.5 rounded-btn hover:bg-black/[0.02] transition-colors border border-transparent hover:border-black/[0.06]"
                    >
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <div className="flex items-center space-x-2 truncate pr-4">
                          <span className="font-mono text-[11px] text-stone flex-shrink-0 bg-black/[0.04] px-1.5 py-0.5 rounded">
                            {task.taskId || 'TASK'}
                          </span>
                          <span className="font-medium text-ink-black group-hover:text-notion-blue transition-colors truncate">
                            {task.taskName}
                          </span>
                          <span className="text-[11px] text-stone flex-shrink-0">
                            ({task.departmentName})
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <StatusBadge tier={task.statusTier} />
                          <span className="font-mono font-semibold text-ink-black text-xs w-10 text-right">
                            {task.progress}%
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-black/[0.05] h-2 rounded-pill overflow-hidden">
                        <div 
                          className={`h-full rounded-pill transition-all duration-700 ${
                            task.progress >= 70 ? 'bg-emerald-500' :
                            task.progress >= 50 ? 'bg-marigold' : 'bg-coral'
                          }`}
                          style={{ width: `${Math.min(task.progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}

                  {deptFilteredTasks.length === 0 && (
                    <div className="py-12 text-center text-sm text-stone">
                      조건에 부합하는 과제가 없습니다.
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Cards List */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-wider text-stone font-semibold px-1">
                  과제 상세 리스트 (클릭 시 전체 보고서 확인)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {deptFilteredTasks.map(task => (
                    <div
                      key={task.id}
                      onClick={() => setDetailModalTask(task)}
                      className="bg-pure-white rounded-card p-5 border border-black/[0.08] hover:border-notion-blue/50 cursor-pointer transition-all flex flex-col justify-between space-y-3 hover:bg-black/[0.01]"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="text-stone font-mono text-[11px] bg-black/[0.04] px-1.5 py-0.5 rounded">{task.taskId || task.reportKey}</span>
                          <StatusBadge tier={task.statusTier} />
                        </div>
                        <h3 className="font-semibold text-sm text-ink-black line-clamp-1">
                          {task.taskName}
                        </h3>
                        {task.summary && (
                          <p className="text-xs text-graphite mt-2 line-clamp-2 leading-relaxed">
                            {task.summary}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs">
                        <span className="text-stone text-[11px]">추진단계: {task.phase}</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-stone">진행률:</span>
                          <span className="font-semibold text-ink-black font-mono">{task.progress}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {deptFilteredTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => setDetailModalTask(task)}
                  className="bg-pure-white rounded-card p-6 border border-black/[0.08] hover:border-notion-blue/50 transition-all cursor-pointer flex flex-col justify-between space-y-4 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <ProgressRing progress={task.progress} size={54} strokeWidth={4.5} />
                      <StatusBadge tier={task.statusTier} />
                    </div>

                    <div className="mt-4">
                      <span className="text-[11px] font-mono text-stone bg-black/[0.04] px-1.5 py-0.5 rounded">
                        {task.taskId || task.reportKey}
                      </span>
                      <h3 className="font-semibold text-base text-ink-black mt-1.5 line-clamp-2">
                        {task.taskName}
                      </h3>
                    </div>

                    {task.summary ? (
                      <p className="text-xs text-graphite mt-3 line-clamp-3 leading-relaxed">
                        {task.summary}
                      </p>
                    ) : (
                      <p className="text-xs text-stone italic mt-3">
                        등록된 핵심요약이 없습니다.
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11px] text-stone">
                    <span>{task.departmentName}</span>
                    <span className="font-medium text-notion-blue">상세보기 →</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

        {/* SECTION 3: UPPER TASK BREAKDOWN */}
        <section id="upper-tasks" className="space-y-6 pt-8 border-t border-black/[0.08] scroll-mt-20">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wider text-stone font-semibold">Strategic Initiatives</div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-black">
                상위과제 기준 실행과제 현황
              </h2>
              <p className="text-slate text-sm">
                상위 전략 과제별로 연계된 실행과제들의 평균 진행률과 과제별 상세 진행현황을 조망합니다. (과제 수 많은 순 정렬)
              </p>
            </div>

            <div className="inline-flex items-center p-1 rounded-btn bg-black/[0.04] border border-black/[0.06] self-start md:self-auto">
              <button
                onClick={() => setUpperTaskViewMode('chart')}
                className={`flex items-center px-3 py-1.5 rounded-btn text-xs font-medium transition-all ${
                  upperTaskViewMode === 'chart' 
                    ? 'bg-pure-white text-ink-black shadow-sm font-semibold' 
                    : 'text-stone hover:text-ink-black'
                }`}
              >
                <IconBarChart /> 차트 + 상세목록
              </button>
              <button
                onClick={() => setUpperTaskViewMode('grid')}
                className={`flex items-center px-3 py-1.5 rounded-btn text-xs font-medium transition-all ${
                  upperTaskViewMode === 'grid' 
                    ? 'bg-pure-white text-ink-black shadow-sm font-semibold' 
                    : 'text-stone hover:text-ink-black'
                }`}
              >
                <IconGrid /> 비주얼 카드 그리드
              </button>
            </div>
          </div>

          {/* Upper Task Pills (Sorted by Task Count Descending) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedUpperTask('전체')}
              className={`px-3.5 py-1.5 rounded-pill text-xs font-medium whitespace-nowrap transition-all border ${
                selectedUpperTask === '전체'
                  ? 'bg-ink-black text-pure-white border-transparent'
                  : 'bg-pure-white text-stone border-black/[0.08] hover:text-ink-black hover:border-black/20'
              }`}
            >
              전체 상위과제 ({sortedUpperTasks.length})
            </button>
            {sortedUpperTasks.map(u => (
              <button
                key={u.name}
                onClick={() => setSelectedUpperTask(u.name)}
                className={`px-3.5 py-1.5 rounded-pill text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 border ${
                  selectedUpperTask === u.name
                    ? 'bg-ink-black text-pure-white border-transparent'
                    : 'bg-pure-white text-stone border-black/[0.08] hover:text-ink-black hover:border-black/20'
                }`}
              >
                <span>{u.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                  selectedUpperTask === u.name ? 'bg-white/20 text-white' : 'bg-black/[0.05] text-stone'
                }`}>
                  {u.count}건 · {u.avgProgress}%
                </span>
              </button>
            ))}
          </div>

          {upperTaskViewMode === 'chart' ? (
            <div className="space-y-6">
              <div className="bg-pure-white rounded-card p-6 border border-black/[0.08]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.06]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone">
                    진행률 비교 차트 · {selectedUpperTask}
                  </span>
                  <span className="text-xs text-stone font-medium">
                    총 {upperTaskFilteredTasks.length}건
                  </span>
                </div>

                <div className="space-y-3.5">
                  {upperTaskFilteredTasks.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setDetailModalTask(task)}
                      className="group cursor-pointer p-2.5 rounded-btn hover:bg-black/[0.02] transition-colors border border-transparent hover:border-black/[0.06]"
                    >
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <div className="flex items-center space-x-2 truncate pr-4">
                          <span className="font-mono text-[11px] text-stone flex-shrink-0 bg-black/[0.04] px-1.5 py-0.5 rounded">
                            {task.taskId || 'TASK'}
                          </span>
                          <span className="font-medium text-ink-black group-hover:text-notion-blue transition-colors truncate">
                            {task.taskName}
                          </span>
                          <span className="text-[11px] text-stone flex-shrink-0">
                            [{task.departmentName}]
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <StatusBadge tier={task.statusTier} />
                          <span className="font-mono font-semibold text-ink-black text-xs w-10 text-right">
                            {task.progress}%
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-black/[0.05] h-2 rounded-pill overflow-hidden">
                        <div 
                          className={`h-full rounded-pill transition-all duration-700 ${
                            task.progress >= 70 ? 'bg-emerald-500' :
                            task.progress >= 50 ? 'bg-marigold' : 'bg-coral'
                          }`}
                          style={{ width: `${Math.min(task.progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}

                  {upperTaskFilteredTasks.length === 0 && (
                    <div className="py-12 text-center text-sm text-stone">
                      해당 상위과제에 연결된 과제가 없습니다.
                    </div>
                  )}
                </div>
              </div>

              {/* Grid Cards for Upper Task */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {upperTaskFilteredTasks.map(task => (
                  <div
                    key={task.id}
                    onClick={() => setDetailModalTask(task)}
                    className="bg-pure-white rounded-card p-5 border border-black/[0.08] hover:border-notion-blue/50 cursor-pointer transition-all flex flex-col justify-between space-y-3 hover:bg-black/[0.01]"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-stone font-mono text-[11px] bg-black/[0.04] px-1.5 py-0.5 rounded">{task.upperTaskDomain} · {task.departmentName}</span>
                        <StatusBadge tier={task.statusTier} />
                      </div>
                      <h3 className="font-semibold text-sm text-ink-black line-clamp-1">
                        {task.taskName}
                      </h3>
                      {task.summary && (
                        <p className="text-xs text-graphite mt-2 line-clamp-2 leading-relaxed">
                          {task.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs">
                      <span className="text-stone text-[11px] font-mono">{task.taskId}</span>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-stone">진행률:</span>
                        <span className="font-semibold text-ink-black font-mono">{task.progress}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upperTaskFilteredTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => setDetailModalTask(task)}
                  className="bg-pure-white rounded-card p-6 border border-black/[0.08] hover:border-notion-blue/50 transition-all cursor-pointer flex flex-col justify-between space-y-4 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <ProgressRing progress={task.progress} size={54} strokeWidth={4.5} />
                      <StatusBadge tier={task.statusTier} />
                    </div>

                    <div className="mt-4">
                      <span className="text-[11px] font-mono text-stone bg-black/[0.04] px-1.5 py-0.5 rounded">
                        {task.upperTaskDomain} · {task.departmentName}
                      </span>
                      <h3 className="font-semibold text-base text-ink-black mt-1.5 line-clamp-2">
                        {task.taskName}
                      </h3>
                    </div>

                    {task.summary && (
                      <p className="text-xs text-graphite mt-3 line-clamp-3 leading-relaxed">
                        {task.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11px] text-stone">
                    <span>{task.upperTaskName}</span>
                    <span className="font-medium text-notion-blue">상세보기 →</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-black/[0.08] py-10 bg-pure-white">
        <div className="max-w-[1360px] mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-stone">
          <div>
            <p className="font-semibold text-ink-black text-sm">학무부총장(서울) 생성과제 모니터링 시스템</p>
            <p className="text-stone mt-1">경희대학교 생성과제 관리 데이터 기반 · Notion Design System 적용</p>
          </div>
          <div className="flex items-center space-x-4">
            <span>데이터 최종 갱신: {new Date(data.lastUpdated).toLocaleDateString('ko-KR')}</span>
            <span>·</span>
            <span>총 과제: {data.totalTasks}건</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
