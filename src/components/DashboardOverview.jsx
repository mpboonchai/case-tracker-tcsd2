import React, { useState, useMemo } from 'react';
import { 
  FolderKanban, 
  Activity, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  Inbox, 
  SearchCheck,
  Building2,
  UserCheck,
  X,
  Filter,
  Calendar,
  FileText,
  User,
  ExternalLink
} from 'lucide-react';
import { getDeadlineStatus, formatThaiDate } from '../services/storage';

const isCompletedCase = (c) =>
  c.status === 'completed' || (c.check1_requested && c.check2_received && c.check3_verified);

const isMyRelatedCase = (c, currentUser) => {
  if (!currentUser) return false;
  if (c.assignedTo === currentUser.id) return true;
  if (Array.isArray(c.coAssignees) && c.coAssignees.includes(currentUser.id)) return true;
  if (currentUser.name && (c.assignedToName || '').includes(currentUser.name)) return true;
  return false;
};

export default function DashboardOverview({
  cases,
  users,
  currentUser,
  onSelectOfficerFilter,
  onSelectStatusFilter,
  onOpenDetails
}) {
  const [selectedCategory, setSelectedCategory] = useState(null); // 'all' | 'in_progress' | 'waiting_agency' | 'overdue' | 'completed'
  const [modalTab, setModalTab] = useState('all'); // 'all' | 'mine'

  const categoryLists = useMemo(() => {
    const allList = cases;
    const completedList = cases.filter(isCompletedCase);
    const inProgressList = cases.filter(
      c => c.status === 'in_progress' && !(c.check1_requested && c.check2_received && c.check3_verified)
    );
    const waitingAgencyList = cases.filter(
      c => (c.status === 'waiting_agency' || (c.check1_requested && !c.check2_received)) && c.status !== 'completed'
    );
    const overdueList = cases.filter(c => {
      if (isCompletedCase(c)) return false;
      return getDeadlineStatus(c.deadline).type === 'overdue';
    });

    return {
      all: allList,
      in_progress: inProgressList,
      waiting_agency: waitingAgencyList,
      overdue: overdueList,
      completed: completedList
    };
  }, [cases]);

  const totalCases = categoryLists.all.length;
  const completedCases = categoryLists.completed.length;
  const inProgressCases = categoryLists.in_progress.length;
  const waitingAgencyCases = categoryLists.waiting_agency.length;
  const overdueCases = categoryLists.overdue.length;

  const myCounts = useMemo(() => ({
    all: categoryLists.all.filter(c => isMyRelatedCase(c, currentUser)).length,
    in_progress: categoryLists.in_progress.filter(c => isMyRelatedCase(c, currentUser)).length,
    waiting_agency: categoryLists.waiting_agency.filter(c => isMyRelatedCase(c, currentUser)).length,
    overdue: categoryLists.overdue.filter(c => isMyRelatedCase(c, currentUser)).length,
    completed: categoryLists.completed.filter(c => isMyRelatedCase(c, currentUser)).length
  }), [categoryLists, currentUser]);

  const openCategoryModal = (catKey) => {
    setSelectedCategory(catKey);
    setModalTab('all');
  };

  // 3-Step Verification Metrics
  const step1Count = cases.filter(c => c.check1_requested).length;
  const step2Count = cases.filter(c => c.check2_received).length;
  const step3Count = cases.filter(c => c.check3_verified).length;

  const step1Pct = totalCases > 0 ? Math.round((step1Count / totalCases) * 100) : 0;
  const step2Pct = totalCases > 0 ? Math.round((step2Count / totalCases) * 100) : 0;
  const step3Pct = totalCases > 0 ? Math.round((step3Count / totalCases) * 100) : 0;

  // Workload by Officer
  const workloadByOfficer = users
    .filter(u => u.role === 'investigator' || u.role === 'leader')
    .map(user => {
      const userCases = cases.filter(c => isMyRelatedCase(c, user));
      const userCompleted = userCases.filter(isCompletedCase).length;
      const userOverdue = userCases.filter(c => {
        if (isCompletedCase(c)) return false;
        return getDeadlineStatus(c.deadline).type === 'overdue';
      }).length;

      return {
        ...user,
        total: userCases.length,
        completed: userCompleted,
        pending: userCases.length - userCompleted,
        overdue: userOverdue,
        rate: userCases.length > 0 ? Math.round((userCompleted / userCases.length) * 100) : 0
      };
    });

  // Top Target Agencies pending
  const agencyCountMap = {};
  cases.forEach(c => {
    if (c.targetAgency && (!c.check2_received || !c.check3_verified)) {
      const agencies = c.targetAgency.split(',').map(a => a.trim());
      agencies.forEach(agency => {
        if (agency) {
          agencyCountMap[agency] = (agencyCountMap[agency] || 0) + 1;
        }
      });
    }
  });

  const sortedAgencies = Object.entries(agencyCountMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const CATEGORY_META = {
    all: { title: 'คดีทั้งหมด (Total Cases)', accent: 'text-blue-300', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
    in_progress: { title: 'กำลังสืบสวน (In Progress)', accent: 'text-cyan-300', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
    waiting_agency: { title: 'รอผลหน่วยงาน (Waiting for Agency)', accent: 'text-amber-300', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    overdue: { title: 'เกินกำหนด (Overdue Cases)', accent: 'text-red-300', badge: 'bg-red-500/20 text-red-300 border-red-500/40' },
    completed: { title: 'เสร็จสิ้นสมบูรณ์ (Completed)', accent: 'text-emerald-300', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      
      {/* 5 Key Metric Cards (Clickable Drill-Down) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        
        {/* Total Cases */}
        <button
          type="button"
          onClick={() => openCategoryModal('all')}
          className="cyber-card p-3.5 rounded-xl relative overflow-hidden group text-left cursor-pointer hover:border-blue-400/60 hover:-translate-y-0.5 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider">คดีทั้งหมด</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FolderKanban className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <div className="text-2xl font-bold text-white font-mono">{totalCases}</div>
            {currentUser && (
              <span className="text-[10px] font-semibold text-blue-300 bg-blue-500/15 px-1.5 py-0.5 rounded border border-blue-500/30">
                ของฉัน {myCounts.all}
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
            <span>สำนวนคดีในทีม</span>
            <span className="text-blue-400/80 opacity-80 group-hover:opacity-100">คลิกดูรายการ →</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-cyan-400 opacity-60"></div>
        </button>

        {/* In Progress */}
        <button
          type="button"
          onClick={() => openCategoryModal('in_progress')}
          className="cyber-card p-3.5 rounded-xl relative overflow-hidden group text-left cursor-pointer hover:border-cyan-400/60 hover:-translate-y-0.5 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider">กำลังสืบสวน</span>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <div className="text-2xl font-bold text-cyan-400 font-mono">{inProgressCases}</div>
            {currentUser && (
              <span className="text-[10px] font-semibold text-cyan-300 bg-cyan-500/15 px-1.5 py-0.5 rounded border border-cyan-500/30">
                ของฉัน {myCounts.in_progress}
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
            <span>รวบรวมพยานหลักฐาน</span>
            <span className="text-cyan-400/80 opacity-80 group-hover:opacity-100">คลิกดูรายการ →</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500 opacity-70"></div>
        </button>

        {/* Waiting for Agency */}
        <button
          type="button"
          onClick={() => openCategoryModal('waiting_agency')}
          className="cyber-card p-3.5 rounded-xl relative overflow-hidden group text-left cursor-pointer hover:border-amber-400/60 hover:-translate-y-0.5 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider">รอผลหน่วยงาน</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Building2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <div className="text-2xl font-bold text-amber-400 font-mono">{waitingAgencyCases}</div>
            {currentUser && (
              <span className="text-[10px] font-semibold text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30">
                ของฉัน {myCounts.waiting_agency}
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
            <span className="truncate pr-1">ธนาคาร / ค่ายมือถือ</span>
            <span className="text-amber-400/80 opacity-80 group-hover:opacity-100 shrink-0">คลิกดูรายการ →</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-400 opacity-80"></div>
        </button>

        {/* Overdue Alert */}
        <button
          type="button"
          onClick={() => openCategoryModal('overdue')}
          className={`cyber-card p-3.5 rounded-xl relative overflow-hidden group text-left cursor-pointer hover:border-red-400/80 hover:-translate-y-0.5 transition ${
            overdueCases > 0 ? 'border-red-500/40 bg-red-950/20 pulse-critical' : ''
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-red-400">เกินกำหนด</span>
            <div className="p-1.5 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <div className="text-2xl font-bold text-red-400 font-mono">{overdueCases}</div>
            {currentUser && (
              <span className="text-[10px] font-semibold text-red-200 bg-red-500/20 px-1.5 py-0.5 rounded border border-red-500/40">
                ของฉัน {myCounts.overdue}
              </span>
            )}
          </div>
          <div className="text-[10px] text-red-300/80 mt-0.5 flex items-center justify-between">
            <span>{overdueCases > 0 ? 'เร่งรัดติดตามทันที' : 'ไม่มีเกินกำหนด'}</span>
            <span className="text-red-300 opacity-80 group-hover:opacity-100">คลิกดูรายการ →</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500"></div>
        </button>

        {/* Completed */}
        <button
          type="button"
          onClick={() => openCategoryModal('completed')}
          className="cyber-card p-3.5 rounded-xl relative overflow-hidden group col-span-2 sm:col-span-1 text-left cursor-pointer hover:border-emerald-400/60 hover:-translate-y-0.5 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">เสร็จสิ้นสมบูรณ์</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <div className="text-2xl font-bold text-emerald-400 font-mono">{completedCases}</div>
            {currentUser && (
              <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-500/30">
                ของฉัน {myCounts.completed}
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
            <span>ตรวจหลักฐานครบ 100%</span>
            <span className="text-emerald-400/80 opacity-80 group-hover:opacity-100">คลิกดูรายการ →</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 opacity-80"></div>
        </button>

      </div>

      {/* 3-Step Verification Pipeline Funnel */}
      <div className="cyber-card p-4 rounded-xl border border-blue-900/60 bg-gradient-to-b from-[#0C162E] to-[#080E1E]">
        <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[#1E2E54]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
            <h3 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
              <span>กระบวนการติดตามข้อมูลคดี 3 ขั้นตอน (3-Step Investigation Tracking)</span>
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/40">
            เกณฑ์มาตรฐาน บก.ปอท.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Step 1 */}
          <div className="bg-[#091124] p-3 rounded-lg border border-blue-800/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-700/50">
                <Send className="w-3 h-3" />
                1. ขอข้อมูลแล้ว
              </span>
              <span className="font-mono text-xs font-bold text-blue-300">
                {step1Count}/{totalCases} ({step1Pct}%)
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              ออกหนังสือราชการไปยังหน่วยงานภายนอก
            </p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${step1Pct}%` }}
              ></div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-[#091124] p-3 rounded-lg border border-amber-800/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-700/50">
                <Inbox className="w-3 h-3" />
                2. ได้รับแล้ว
              </span>
              <span className="font-mono text-xs font-bold text-amber-300">
                {step2Count}/{totalCases} ({step2Pct}%)
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              ได้รับเอกสาร รายการเดินบัญชี หรือ Log จากหน่วยงาน
            </p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-amber-300 h-full rounded-full transition-all duration-500"
                style={{ width: `${step2Pct}%` }}
              ></div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-[#091124] p-3 rounded-lg border border-emerald-800/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/50">
                <SearchCheck className="w-3 h-3" />
                3. ตรวจสอบข้อมูลแล้ว
              </span>
              <span className="font-mono text-xs font-bold text-emerald-300">
                {step3Count}/{totalCases} ({step3Pct}%)
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              วิเคราะห์หลักฐานและนำเข้าสำนวนเรียบร้อย
            </p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-teal-300 h-full rounded-full transition-all duration-500"
                style={{ width: `${step3Pct}%` }}
              ></div>
            </div>
          </div>

        </div>
      </div>

      {/* Two columns: Workload allocation + Waiting Agencies */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        
        {/* Officer Workload */}
        <div className="lg:col-span-2 cyber-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1E2E54]">
            <h4 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>ภาระงานของทีมสืบสวน (Investigator Workload)</span>
            </h4>
            <span className="text-[10px] text-slate-400">คลิกชื่อเพื่อกรองรายคน</span>
          </div>

          <div className="space-y-2.5">
            {workloadByOfficer.map((officer) => (
              <div 
                key={officer.id}
                onClick={() => onSelectOfficerFilter && onSelectOfficerFilter(officer.id)}
                className="p-2.5 rounded-lg bg-[#091124] hover:bg-[#101F3D] border border-blue-900/40 hover:border-amber-400/40 cursor-pointer transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{officer.avatar || '👮‍♂️'}</span>
                    <div>
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
                        <span>{officer.name}</span>
                        <span className="text-[9px] text-slate-400 font-mono">({officer.badge})</span>
                      </div>
                      <div className="text-[10px] text-slate-400">{officer.rank}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-slate-300 text-[11px]">
                      คดี: <strong className="text-white">{officer.total}</strong>
                    </span>
                    <span className="text-emerald-400 text-[11px]">
                      เสร็จ: <strong>{officer.completed}</strong>
                    </span>
                    {officer.overdue > 0 && (
                      <span className="text-red-400 bg-red-950/60 px-1 py-0.2 rounded text-[10px] border border-red-800">
                        เกิน {officer.overdue}
                      </span>
                    )}
                    <span className="text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.2 rounded border border-amber-400/30 text-[11px]">
                      {officer.rate}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${officer.rate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Agencies */}
        <div className="cyber-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1E2E54]">
            <h4 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>หน่วยงานที่รอผลตอบกลับ</span>
            </h4>
            <span className="text-[10px] text-slate-400">รอข้อมูล</span>
          </div>

          {sortedAgencies.length === 0 ? (
            <div className="text-center py-6 text-[11px] text-slate-500">
              ไม่มีข้อมูลที่ค้างรอหน่วยงานภายนอก
            </div>
          ) : (
            <div className="space-y-2">
              {sortedAgencies.map(([agency, count], idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#091124] border border-blue-900/40"
                >
                  <div className="flex items-center gap-1.5 truncate pr-2">
                    <span className="w-4 h-4 rounded bg-blue-950 text-amber-400 text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs text-slate-200 truncate font-medium">
                      {agency}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.2 rounded border border-amber-400/30">
                    {count} คดี
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Category Drill-Down Modal */}
      {selectedCategory && (() => {
        const meta = CATEGORY_META[selectedCategory] || CATEGORY_META.all;
        const allInCat = categoryLists[selectedCategory] || [];
        const mineInCat = allInCat.filter(c => isMyRelatedCase(c, currentUser));
        const shownList = modalTab === 'mine' ? mineInCat : allInCat;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
            onClick={() => setSelectedCategory(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[88vh] bg-[#0B142A] border border-blue-800/60 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F1C3A] to-[#0B142A] border-b border-blue-900/60 flex items-center justify-between gap-3">
                <div>
                  <h3 className={`text-sm sm:text-base font-bold ${meta.accent}`}>
                    {meta.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    ทั้งหมด {allInCat.length} รายการ
                    {currentUser && <> • เกี่ยวข้องกับฉัน {mineInCat.length} รายการ</>}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs: All vs My Related Cases */}
              <div className="px-5 py-2.5 bg-[#070D1E]/70 border-b border-blue-900/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalTab('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      modalTab === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800/70 text-slate-300 hover:text-white'
                    }`}
                  >
                    ทั้งหมดในหมวดนี้ ({allInCat.length})
                  </button>
                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => setModalTab('mine')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        modalTab === 'mine'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800/70 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>เคสที่เกี่ยวข้องของฉัน ({mineInCat.length})</span>
                    </button>
                  )}
                </div>

                {onSelectStatusFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectStatusFilter(selectedCategory, modalTab === 'mine');
                      setSelectedCategory(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600/25 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 transition cursor-pointer"
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>กรองดูในตารางด้านล่าง</span>
                  </button>
                )}
              </div>

              {/* List Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {shownList.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    {modalTab === 'mine'
                      ? 'ไม่พบเคสที่เกี่ยวข้องกับคุณในหมวดนี้'
                      : 'ไม่มีรายการในหมวดนี้'}
                  </div>
                ) : (
                  shownList.map((item) => {
                    const dl = getDeadlineStatus(item.deadline);
                    const isMine = isMyRelatedCase(item, currentUser);
                    const officerName =
                      item.assignedToName ||
                      users.find(u => u.id === item.assignedTo)?.name ||
                      '-';
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                          dl.type === 'overdue' && !isCompletedCase(item)
                            ? 'bg-red-950/20 border-red-500/35'
                            : 'bg-[#091124] border-blue-900/50 hover:border-blue-700/60'
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.caseName && (
                              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 text-[10px] font-bold">
                                {item.caseName}
                              </span>
                            )}
                            {item.docNumber && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                                เลข {item.docNumber}
                              </span>
                            )}
                            {isMine && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                                งานของฉัน
                              </span>
                            )}
                            {item.deadline && (
                              <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${dl.badgeClass || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                                <Calendar className="w-2.5 h-2.5 inline mr-1" />
                                {formatThaiDate(item.deadline)} ({dl.text})
                              </span>
                            )}
                          </div>

                          <div className="text-xs sm:text-sm font-bold text-white break-words">
                            {item.title || item.details || '-'}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3 text-cyan-400" />
                              {officerName}
                            </span>
                            {item.targetAgency && (
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-amber-400" />
                                {item.targetAgency}
                              </span>
                            )}
                            {item.details && item.details !== item.title && (
                              <span className="flex items-center gap-1 truncate max-w-md">
                                <FileText className="w-3 h-3 text-slate-500 shrink-0" />
                                <span className="truncate">{item.details}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {onOpenDetails && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory(null);
                              onOpenDetails(item);
                            }}
                            className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600/25 hover:bg-blue-600 text-blue-200 hover:text-white border border-blue-500/40 text-xs font-semibold transition cursor-pointer"
                          >
                            <span>เปิดดู / แก้ไข</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
