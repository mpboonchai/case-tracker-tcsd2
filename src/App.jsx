import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import LeaderView from './components/LeaderView';
import MemberView from './components/MemberView';
import PersonnelView from './components/PersonnelView';
import ArrestsView from './components/ArrestsView';
import CaseOperationsView from './components/CaseOperationsView';
import CaseModal from './components/CaseModal';
import LoginModal from './components/LoginModal';
import CloudSettingsModal from './components/CloudSettingsModal';
import { 
  getCases, 
  saveCases, 
  createCaseItem,
  updateCaseItem,
  deleteCaseItem,
  getUsers, 
  saveUsers, 
  getCurrentUser, 
  setCurrentUser, 
  getSettings,
  getPersonnel,
  savePersonnel,
  createPersonnelItem,
  updatePersonnelItem,
  deletePersonnelItem,
  getWarrants,
  saveWarrants,
  createWarrantItem,
  updateWarrantItem,
  deleteWarrantItem,
  getOperations,
  saveOperations,
  createOperationItem,
  updateOperationItem,
  deleteOperationItem
} from './services/storage';

export default function App() {
  const [users, setUsers] = useState(getUsers());
  const [currentUser, setCurrentUserState] = useState(getCurrentUser());
  const [cases, setCases] = useState([]);
  const casesRef = useRef([]);
  const [isSyncingCases, setIsSyncingCases] = useState(false);
  const pendingSyncCountRef = useRef(0);
  const isSyncingCasesRef = useRef(false);
  const [caseSyncError, setCaseSyncError] = useState('');
  const failedSyncCollectionRef = useRef(null);
  const [personnel, setPersonnel] = useState([]);
  const personnelRef = useRef([]);
  const [warrants, setWarrants] = useState([]);
  const warrantsRef = useRef([]);
  const [operations, setOperations] = useState([]);
  const operationsRef = useRef([]);
  const [selectedArrestCaseFilter, setSelectedArrestCaseFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  const updateCasesState = (nextCases) => {
    casesRef.current = nextCases;
    setCases(nextCases);
  };
  const updatePersonnelState = (nextPersonnel) => {
    personnelRef.current = nextPersonnel;
    setPersonnel(nextPersonnel);
  };
  const updateWarrantsState = (nextWarrants) => {
    warrantsRef.current = nextWarrants;
    setWarrants(nextWarrants);
  };
  const updateOperationsState = (nextOperations) => {
    operationsRef.current = nextOperations;
    setOperations(nextOperations);
  };
  
  // Views: 'leader', 'member', 'operations', 'personnel', 'arrests'
  const [activeView, setActiveView] = useState(
    currentUser?.role === 'leader' ? 'leader' : 'member'
  );

  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(!currentUser);
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [isCloudSettingsOpen, setIsCloudSettingsOpen] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  // Load cases, personnel, warrants, operations on mount
  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      try {
        const [loadedCases, loadedPersonnel, loadedWarrants, loadedOperations] = await Promise.all([
          getCases(),
          getPersonnel(),
          getWarrants(),
          getOperations()
        ]);
        updateCasesState(loadedCases);
        updatePersonnelState(loadedPersonnel);
        updateWarrantsState(loadedWarrants);
        updateOperationsState(loadedOperations);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    initData();
  }, []);

  // Auto-refresh Cases, Personnel, Warrants & Case Operations when user switches back to this browser tab
  useEffect(() => {
    let lastFocusRefresh = Date.now();
    const handleWindowFocus = async () => {
      // Do not background-refresh if user has any modal open, is actively typing, or has a pending save
      if (
        isSyncingCasesRef.current ||
        document.querySelector('.fixed.inset-0') ||
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }
      if (Date.now() - lastFocusRefresh < 12000) return;
      lastFocusRefresh = Date.now();
      try {
        const [freshCases, freshPersonnel, freshWarrants, freshOps] = await Promise.all([
          getCases(),
          getPersonnel(),
          getWarrants(),
          getOperations()
        ]);
        if (!isSyncingCasesRef.current) {
          if (Array.isArray(freshCases)) updateCasesState(freshCases);
          if (Array.isArray(freshPersonnel)) updatePersonnelState(freshPersonnel);
          if (Array.isArray(freshWarrants)) updateWarrantsState(freshWarrants);
          if (Array.isArray(freshOps)) updateOperationsState(freshOps);
        }
      } catch {
        // ignore background focus sync error
      }
    };
    window.addEventListener('focus', handleWindowFocus);
    return () => window.removeEventListener('focus', handleWindowFocus);
  }, []);

  // Check cloud connection
  useEffect(() => {
    const checkServer = async () => {
      const settings = getSettings();
      if (!settings.useCloudServer || !settings.serverUrl) {
        setIsCloudConnected(false);
        return;
      }
      try {
        const url = settings.serverUrl.replace(/\/$/, '');
        const res = await fetch(`${url}/status`, { signal: AbortSignal.timeout(3000) });
        setIsCloudConnected(res.ok);
      } catch {
        setIsCloudConnected(false);
      }
    };

    checkServer();
    const interval = setInterval(checkServer, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update view when currentUser changes
  useEffect(() => {
    if (currentUser?.role === 'leader') {
      setActiveView('leader');
    } else {
      setActiveView('member');
    }
  }, [currentUser]);

  // Auth handlers
  const handleLogin = (user) => {
    setCurrentUserState(user);
    setCurrentUser(user);
    setIsLoginModalOpen(false);
    if (user.role === 'leader') {
      setActiveView('leader');
    } else {
      setActiveView('member');
    }
  };

  const handleLogout = () => {
    setCurrentUserState(null);
    setCurrentUser(null);
    setIsLoginModalOpen(true);
  };

  const runCaseSyncOp = async (fn, collectionName = 'cases', onItems = null) => {
    pendingSyncCountRef.current += 1;
    isSyncingCasesRef.current = true;
    setIsSyncingCases(true);
    setCaseSyncError('');
    try {
      const res = await fn();
      if (res && Array.isArray(res.cases)) {
        updateCasesState(res.cases);
      }
      if (res && Array.isArray(res.items) && typeof onItems === 'function') {
        onItems(res.items);
      }
      if (res && Array.isArray(res.updatedCases)) {
        updateCasesState(res.updatedCases);
      }
      if (res && Array.isArray(res.updatedOperations)) {
        updateOperationsState(res.updatedOperations);
      }
      if (res && Array.isArray(res.updatedWarrants)) {
        updateWarrantsState(res.updatedWarrants);
      }
      if (res && (res.ok === false || res.synced === false)) {
        failedSyncCollectionRef.current = collectionName;
        setCaseSyncError(res.error || 'ไม่สามารถซิงค์ข้อมูลลง Google Sheet ได้');
      } else {
        failedSyncCollectionRef.current = null;
      }
      return res;
    } catch (err) {
      failedSyncCollectionRef.current = collectionName;
      setCaseSyncError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
      return { ok: false, synced: false, error: err.message };
    } finally {
      pendingSyncCountRef.current = Math.max(0, pendingSyncCountRef.current - 1);
      if (pendingSyncCountRef.current === 0) {
        isSyncingCasesRef.current = false;
        setIsSyncingCases(false);
      }
    }
  };

  // Toggle Checkbox handler (1. ขอข้อมูล, 2. ได้รับ, 3. ตรวจสอบ)
  const handleToggleCheck = async (caseId, field, newValue) => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const timestampStr = `${dd}/${mm}/${yyyy} ${timeStr} น.`;
    
    const fieldNames = {
      check1_requested: '1. ขอข้อมูลแล้ว',
      check2_received: '2. ได้รับแล้ว',
      check3_verified: '3. ตรวจสอบข้อมูลแล้ว'
    };

    const actionText = newValue 
      ? `ติ๊กเลือกเครื่องหมาย: ${fieldNames[field] || field}` 
      : `ยกเลิกการติ๊ก: ${fieldNames[field] || field}`;

    let updatedRecord = null;
    const updatedCases = casesRef.current.map(c => {
      if (c.id === caseId) {
        const updated = { ...c, [field]: newValue };

        // Determine new overall status
        if (updated.check1_requested && updated.check2_received && updated.check3_verified) {
          updated.status = 'completed';
        } else if (updated.check1_requested && !updated.check2_received) {
          updated.status = 'waiting_agency';
        } else if (updated.check2_received && !updated.check3_verified) {
          updated.status = 'in_progress';
        }

        // Add history audit record
        const historyEntry = {
          id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          timestamp: timestampStr,
          userId: currentUser?.id,
          userName: currentUser?.name || 'เจ้าหน้าที่',
          action: actionText,
          details: `โดย ${currentUser?.rank || ''} ${currentUser?.name || ''}`
        };

        updated.history = [historyEntry, ...(c.history || [])];
        updatedRecord = updated;
        return updated;
      }
      return c;
    });

    updateCasesState(updatedCases);
    if (updatedRecord) {
      await runCaseSyncOp(() => updateCaseItem(caseId, updatedRecord));
    }
  };

  // Save case (Create or Update) — new cases append to the end of the list
  const handleSaveCase = async (caseData) => {
    const id = caseData.id || `case-${Date.now()}`;
    const record = { ...caseData, id };
    const currentList = casesRef.current;
    const exists = currentList.some(c => c.id === id);

    const updatedCases = exists
      ? currentList.map(c => (c.id === id ? { ...c, ...record } : c))
      : [...currentList, record];

    updateCasesState(updatedCases);
    await runCaseSyncOp(() =>
      exists ? updateCaseItem(id, record) : createCaseItem(record)
    );
  };

  // Delete case
  const handleDeleteCase = async (caseId) => {
    const target = casesRef.current.find(c => c.id === caseId);
    if (confirm(`คุณต้องการลบสำนวนคดี "${target?.title || caseId}" ใช่หรือไม่?`)) {
      const updated = casesRef.current.filter(c => c.id !== caseId);
      updateCasesState(updated);
      await runCaseSyncOp(() => deleteCaseItem(caseId));
    }
  };

  // Open modal handlers
  const handleOpenNewCaseModal = () => {
    setEditingCase(null);
    setIsCaseModalOpen(true);
  };

  const handleEditCase = (caseItem) => {
    setEditingCase(caseItem);
    setIsCaseModalOpen(true);
  };

  const handleOpenDetails = (caseItem) => {
    setEditingCase(caseItem);
    setIsCaseModalOpen(true);
  };

  const handleUpdateAllCases = async (newCases) => {
    updateCasesState(newCases);
    await runCaseSyncOp(() => saveCases(newCases));
  };

  // Personnel handlers
  const handleSavePerson = async (personData) => {
    const id = personData.id || `per-${Date.now()}`;
    const record = { ...personData, id };
    const current = personnelRef.current;
    const oldPerson = current.find(p => p.id === id);
    const exists = !!oldPerson;
    const updated = exists
      ? current.map(p => (p.id === id ? record : p))
      : [...current, record];
    updatePersonnelState(updated);

    if (oldPerson) {
      const oldFullKey = `${oldPerson.firstName || ''}${oldPerson.lastName || ''}`.replace(/\s+/g, '');
      const newFullName = `${record.rank || record.prefix || ''}${record.firstName || ''} ${record.lastName || ''}`.trim();
      if (oldFullKey && newFullName) {
        const nextUsers = users.map(u => {
          const uNorm = String(u.name || '').replace(/\s+/g, '');
          if (u.id === id || (oldFullKey && uNorm.includes(oldFullKey))) {
            return { ...u, name: newFullName, rank: record.positionDetail || record.position || u.rank };
          }
          return u;
        });
        setUsers(nextUsers);
        saveUsers(nextUsers);
        if (currentUser) {
          const curNorm = String(currentUser.name || '').replace(/\s+/g, '');
          if (currentUser.id === id || curNorm.includes(oldFullKey)) {
            const nextCur = { ...currentUser, name: newFullName, rank: record.positionDetail || record.position || currentUser.rank };
            setCurrentUserState(nextCur);
            setCurrentUser(nextCur);
          }
        }
      }
    }

    await runCaseSyncOp(
      () => (exists ? updatePersonnelItem(id, record) : createPersonnelItem(record)),
      'personnel',
      updatePersonnelState
    );
  };

  const handleDeletePerson = async (personId) => {
    const updated = personnelRef.current.filter(p => p.id !== personId);
    updatePersonnelState(updated);
    await runCaseSyncOp(
      () => deletePersonnelItem(personId),
      'personnel',
      updatePersonnelState
    );
  };

  // Warrants & Arrests handlers — supports saving a single warrant or a batch array of warrants (multi-suspect arrest)
  const handleSaveWarrant = async (warrantDataOrList) => {
    const incomingList = Array.isArray(warrantDataOrList)
      ? warrantDataOrList
      : [warrantDataOrList];
    const normalized = incomingList.map((w, idx) => ({
      ...w,
      id: w.id || `war-${Date.now()}-${idx}`
    }));
    const current = warrantsRef.current;
    const byId = new Map(normalized.map((w) => [w.id, w]));
    const updated = current.map((w) => (byId.has(w.id) ? { ...w, ...byId.get(w.id) } : w));
    for (const item of normalized) {
      if (!current.some((w) => w.id === item.id)) {
        updated.push(item);
      }
    }
    updateWarrantsState(updated);

    if (normalized.length === 1) {
      const single = normalized[0];
      const exists = current.some((w) => w.id === single.id);
      const res = await runCaseSyncOp(
        () => (exists ? updateWarrantItem(single.id, single) : createWarrantItem(single)),
        'warrants',
        updateWarrantsState
      );
      return res?.items || updated;
    }

    const res = await runCaseSyncOp(
      () => saveWarrants(updated),
      'warrants',
      updateWarrantsState
    );
    return res?.items || updated;
  };

  const handleDeleteWarrant = async (warrantId) => {
    const updated = warrantsRef.current.filter(w => w.id !== warrantId);
    updateWarrantsState(updated);
    await runCaseSyncOp(
      () => deleteWarrantItem(warrantId),
      'warrants',
      updateWarrantsState
    );
  };

  const handleRefreshWarrants = async () => {
    try {
      const settings = getSettings();
      if (settings.useCloudServer && settings.serverUrl) {
        const res = await fetch(`${settings.serverUrl.replace(/\/$/, '')}/sync-from-sheet`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.personnel)) updatePersonnelState(data.personnel);
          if (Array.isArray(data.cases)) updateCasesState(data.cases);
          if (Array.isArray(data.warrants)) updateWarrantsState(data.warrants);
          if (Array.isArray(data.operations)) updateOperationsState(data.operations);
          return;
        }
      }
    } catch (err) {
      console.warn('Sync from sheet failed:', err.message);
    }
    const fresh = await getWarrants();
    updateWarrantsState(fresh);
  };

  // Case Operations handlers — new operations append to the end of the list
  const handleSaveOperation = async (opData) => {
    const id = opData.id || `op-${Date.now()}`;
    const record = { ...opData, id };
    const current = operationsRef.current;
    const matched = current.find(
      (o) =>
        o.id === id ||
        (o.caseName || '').trim().toLowerCase() ===
          (record.caseName || '').trim().toLowerCase()
    );
    const effectiveId = matched?.id || id;
    const finalRecord = { ...record, id: effectiveId };
    const updated = matched
      ? current.map((o) => (o.id === effectiveId ? { ...o, ...finalRecord } : o))
      : [...current, finalRecord];
    updateOperationsState(updated);
    await runCaseSyncOp(
      () => (matched ? updateOperationItem(effectiveId, finalRecord) : createOperationItem(finalRecord)),
      'operations',
      updateOperationsState
    );
  };

  const handleDeleteOperation = async (opId) => {
    const updated = operationsRef.current.filter((o) => o.id !== opId);
    updateOperationsState(updated);
    await runCaseSyncOp(
      () => deleteOperationItem(opId),
      'operations',
      updateOperationsState
    );
  };

  const handleRetryFailedSync = async () => {
    const col = failedSyncCollectionRef.current;
    if (col === 'personnel') {
      await runCaseSyncOp(() => savePersonnel(personnelRef.current), 'personnel', updatePersonnelState);
    } else if (col === 'warrants') {
      await runCaseSyncOp(() => saveWarrants(warrantsRef.current), 'warrants', updateWarrantsState);
    } else if (col === 'operations') {
      await runCaseSyncOp(() => saveOperations(operationsRef.current), 'operations', updateOperationsState);
    } else {
      await runCaseSyncOp(() => saveCases(casesRef.current), 'cases', updateCasesState);
    }
  };

  const handleJumpToArrestsCase = (caseName) => {
    setSelectedArrestCaseFilter(caseName || 'all');
    setActiveView('arrests');
  };

  return (
    <div className="min-h-screen bg-[#070D1E] text-slate-100 flex flex-col font-['Prompt',sans-serif]">
      
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        activeView={activeView}
        setActiveView={setActiveView}
        cases={cases}
        users={users}
        onOpenSettings={() => setIsCloudSettingsOpen(true)}
        isCloudConnected={isCloudConnected}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isSyncingCases && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-blue-500/15 border border-blue-400/30 text-blue-200 text-xs flex items-center gap-2">
            <span className="w-3 h-3 border-2 border-blue-300/30 border-t-blue-300 rounded-full animate-spin inline-block"></span>
            <span>กำลังบันทึกรายการลง Cloud & Google Sheet... กรุณาอย่าเพิ่งปิดหน้านี้</span>
          </div>
        )}
        {caseSyncError && !isSyncingCases && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex flex-wrap items-center justify-between gap-2">
            <span>⚠️ บันทึกลง Google Sheet ไม่สำเร็จ: {caseSyncError} (ข้อมูลอาจหายเมื่อเซิร์ฟเวอร์รีเซ็ต)</span>
            <button
              type="button"
              onClick={handleRetryFailedSync}
              className="px-2.5 py-1 rounded bg-red-500/30 hover:bg-red-500/50 text-white font-semibold border border-red-400/40 transition"
            >
              ลองซิงค์ใหม่
            </button>
          </div>
        )}
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 border-4 border-amber-400/20 border-t-amber-400 rounded-full animate-spin"></div>
            <p className="text-xs font-mono text-amber-300">
              กำลังโหลดระบบสืบสวนและฐานข้อมูลสำนวนคดี TCSD...
            </p>
          </div>
        ) : activeView === 'operations' ? (
          <CaseOperationsView
            operations={operations}
            warrants={warrants}
            cases={cases}
            users={users}
            personnel={personnel}
            onSaveOperation={handleSaveOperation}
            onDeleteOperation={handleDeleteOperation}
            onSaveWarrant={handleSaveWarrant}
            onJumpToArrestsCase={handleJumpToArrestsCase}
          />
        ) : activeView === 'personnel' ? (
          <PersonnelView
            personnel={personnel}
            cases={cases}
            warrants={warrants}
            onSavePerson={handleSavePerson}
            onDeletePerson={handleDeletePerson}
          />
        ) : activeView === 'arrests' ? (
          <ArrestsView
            warrants={warrants}
            cases={cases}
            operations={operations}
            initialCaseFilter={selectedArrestCaseFilter}
            users={users}
            personnel={personnel}
            onSaveWarrant={handleSaveWarrant}
            onDeleteWarrant={handleDeleteWarrant}
            onRefresh={handleRefreshWarrants}
          />
        ) : activeView === 'leader' ? (
          <LeaderView
            cases={cases}
            users={users}
            personnel={personnel}
            operations={operations}
            warrants={warrants}
            currentUser={currentUser}
            onToggleCheck={handleToggleCheck}
            onSaveCase={handleSaveCase}
            onEditCase={handleEditCase}
            onDeleteCase={handleDeleteCase}
            onOpenDetails={handleOpenDetails}
            onOpenNewCaseModal={handleOpenNewCaseModal}
          />
        ) : (
          <MemberView
            cases={cases}
            users={users}
            personnel={personnel}
            operations={operations}
            warrants={warrants}
            currentUser={currentUser}
            onToggleCheck={handleToggleCheck}
            onSaveCase={handleSaveCase}
            onEditCase={handleEditCase}
            onDeleteCase={handleDeleteCase}
            onOpenDetails={handleOpenDetails}
            onOpenNewCaseModal={handleOpenNewCaseModal}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E2E54]/60 bg-[#060A16] py-4 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>TCSD Case Intelligence & Investigation Tracking System</span>
          </div>
          <div>
            กองบังคับการปราบปรามการกระทำความผิดเกี่ยวกับอาชญากรรมทางเทคโนโลยี (บก.ปอท.) • CIB ตำรวจสอบสวนกลาง
          </div>
        </div>
      </footer>

      {/* Case Add/Edit Modal */}
      <CaseModal
        isOpen={isCaseModalOpen}
        onClose={() => setIsCaseModalOpen(false)}
        caseData={editingCase}
        onSave={handleSaveCase}
        currentUser={currentUser}
        users={users}
        personnel={personnel}
        operations={operations}
      />

      {/* Cloud & Backup Settings Modal */}
      <CloudSettingsModal
        isOpen={isCloudSettingsOpen}
        onClose={() => setIsCloudSettingsOpen(false)}
        cases={cases}
        onUpdateCases={handleUpdateAllCases}
        isCloudConnected={isCloudConnected}
      />

      {/* Login Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onLogin={handleLogin}
        users={users}
      />

    </div>
  );
}
