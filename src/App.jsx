import React, { useState, useEffect, useMemo } from 'react';
import initialData from './data/dashboard-data.json';

const IconBarChart = () => (
  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const IconGrid = () => (
  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const IconClose = () => (
  <svg className="w-5 h-5 text-slate-gray hover:text-ink-black transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ProgressRing = ({ progress = 0, size = 52, strokeWidth = 5 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(Math.max(progress, 0), 100) / 100) * circumference;

  let strokeColor = '#17191c';
  if (progress >= 70) strokeColor = '#10b981';
  else if (progress >= 50) strokeColor = '#f59e0b';
  else strokeColor = '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="text-mist-gray"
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
      <span className="absolute font-sans text-xs font-semibold text-ink-black">
        {progress}%
      </span>
    </div>
  );
};

const StatusBadge = ({ tier }) => {
  if (tier === '양호') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/50">
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-500"></span>
        양호 (70%+)
      </span>
    );
  }
  if (tier === '주의') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/50">
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-amber-500"></span>
        주의 (50~70%)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200/50">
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
    <div className="min-h-screen flex flex-col bg-paper-white text-ink-black selection:bg-blush-peach selection:text-sienna-brown">
      
      {/* FLOATING HEADER NAVIGATION */}
      <header className="sticky top-0 z-30 bg-paper-white/90 backdrop-blur-md border-b border-mist-gray">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-sienna-brown"></span>
            <span className="headline-serif text-xl tracking-tight font-normal text-ink-black">
              04. 월간보고 DB
            </span>
            <span className="hidden sm:inline-block text-xs text-slate-gray border-l border-mist-gray pl-3">
              과제 실행현황 대시보드
            </span>
          </div>

          <nav className="flex items-center space-x-1 sm:space-x-2">
            <a href="#overview" className="px-3 py-1.5 rounded-pill text-sm text-slate-gray hover:text-ink-black hover:bg-mist-gray transition-colors">
              전체 개요
            </a>
            <a href="#departments" className="px-3 py-1.5 rounded-pill text-sm text-slate-gray hover:text-ink-black hover:bg-mist-gray transition-colors">
              부서별 현황
            </a>
            <a href="#upper-tasks" className="px-3 py-1.5 rounded-pill text-sm text-slate-gray hover:text-ink-black hover:bg-mist-gray transition-colors">
              상위과제별 현황
            </a>
            
            <span className="hidden md:inline-flex items-center px-3 py-1 rounded-pill bg-fog-white text-xs text-ash-gray border border-mist-gray ml-2">
              최신현황 연결과제 {data.totalTasks}건
            </span>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-12 space-y-20">
        
        {/* SECTION 1: OVERVIEW / HERO */}
        <section id="overview" className="space-y-8 scroll-mt-24">
          <div className="space-y-3">
            <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-wider text-ash-gray font-medium">
              <span>경희대학교 · 학무부총장(서울) 생성과제 관리</span>
              <span>·</span>
              <span>2026 Monthly Progress Report</span>
            </div>
            <h1 className="headline-serif text-4xl sm:text-5xl md:text-6xl text-ink-black tracking-tight leading-[1.15]">
              실행과제 진행현황 모니터링
            </h1>
            <p className="text-slate-gray text-base sm:text-lg max-w-2xl font-light">
              최신현황 연결과제에 값이 등록된 주요 실행과제를 대상으로 전체 평균 진행률과 부서별·상위과제별 달성률을 종합 분석합니다.
            </p>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            <div className="md:col-span-1 bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04] flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-ash-gray font-medium">전체 평균 진행률</span>
                <div className="mt-4 flex items-baseline space-x-2">
                  <span className="headline-serif text-5xl font-normal text-ink-black">
                    {data.avgProgress}%
                  </span>
                  <span className="text-xs text-slate-gray">
                    / 총 {data.totalTasks}과제
                  </span>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-mist-gray">
                <div className="w-full bg-mist-gray h-2.5 rounded-pill overflow-hidden">
                  <div 
                    className="bg-ink-black h-full rounded-pill transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min(data.avgProgress, 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-xs text-ash-gray mt-2">
                  <span>0%</span>
                  <span>목표 100%</span>
                </div>
              </div>
            </div>

            {/* 양호 Card */}
            <div 
              onClick={() => setStatusFilterModal('양호')}
              className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04] cursor-pointer hover:border-emerald-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-emerald-50 text-emerald-700">
                    양호 · 70% 이상
                  </span>
                  <div className="mt-4 flex items-baseline space-x-2">
                    <span className="headline-serif text-4xl text-ink-black group-hover:text-emerald-700 transition-colors">
                      {data.statusDistribution['양호']}
                    </span>
                    <span className="text-xs text-slate-gray">과제 ({Math.round(data.statusDistribution['양호'] / data.totalTasks * 100)}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                  ✓
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-mist-gray flex items-center justify-between text-xs text-slate-gray">
                <span>정상 순항 중인 과제</span>
                <span className="text-ink-black font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

            {/* 주의 Card (Accent Peach Highlight) */}
            <div 
              onClick={() => setStatusFilterModal('주의')}
              className="bg-blush-peach rounded-card p-6 shadow-subtle cursor-pointer hover:shadow-artifact transition-all group flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-white/70 text-sienna-brown">
                    주의 · 50% ~ 70%
                  </span>
                  <div className="mt-4 flex items-baseline space-x-2">
                    <span className="headline-serif text-4xl text-sienna-brown">
                      {data.statusDistribution['주의']}
                    </span>
                    <span className="text-xs text-sienna-brown/80">과제 ({Math.round(data.statusDistribution['주의'] / data.totalTasks * 100)}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center text-sienna-brown">
                  !
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-sienna-brown/15 flex items-center justify-between text-xs text-sienna-brown">
                <span>집중 점검 대상</span>
                <span className="font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

            {/* 미흡 Card */}
            <div 
              onClick={() => setStatusFilterModal('미흡')}
              className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04] cursor-pointer hover:border-rose-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill text-xs font-medium bg-rose-50 text-rose-700">
                    미흡 · 50% 미만
                  </span>
                  <div className="mt-4 flex items-baseline space-x-2">
                    <span className="headline-serif text-4xl text-ink-black group-hover:text-rose-700 transition-colors">
                      {data.statusDistribution['미흡']}
                    </span>
                    <span className="text-xs text-slate-gray">과제 ({Math.round(data.statusDistribution['미흡'] / data.totalTasks * 100)}%)</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
                  ⚠
                </div>
              </div>
              
              <div className="mt-6 pt-3 border-t border-mist-gray flex items-center justify-between text-xs text-slate-gray">
                <span>지원 요청 및 보완 필요</span>
                <span className="text-ink-black font-medium group-hover:translate-x-0.5 transition-transform">
                  과제 보기 →
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 2: DEPARTMENT BREAKDOWN */}
        <section id="departments" className="space-y-6 pt-8 border-t border-mist-gray scroll-mt-24">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-ash-gray font-medium">Department Analysis</div>
              <h2 className="headline-serif text-3xl sm:text-4xl text-ink-black tracking-tight">
                보고부서별 실행과제 현황
              </h2>
              <p className="text-slate-gray text-sm">
                조회하고자 하는 부서를 선택하거나, 가로 막대 차트와 비주얼 카드 모드를 전환하여 진행률을 확인하세요.
              </p>
            </div>

            {/* View Mode Switcher */}
            <div className="inline-flex items-center p-1 rounded-pill bg-mist-gray border border-black/[0.04] self-start md:self-auto">
              <button
                onClick={() => setDeptViewMode('chart')}
                className={`flex items-center px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all ${
                  deptViewMode === 'chart' 
                    ? 'bg-ink-black text-paper-white shadow-sm' 
                    : 'text-slate-gray hover:text-ink-black'
                }`}
              >
                <IconBarChart /> 차트 + 상세목록
              </button>
              <button
                onClick={() => setDeptViewMode('grid')}
                className={`flex items-center px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all ${
                  deptViewMode === 'grid' 
                    ? 'bg-ink-black text-paper-white shadow-sm' 
                    : 'text-slate-gray hover:text-ink-black'
                }`}
              >
                <IconGrid /> 비주얼 카드 그리드
              </button>
            </div>
          </div>

          {/* Department Selector Pill Menu */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedDept('전체')}
              className={`px-4 py-2 rounded-pill text-xs font-medium whitespace-nowrap transition-all ${
                selectedDept === '전체'
                  ? 'bg-ink-black text-paper-white'
                  : 'bg-mist-gray text-slate-gray hover:text-ink-black hover:bg-gray-200'
              }`}
            >
              전체 부서 ({data.totalTasks})
            </button>
            {data.departments.map(dept => (
              <button
                key={dept.name}
                onClick={() => setSelectedDept(dept.name)}
                className={`px-4 py-2 rounded-pill text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  selectedDept === dept.name
                    ? 'bg-ink-black text-paper-white'
                    : 'bg-mist-gray text-slate-gray hover:text-ink-black hover:bg-gray-200'
                }`}
              >
                <span>{dept.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedDept === dept.name ? 'bg-white/20 text-white' : 'bg-white text-slate-gray'
                }`}>
                  {dept.count}
                </span>
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="실행과제명 또는 과제 ID 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-fog-white border border-mist-gray rounded-card-sm px-4 py-2.5 text-xs text-ink-black placeholder-smoke-gray focus:outline-none focus:border-ink-black transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-ash-gray hover:text-ink-black"
              >
                ✕
              </button>
            )}
          </div>

          {/* View Mode: Bar Chart + Detail Cards */}
          {deptViewMode === 'chart' ? (
            <div className="space-y-6">
              <div className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-ash-gray font-medium">
                    진행률 비교 차트 ({selectedDept})
                  </span>
                  <span className="text-xs text-slate-gray">
                    총 {deptFilteredTasks.length}건
                  </span>
                </div>

                <div className="space-y-3.5">
                  {deptFilteredTasks.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setDetailModalTask(task)}
                      className="group cursor-pointer p-2 rounded-card-sm hover:bg-fog-white transition-colors"
                    >
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <div className="flex items-center space-x-2 truncate pr-4">
                          <span className="font-mono text-[11px] text-ash-gray flex-shrink-0">
                            {task.taskId || 'TASK'}
                          </span>
                          <span className="font-medium text-ink-black group-hover:text-sienna-brown transition-colors truncate">
                            {task.taskName}
                          </span>
                          <span className="text-[10px] text-ash-gray flex-shrink-0">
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

                      <div className="w-full bg-mist-gray h-2 rounded-pill overflow-hidden">
                        <div 
                          className={`h-full rounded-pill transition-all duration-700 ${
                            task.progress >= 70 ? 'bg-emerald-500' :
                            task.progress >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(task.progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}

                  {deptFilteredTasks.length === 0 && (
                    <div className="py-12 text-center text-sm text-ash-gray">
                      조건에 부합하는 과제가 없습니다.
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Cards List */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-wider text-ash-gray font-medium px-1">
                  과제 상세 리스트 (클릭 시 전체 보고서 확인)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {deptFilteredTasks.map(task => (
                    <div
                      key={task.id}
                      onClick={() => setDetailModalTask(task)}
                      className="bg-paper-white rounded-card-sm p-5 border border-mist-gray hover:border-black/20 hover:shadow-subtle cursor-pointer transition-all flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="text-ash-gray font-mono">{task.taskId || task.reportKey}</span>
                          <StatusBadge tier={task.statusTier} />
                        </div>
                        <h3 className="font-medium text-sm text-ink-black line-clamp-1">
                          {task.taskName}
                        </h3>
                        {task.summary && (
                          <p className="text-xs text-slate-gray mt-2 line-clamp-2 leading-relaxed">
                            {task.summary}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-mist-gray flex items-center justify-between text-xs">
                        <span className="text-ash-gray">추진단계: {task.phase}</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-slate-gray">진행률:</span>
                          <span className="font-semibold text-ink-black font-mono">{task.progress}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Visual Progress Cards Grid Mode */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {deptFilteredTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => setDetailModalTask(task)}
                  className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <ProgressRing progress={task.progress} size={56} strokeWidth={5} />
                      <StatusBadge tier={task.statusTier} />
                    </div>

                    <div className="mt-4">
                      <span className="text-[11px] font-mono text-ash-gray">
                        {task.taskId || task.reportKey}
                      </span>
                      <h3 className="font-medium text-base text-ink-black mt-1 line-clamp-2">
                        {task.taskName}
                      </h3>
                    </div>

                    {task.summary ? (
                      <p className="text-xs text-slate-gray mt-3 line-clamp-3 leading-relaxed">
                        {task.summary}
                      </p>
                    ) : (
                      <p className="text-xs text-ash-gray italic mt-3">
                        등록된 핵심요약이 없습니다.
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-mist-gray flex items-center justify-between text-[11px] text-ash-gray">
                    <span>{task.departmentName}</span>
                    <span className="font-medium text-ink-black">상세보기 →</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

        {/* SECTION 3: UPPER TASK BREAKDOWN */}
        <section id="upper-tasks" className="space-y-6 pt-8 border-t border-mist-gray scroll-mt-24">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-ash-gray font-medium">Strategic Initiative Analysis</div>
              <h2 className="headline-serif text-3xl sm:text-4xl text-ink-black tracking-tight">
                상위과제 기준 실행과제 현황
              </h2>
              <p className="text-slate-gray text-sm">
                상위 전략 과제별로 연계된 실행과제들의 평균 진행률과 과제별 상세 진행현황을 조망합니다.
              </p>
            </div>

            {/* View Mode Switcher */}
            <div className="inline-flex items-center p-1 rounded-pill bg-mist-gray border border-black/[0.04] self-start md:self-auto">
              <button
                onClick={() => setUpperTaskViewMode('chart')}
                className={`flex items-center px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all ${
                  upperTaskViewMode === 'chart' 
                    ? 'bg-ink-black text-paper-white shadow-sm' 
                    : 'text-slate-gray hover:text-ink-black'
                }`}
              >
                <IconBarChart /> 차트 + 상세목록
              </button>
              <button
                onClick={() => setUpperTaskViewMode('grid')}
                className={`flex items-center px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all ${
                  upperTaskViewMode === 'grid' 
                    ? 'bg-ink-black text-paper-white shadow-sm' 
                    : 'text-slate-gray hover:text-ink-black'
                }`}
              >
                <IconGrid /> 비주얼 카드 그리드
              </button>
            </div>
          </div>

          {/* Upper Task Selector Pill Menu */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedUpperTask('전체')}
              className={`px-4 py-2 rounded-pill text-xs font-medium whitespace-nowrap transition-all ${
                selectedUpperTask === '전체'
                  ? 'bg-ink-black text-paper-white'
                  : 'bg-mist-gray text-slate-gray hover:text-ink-black hover:bg-gray-200'
              }`}
            >
              전체 상위과제 ({data.upperTasks.length})
            </button>
            {data.upperTasks.map(u => (
              <button
                key={u.name}
                onClick={() => setSelectedUpperTask(u.name)}
                className={`px-4 py-2 rounded-pill text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  selectedUpperTask === u.name
                    ? 'bg-ink-black text-paper-white'
                    : 'bg-mist-gray text-slate-gray hover:text-ink-black hover:bg-gray-200'
                }`}
              >
                <span>{u.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedUpperTask === u.name ? 'bg-white/20 text-white' : 'bg-white text-slate-gray'
                }`}>
                  {u.count}건 · {u.avgProgress}%
                </span>
              </button>
            ))}
          </div>

          {/* Upper Task View Mode */}
          {upperTaskViewMode === 'chart' ? (
            <div className="space-y-6">
              <div className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-ash-gray font-medium">
                    진행률 비교 차트 ({selectedUpperTask})
                  </span>
                  <span className="text-xs text-slate-gray">
                    총 {upperTaskFilteredTasks.length}건
                  </span>
                </div>

                <div className="space-y-3.5">
                  {upperTaskFilteredTasks.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setDetailModalTask(task)}
                      className="group cursor-pointer p-2 rounded-card-sm hover:bg-fog-white transition-colors"
                    >
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <div className="flex items-center space-x-2 truncate pr-4">
                          <span className="font-mono text-[11px] text-ash-gray flex-shrink-0">
                            {task.taskId || 'TASK'}
                          </span>
                          <span className="font-medium text-ink-black group-hover:text-sienna-brown transition-colors truncate">
                            {task.taskName}
                          </span>
                          <span className="text-[10px] text-ash-gray flex-shrink-0">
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

                      <div className="w-full bg-mist-gray h-2 rounded-pill overflow-hidden">
                        <div 
                          className={`h-full rounded-pill transition-all duration-700 ${
                            task.progress >= 70 ? 'bg-emerald-500' :
                            task.progress >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(task.progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}

                  {upperTaskFilteredTasks.length === 0 && (
                    <div className="py-12 text-center text-sm text-ash-gray">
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
                    className="bg-paper-white rounded-card-sm p-5 border border-mist-gray hover:border-black/20 hover:shadow-subtle cursor-pointer transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-ash-gray font-mono">{task.upperTaskDomain} · {task.departmentName}</span>
                        <StatusBadge tier={task.statusTier} />
                      </div>
                      <h3 className="font-medium text-sm text-ink-black line-clamp-1">
                        {task.taskName}
                      </h3>
                      {task.summary && (
                        <p className="text-xs text-slate-gray mt-2 line-clamp-2 leading-relaxed">
                          {task.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-mist-gray flex items-center justify-between text-xs">
                      <span className="text-ash-gray font-mono">{task.taskId}</span>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-slate-gray">진행률:</span>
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
                  className="bg-paper-white rounded-card p-6 shadow-artifact border border-black/[0.04] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <ProgressRing progress={task.progress} size={56} strokeWidth={5} />
                      <StatusBadge tier={task.statusTier} />
                    </div>

                    <div className="mt-4">
                      <span className="text-[11px] font-mono text-ash-gray">
                        {task.upperTaskDomain} · {task.departmentName}
                      </span>
                      <h3 className="font-medium text-base text-ink-black mt-1 line-clamp-2">
                        {task.taskName}
                      </h3>
                    </div>

                    {task.summary && (
                      <p className="text-xs text-slate-gray mt-3 line-clamp-3 leading-relaxed">
                        {task.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-mist-gray flex items-center justify-between text-[11px] text-ash-gray">
                    <span>{task.upperTaskName}</span>
                    <span className="font-medium text-ink-black">상세보기 →</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

      </main>

      {/* STATUS FILTER MODAL */}
      {statusFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div 
            className="bg-paper-white w-full max-w-2xl rounded-card shadow-overlay max-h-[85vh] flex flex-col border border-mist-gray overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-mist-gray flex items-center justify-between bg-fog-white">
              <div className="flex items-center space-x-3">
                <StatusBadge tier={statusFilterModal} />
                <h3 className="headline-serif text-2xl text-ink-black">
                  {statusFilterModal} 과제 목록
                </h3>
                <span className="text-xs text-slate-gray">
                  ({statusFilteredTasks.length}건)
                </span>
              </div>
              <button 
                onClick={() => setStatusFilterModal(null)}
                className="p-1 rounded-full hover:bg-mist-gray"
              >
                <IconClose />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 divide-y divide-mist-gray">
              {statusFilteredTasks.map(task => (
                <div 
                  key={task.id}
                  onClick={() => setDetailModalTask(task)}
                  className="pt-3 first:pt-0 cursor-pointer hover:bg-fog-white p-2.5 rounded-card-sm transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-ash-gray">
                      {task.taskId || task.reportKey} · {task.departmentName}
                    </span>
                    <span className="text-xs font-mono font-semibold text-ink-black">
                      {task.progress}%
                    </span>
                  </div>
                  <h4 className="font-medium text-sm text-ink-black mt-1">
                    {task.taskName}
                  </h4>
                  {task.summary && (
                    <p className="text-xs text-slate-gray mt-1 line-clamp-2">
                      {task.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-mist-gray bg-fog-white flex justify-end">
              <button
                onClick={() => setStatusFilterModal(null)}
                className="px-5 py-2 rounded-pill bg-ink-black text-paper-white text-xs font-medium hover:bg-black transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL TASK DETAIL MODAL */}
      {detailModalTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div 
            className="bg-paper-white w-full max-w-3xl rounded-card shadow-overlay max-h-[90vh] flex flex-col border border-mist-gray overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-mist-gray flex items-start justify-between bg-fog-white">
              <div className="space-y-1 pr-6">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="font-mono text-ash-gray">{detailModalTask.taskId || detailModalTask.reportKey}</span>
                  <span>·</span>
                  <span className="text-slate-gray">{detailModalTask.departmentName}</span>
                  <span>·</span>
                  <StatusBadge tier={detailModalTask.statusTier} />
                </div>
                <h2 className="headline-serif text-2xl sm:text-3xl text-ink-black tracking-tight leading-snug">
                  {detailModalTask.taskName}
                </h2>
              </div>
              <button 
                onClick={() => setDetailModalTask(null)}
                className="p-1.5 rounded-full hover:bg-mist-gray flex-shrink-0"
              >
                <IconClose />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-mist-gray/60 p-3.5 rounded-card-sm">
                  <span className="text-[11px] text-ash-gray block">진행률</span>
                  <span className="headline-serif text-2xl text-ink-black mt-1 block">
                    {detailModalTask.progress}%
                  </span>
                </div>
                <div className="bg-mist-gray/60 p-3.5 rounded-card-sm">
                  <span className="text-[11px] text-ash-gray block">추진단계</span>
                  <span className="font-medium text-sm text-ink-black mt-2 block">
                    {detailModalTask.phase || '미분류'}
                  </span>
                </div>
                <div className="bg-mist-gray/60 p-3.5 rounded-card-sm">
                  <span className="text-[11px] text-ash-gray block">일정상태</span>
                  <span className="font-medium text-sm text-ink-black mt-2 block">
                    {detailModalTask.scheduleStatus || '정상'}
                  </span>
                </div>
                <div className="bg-mist-gray/60 p-3.5 rounded-card-sm">
                  <span className="text-[11px] text-ash-gray block">검토상태</span>
                  <span className="font-medium text-sm text-ink-black mt-2 block">
                    {detailModalTask.reviewStatus || '확정'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-card-sm bg-fog-white border border-mist-gray space-y-1.5 text-xs">
                <div className="flex">
                  <span className="w-20 text-ash-gray flex-shrink-0">상위과제:</span>
                  <span className="font-medium text-ink-black">{detailModalTask.upperTaskName} ({detailModalTask.upperTaskDomain})</span>
                </div>
                <div className="flex">
                  <span className="w-20 text-ash-gray flex-shrink-0">주관조직:</span>
                  <span className="text-slate-gray">{detailModalTask.parentOrg} · {detailModalTask.departmentName}</span>
                </div>
                {detailModalTask.confirmedAt && (
                  <div className="flex">
                    <span className="w-20 text-ash-gray flex-shrink-0">확정일시:</span>
                    <span className="text-slate-gray">{detailModalTask.confirmedAt}</span>
                  </div>
                )}
              </div>

              {detailModalTask.summary && (
                <div className="space-y-1.5">
                  <h4 className="text-xs uppercase tracking-wider text-ash-gray font-medium">핵심요약</h4>
                  <div className="p-4 rounded-card-sm bg-fog-white text-sm text-ink-black leading-relaxed">
                    {detailModalTask.summary}
                  </div>
                </div>
              )}

              {detailModalTask.achievements && (
                <div className="space-y-1.5">
                  <h4 className="text-xs uppercase tracking-wider text-ash-gray font-medium">주요실적</h4>
                  <div className="p-4 rounded-card-sm bg-fog-white text-sm text-ink-black leading-relaxed">
                    {detailModalTask.achievements}
                  </div>
                </div>
              )}

              {detailModalTask.futurePlans && (
                <div className="space-y-1.5">
                  <h4 className="text-xs uppercase tracking-wider text-ash-gray font-medium">향후계획</h4>
                  <div className="p-4 rounded-card-sm bg-fog-white text-sm text-slate-gray leading-relaxed">
                    {detailModalTask.futurePlans}
                  </div>
                </div>
              )}

              {(detailModalTask.risks || detailModalTask.supportRequests) && (
                <div className="p-4 rounded-card-sm bg-blush-peach/40 border border-sienna-brown/20 space-y-2">
                  <span className="text-xs font-semibold text-sienna-brown block">문제 / 위험요인 및 지원요청</span>
                  {detailModalTask.risks && (
                    <p className="text-xs text-sienna-brown leading-relaxed">
                      • 위험요인: {detailModalTask.risks}
                    </p>
                  )}
                  {detailModalTask.supportRequests && (
                    <p className="text-xs text-sienna-brown leading-relaxed">
                      • 지원요청: {detailModalTask.supportRequests}
                    </p>
                  )}
                </div>
              )}

              {detailModalTask.reviewMemo && (
                <div className="space-y-1.5">
                  <h4 className="text-xs uppercase tracking-wider text-ash-gray font-medium">검토메모</h4>
                  <p className="text-xs text-slate-gray italic p-3 bg-mist-gray/40 rounded-card-sm">
                    {detailModalTask.reviewMemo}
                  </p>
                </div>
              )}

            </div>

            <div className="p-4 border-t border-mist-gray bg-fog-white flex justify-between items-center">
              <span className="text-xs text-ash-gray">
                보고키: {detailModalTask.reportKey}
              </span>
              <button
                onClick={() => setDetailModalTask(null)}
                className="px-5 py-2 rounded-pill bg-ink-black text-paper-white text-xs font-medium hover:bg-black transition-colors"
              >
                확인 완료
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-mist-gray py-12 bg-fog-white">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-slate-gray">
          <div>
            <p className="font-medium text-ink-black">04. 월간보고 현황 모니터링 시스템</p>
            <p className="text-ash-gray mt-1">Notion MCP 연동 데이터 기반 · Steep 디자인 시스템 가이드라인 적용</p>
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
