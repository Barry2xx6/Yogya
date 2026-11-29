import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Activity,
  Settings,
  Plus,
  Search,
  Edit3,
  Copy,
  EyeOff,
  Eye,
  Trash2,
  RotateCcw,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  CalendarClock,
  Menu,
  X,
  Database,
  KeyRound,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useApp } from '../context/AppContext';
import {
  MAX_ADMINS,
  AdminDashboardSnapshot,
  adminChangePassword,
  duplicateAdminScholarship,
  fetchAdminDashboardData,
  parseAmountValue,
  restoreScholarship,
  seedStarterDirectoryToFirestore,
  softDeleteScholarship,
  toggleScholarshipVisibility
} from '../services/adminService';
import { AdminScholarshipEditor } from '../components/AdminScholarshipEditor';
import { MostSearchedCategoriesWidget } from '../components/MostSearchedCategoriesWidget';
import { ActivityLogEntry, AdminRecord, Scholarship, UserDocument } from '../types';

type AdminTab = 'overview' | 'scholarships' | 'students' | 'logs' | 'settings';
type SortKey = 'deadline' | 'amount' | 'name' | 'status';

function formatTimestamp(ts: any): string {
  if (!ts) return '—';
  try {
    const date = ts?.toDate ? ts.toDate() : new Date(ts);
    if (isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-IN-u-nu-latn', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return '—';
  }
}

export const AdminDashboardPage: React.FC<{ adminDoc: AdminRecord }> = ({ adminDoc }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot>({
    scholarships: [],
    students: [],
    admins: [],
    activityLogs: [],
    searchQueries: [],
    firestoreScholarshipCount: 0
  });
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Scholarship editor mode
  const [editingTarget, setEditingTarget] = useState<Scholarship | null | 'new'>(null);

  // Scholarships filters & sort
  const [scholSearch, setScholSearch] = useState('');
  const [scholStatusFilter, setScholStatusFilter] = useState<'active' | 'Published' | 'Draft' | 'Closed' | 'trash'>('active');
  const [scholProviderFilter, setScholProviderFilter] = useState<string>('ALL');
  const [scholSort, setScholSort] = useState<SortKey>('deadline');

  // Confirm Soft Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<Scholarship | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Students Filters & Read-only Viewer
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'complete' | 'incomplete'>('all');
  const [selectedStudent, setSelectedStudent] = useState<UserDocument | null>(null);

  // Activity Log Filters & Expanded Diff
  const [logActionFilter, setLogActionFilter] = useState<string>('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Settings: Password Change
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDashboardData();
      setSnapshot(data);
    } catch (err: any) {
      setBannerMsg({
        type: 'error',
        text: err?.message || 'Failed to load admin data from Firestore.'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeScholarships = useMemo(
    () => snapshot.scholarships.filter((s) => !s.isDeleted),
    [snapshot.scholarships]
  );

  const deletedScholarships = useMemo(
    () => snapshot.scholarships.filter((s) => !!s.isDeleted),
    [snapshot.scholarships]
  );

  const closingSoonScholarships = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return activeScholarships
      .filter((s) => {
        if (!s.deadline || s.publishStatus !== 'Published') return false;
        const d = new Date(s.deadline).getTime();
        if (isNaN(d)) return false;
        return d >= now && d - now <= sevenDaysMs;
      })
      .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());
  }, [activeScholarships]);

  const filteredScholarships = useMemo(() => {
    const base =
      scholStatusFilter === 'trash'
        ? deletedScholarships
        : scholStatusFilter === 'active'
        ? activeScholarships
        : activeScholarships.filter((s) => (s.publishStatus || 'Published') === scholStatusFilter);

    const searched = base.filter((s) => {
      if (scholProviderFilter !== 'ALL' && s.provider !== scholProviderFilter) return false;
      if (scholSearch.trim()) {
        const q = scholSearch.toLowerCase().trim();
        return (
          s.name.toLowerCase().includes(q) ||
          s.provider.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...searched].sort((a, b) => {
      if (scholSort === 'name') return a.name.localeCompare(b.name);
      if (scholSort === 'status') return (a.publishStatus || 'Published').localeCompare(b.publishStatus || 'Published');
      if (scholSort === 'amount') {
        const amtA = a.amountValue || parseAmountValue(a.amount);
        const amtB = b.amountValue || parseAmountValue(b.amount);
        return amtB - amtA;
      }
      // deadline ascending
      const timeA = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
      const timeB = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
      return timeA - timeB;
    });
  }, [activeScholarships, deletedScholarships, scholStatusFilter, scholProviderFilter, scholSearch, scholSort]);

  const filteredStudents = useMemo(() => {
    return snapshot.students.filter((st) => {
      if (studentStatusFilter === 'complete' && !st.profileComplete) return false;
      if (studentStatusFilter === 'incomplete' && st.profileComplete) return false;
      if (studentSearch.trim()) {
        const q = studentSearch.toLowerCase().trim();
        return (
          (st.fullName || '').toLowerCase().includes(q) ||
          (st.email || '').toLowerCase().includes(q) ||
          (st.domicileState || '').toLowerCase().includes(q) ||
          (st.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [snapshot.students, studentStatusFilter, studentSearch]);

  const filteredLogs = useMemo(() => {
    return snapshot.activityLogs.filter((l) => {
      if (logActionFilter !== 'ALL' && l.action !== logActionFilter) return false;
      return true;
    });
  }, [snapshot.activityLogs, logActionFilter]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin-portal', { replace: true });
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    setBannerMsg(null);
    try {
      const added = await seedStarterDirectoryToFirestore();
      setBannerMsg({
        type: 'success',
        text: added > 0
          ? `Synced ${added} starter schemes into Firestore.`
          : 'All starter schemes are already synced in Firestore.'
      });
      await loadData();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Failed to sync starter directory.' });
    } finally {
      setSeeding(false);
    }
  };

  const handleDuplicate = async (sch: Scholarship) => {
    try {
      await duplicateAdminScholarship(sch);
      setBannerMsg({ type: 'success', text: `Duplicated "${sch.name}" as Draft.` });
      await loadData();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Duplicate failed.' });
    }
  };

  const handleToggleHide = async (sch: Scholarship) => {
    try {
      const updated = await toggleScholarshipVisibility(sch);
      setBannerMsg({
        type: 'success',
        text: updated.publishStatus === 'Published' ? `Published "${sch.name}".` : `Moved "${sch.name}" to Draft (hidden).`
      });
      await loadData();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Status update failed.' });
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await softDeleteScholarship(deleteTarget);
      setBannerMsg({ type: 'success', text: `Moved "${deleteTarget.name}" to Trash.` });
      setDeleteTarget(null);
      await loadData();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Delete failed.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleRestore = async (sch: Scholarship) => {
    try {
      await restoreScholarship(sch);
      setBannerMsg({ type: 'success', text: `Restored "${sch.name}".` });
      await loadData();
    } catch (err: any) {
      setBannerMsg({ type: 'error', text: err?.message || 'Restore failed.' });
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 8 || !/(?=.*[a-zA-Z])(?=.*\d)/.test(newPwd)) {
      setBannerMsg({ type: 'error', text: 'New password must be at least 8 characters with letters and numbers.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setBannerMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setPwdSaving(true);
    const res = await adminChangePassword(currPwd, newPwd);
    setPwdSaving(false);
    if (res.success) {
      setCurrPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setBannerMsg({ type: 'success', text: 'Admin password updated successfully.' });
    } else {
      setBannerMsg({ type: 'error', text: res.error || 'Password change failed.' });
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scholarships', label: 'Scholarships', icon: GraduationCap },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'logs', label: 'Activity Log', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const publishedCount = activeScholarships.filter((s) => (s.publishStatus || 'Published') === 'Published').length;
  const draftCount = activeScholarships.filter((s) => s.publishStatus === 'Draft').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex min-w-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="font-bold text-sm text-slate-900 dark:text-white block truncate">Yogya Admin</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">Staff Console</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !editingTarget;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEditingTarget(null);
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-slate-900 dark:text-white truncate">
              {adminDoc.fullName || adminDoc.name || adminDoc.email}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{adminDoc.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 max-w-full bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold text-sm text-slate-900 dark:text-white">Yogya Admin</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setEditingTarget(null);
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              <span>Admin</span>
              <span className="mx-1.5">/</span>
              <span className="font-semibold text-slate-900 dark:text-white capitalize">
                {editingTarget ? (editingTarget === 'new' ? 'New Scholarship' : 'Edit Scholarship') : activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('scholarships');
                setEditingTarget('new');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add New</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-3 sm:p-4 lg:p-5 max-w-[1400px] w-full min-w-0 mx-auto space-y-5">
          {bannerMsg && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                bannerMsg.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {bannerMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{bannerMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerMsg(null)}
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {editingTarget ? (
            <AdminScholarshipEditor
              initialScholarship={editingTarget === 'new' ? null : editingTarget}
              onCancel={() => setEditingTarget(null)}
              onSaved={async (saved) => {
                setEditingTarget(null);
                setBannerMsg({
                  type: 'success',
                  text: `Saved "${saved.name}" (${saved.publishStatus}). Audit log recorded.`
                });
                await loadData();
              }}
            />
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Students</span>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {snapshot.students.length}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {snapshot.students.filter((s) => s.profileComplete).length} profile completed
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Firestore Scholarships</span>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {activeScholarships.length}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {publishedCount} Published · {draftCount} Draft · {deletedScholarships.length} Trash
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Closing in 7 Days</span>
                  <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {closingSoonScholarships.length}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Published deadlines approaching
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Admin Seats</span>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {snapshot.admins.length} / {MAX_ADMINS}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {snapshot.activityLogs.length} audit events recorded
                  </p>
                </div>
              </div>

              {/* Starter Catalog Import Notice when Firestore has few scholarships */}
              {snapshot.firestoreScholarshipCount < 103 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-indigo-600" />
                      <span>Sync Bundled 103 Starter Scholarships to Firestore</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Firestore currently holds {snapshot.firestoreScholarshipCount} schemes. Import any missing starter schemes so every listing can be edited, hidden, or deleted here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedStarter}
                    disabled={seeding}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {seeding ? 'Syncing...' : 'Sync Directory to Firestore'}
                  </button>
                </div>
              )}

              {/* Most Searched Scholarship Categories Analytics Widget */}
              <MostSearchedCategoriesWidget
                searchQueries={snapshot.searchQueries}
                loading={loading}
                onRefresh={loadData}
              />

              {/* Closing in 7 Days Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-amber-600" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Closing Within 7 Days
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scholarships')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>

                {closingSoonScholarships.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    No published scholarships in Firestore are closing within the next 7 days.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Scholarship</th>
                          <th className="py-3 px-4 font-semibold">Provider</th>
                          <th className="py-3 px-4 font-semibold">Deadline</th>
                          <th className="py-3 px-4 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {closingSoonScholarships.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{s.name}</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.provider}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-amber-700 dark:text-amber-400">{s.deadline}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setEditingTarget(s)}
                                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                              >
                                Edit Deadline
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'scholarships' ? (
            <div className="space-y-4 min-w-0">
              {/* Filter & Search Toolbar */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={scholSearch}
                    onChange={(e) => setScholSearch(e.target.value)}
                    placeholder="Search scholarship name, ID, or provider..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                  <div className="flex flex-wrap items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    {(['active', 'Published', 'Draft', 'Closed', 'trash'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setScholStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer capitalize transition-colors ${
                          scholStatusFilter === st
                            ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {st === 'active' ? 'All Active' : st === 'trash' ? `Trash (${deletedScholarships.length})` : st}
                      </button>
                    ))}
                  </div>

                  <select
                    value={scholProviderFilter}
                    onChange={(e) => setScholProviderFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="ALL">All Types</option>
                    <option value="Central">Central</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Private">Private</option>
                    <option value="Fellowship">Fellowship</option>
                    <option value="Other">Other</option>
                  </select>

                  <select
                    value={scholSort}
                    onChange={(e) => setScholSort(e.target.value as SortKey)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="deadline">Sort: Deadline</option>
                    <option value="amount">Sort: Highest Amount</option>
                    <option value="name">Sort: Name A–Z</option>
                    <option value="status">Sort: Status</option>
                  </select>
                </div>
              </div>

              {/* Scholarships Table (Desktop >= 900px) & Stacked Cards (< 900px) */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden min-w-0">
                {filteredScholarships.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {snapshot.firestoreScholarshipCount === 0
                        ? 'No scholarships stored in Firestore yet.'
                        : 'No scholarships match your current filters.'}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      {snapshot.firestoreScholarshipCount === 0 && (
                        <button
                          type="button"
                          onClick={handleSeedStarter}
                          disabled={seeding}
                          className="px-4 py-2 rounded-xl border border-indigo-300 dark:border-indigo-700 text-xs font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                        >
                          {seeding ? 'Syncing...' : 'Sync 103 Starter Schemes'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingTarget('new')}
                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Add New Scholarship
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table (>= 900px): table-fixed, width 100%, zero horizontal scroll */}
                    <div className="hidden min-[900px]:block w-full min-w-0">
                      <table className="w-full table-fixed text-left text-xs border-collapse">
                        <colgroup>
                          <col className="w-[40%]" />
                          <col className="w-[30%]" />
                          <col className="w-[10%]" />
                          <col className="w-[8%]" />
                          <col className="w-[12%]" />
                        </colgroup>
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="py-3 pl-4 pr-2.5 font-semibold">Scheme</th>
                            <th className="py-3 px-2.5 font-semibold">Amount</th>
                            <th className="py-3 px-2 font-semibold">Deadline</th>
                            <th className="py-3 px-2 font-semibold">Status</th>
                            <th className="py-3 pl-2 pr-3 font-semibold text-right sticky right-0 bg-slate-50 dark:bg-slate-800">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {filteredScholarships.map((s) => (
                            <tr key={s.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                              <td className="py-3 pl-4 pr-2.5 align-middle min-w-0">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-11 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                                    {s.imageUrl ? (
                                      <img
                                        src={s.imageUrl}
                                        alt={s.name}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <GraduationCap className="w-4 h-4 text-slate-400" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p
                                      title={s.name}
                                      className="font-semibold text-slate-900 dark:text-white line-clamp-2 break-words leading-snug"
                                    >
                                      {s.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                      {s.provider} · {s.level.join(', ')}
                                      {s.featured ? ' · Featured' : ''}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-2.5 align-middle min-w-0">
                                <p
                                  title={s.amount || '—'}
                                  className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums line-clamp-2 break-words leading-snug"
                                >
                                  {s.amount || '—'}
                                </p>
                              </td>
                              <td className="py-3 px-2 align-middle font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300 truncate">
                                <span title={s.deadline || '—'}>{s.deadline || '—'}</span>
                              </td>
                              <td className="py-3 px-2 align-middle whitespace-nowrap">
                                <span
                                  className={`text-[11px] font-semibold ${
                                    s.isDeleted
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : s.publishStatus === 'Published'
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : s.publishStatus === 'Closed'
                                      ? 'text-slate-500'
                                      : 'text-amber-600 dark:text-amber-400'
                                  }`}
                                >
                                  {s.isDeleted ? 'Deleted' : s.publishStatus || 'Published'}
                                </span>
                              </td>
                              <td className="py-3 pl-2 pr-3 align-middle text-right whitespace-nowrap sticky right-0 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/60">
                                <div className="inline-flex items-center justify-end gap-0.5">
                                  {!s.isDeleted ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setEditingTarget(s)}
                                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                        title="Edit"
                                        aria-label={`Edit ${s.name}`}
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDuplicate(s)}
                                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                        title="Duplicate as Draft"
                                        aria-label={`Duplicate ${s.name}`}
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleHide(s)}
                                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                        title={s.publishStatus === 'Published' ? 'Hide (Move to Draft)' : 'Publish'}
                                        aria-label={s.publishStatus === 'Published' ? `Hide ${s.name}` : `Publish ${s.name}`}
                                      >
                                        {s.publishStatus === 'Published' ? (
                                          <EyeOff className="w-3.5 h-3.5" />
                                        ) : (
                                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteTarget(s)}
                                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                        title="Soft Delete"
                                        aria-label={`Delete ${s.name}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleRestore(s)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold hover:bg-emerald-100 cursor-pointer"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                      <span>Restore</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Tablet/Mobile Stacked Cards (< 900px): zero horizontal scroll */}
                    <div className="min-[900px]:hidden divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredScholarships.map((s) => (
                        <div key={s.id} className="p-4 space-y-3 min-w-0">
                          <div className="flex items-start justify-between gap-3 min-w-0">
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div className="w-12 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center mt-0.5">
                                {s.imageUrl ? (
                                  <img
                                    src={s.imageUrl}
                                    alt={s.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <GraduationCap className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p
                                  title={s.name}
                                  className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2 break-words leading-snug"
                                >
                                  {s.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {s.provider} · {s.level.join(', ')}
                                  {s.featured ? ' · Featured' : ''}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`text-[11px] font-semibold shrink-0 ${
                                s.isDeleted
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : s.publishStatus === 'Published'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : s.publishStatus === 'Closed'
                                  ? 'text-slate-500'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {s.isDeleted ? 'Deleted' : s.publishStatus || 'Published'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs min-w-0">
                            <div className="min-w-0">
                              <span className="text-[11px] text-slate-400 block">Amount</span>
                              <p
                                title={s.amount || '—'}
                                className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums line-clamp-2 break-words"
                              >
                                {s.amount || '—'}
                              </p>
                            </div>
                            <div className="min-w-0">
                              <span className="text-[11px] text-slate-400 block">Deadline</span>
                              <p className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                                {s.deadline || '—'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                            {!s.isDeleted ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditingTarget(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicate(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Duplicate as Draft"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Duplicate</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleHide(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                  title={s.publishStatus === 'Published' ? 'Hide (Move to Draft)' : 'Publish'}
                                >
                                  {s.publishStatus === 'Published' ? (
                                    <>
                                      <EyeOff className="w-3.5 h-3.5" />
                                      <span>Hide</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Publish</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-medium hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                  title="Soft Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRestore(s)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold hover:bg-emerald-100 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : activeTab === 'students' ? (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search students by name, email, domicile, or category..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                  {(['all', 'complete', 'incomplete'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStudentStatusFilter(f)}
                      className={`px-3 py-1 rounded-lg font-semibold capitalize cursor-pointer ${
                        studentStatusFilter === f
                          ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {filteredStudents.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">No matching students found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Student</th>
                          <th className="py-3 px-4 font-semibold">Phone</th>
                          <th className="py-3 px-4 font-semibold">Domicile · Category</th>
                          <th className="py-3 px-4 font-semibold">Academic</th>
                          <th className="py-3 px-4 font-semibold">Profile</th>
                          <th className="py-3 px-4 font-semibold text-right">View</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredStudents.map((st) => (
                          <tr key={st.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-900 dark:text-white">{st.fullName}</p>
                              <p className="text-[11px] text-slate-500">{st.email}</p>
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              {st.phone || '—'}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              {st.domicileState || '—'} · {st.category || '—'}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              {st.academicLevel || '—'} {st.percentageOrCGPA ? `(${st.percentageOrCGPA})` : ''}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`font-semibold ${
                                  st.profileComplete
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-amber-600 dark:text-amber-400'
                                }`}
                              >
                                {st.profileComplete ? 'Complete' : `Step ${st.onboardingStep || 1}/4`}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedStudent(st)}
                                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'logs' ? (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-white">Immutable Audit Log (Read-Only)</h3>
                  <p className="text-slate-500 dark:text-slate-400">
                    Every create, edit, visibility change, soft-delete, restore, and admin change is logged.
                  </p>
                </div>
                <select
                  value={logActionFilter}
                  onChange={(e) => setLogActionFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="ALL">All Actions</option>
                  <option value="create">Create</option>
                  <option value="update">Update</option>
                  <option value="publish">Publish</option>
                  <option value="hide">Hide</option>
                  <option value="duplicate">Duplicate</option>
                  <option value="soft_delete">Soft Delete</option>
                  <option value="restore">Restore</option>
                  <option value="seed_directory">Seed Directory</option>
                  <option value="admin_added">Admin Added</option>
                  <option value="admin_removed">Admin Removed</option>
                </select>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {filteredLogs.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">No audit entries recorded yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredLogs.map((log: ActivityLogEntry) => {
                      const diffKeys = Object.keys(log.changedFields || {});
                      const isExpanded = expandedLogId === log.id;
                      return (
                        <div key={log.id} className="p-4 text-xs space-y-2 hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold uppercase text-[11px] text-indigo-600 dark:text-indigo-400">
                                {log.action}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="font-semibold text-slate-900 dark:text-white truncate">
                                {log.scholarshipName || log.scholarshipId}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatTimestamp(log.timestamp)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span>
                              By <strong className="text-slate-700 dark:text-slate-300">{log.adminEmail}</strong> ({log.adminUid})
                            </span>
                            {diffKeys.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer"
                              >
                                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                <span>{diffKeys.length} changed field(s)</span>
                              </button>
                            )}
                          </div>

                          {isExpanded && diffKeys.length > 0 && (
                            <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 font-mono text-[11px] overflow-x-auto">
                              {diffKeys.map((k) => (
                                <div key={k} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                  <span className="sm:col-span-3 font-bold text-slate-700 dark:text-slate-200">{k}</span>
                                  <span className="sm:col-span-4 text-rose-600 dark:text-rose-400 break-all">
                                    old: {JSON.stringify(log.changedFields[k]?.old)}
                                  </span>
                                  <span className="sm:col-span-5 text-emerald-700 dark:text-emerald-400 break-all">
                                    new: {JSON.stringify(log.changedFields[k]?.new)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Settings Tab */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Change Password */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <KeyRound className="w-4 h-4 text-indigo-600" />
                  <span>Change Admin Password</span>
                </h3>

                <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currPwd}
                      onChange={(e) => setCurrPwd(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Min 8 chars, letter & number"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={pwdSaving}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {pwdSaving ? 'Updating Password...' : 'Update Password'}
                  </button>
                </form>
              </div>

              {/* Admin Seats Roster */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                    <span>Staff Seats (First-3-Wins)</span>
                  </h3>
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {snapshot.admins.length} / {MAX_ADMINS} Seats Filled
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {snapshot.admins.map((adm) => {
                    const isSelf = adm.uid === adminDoc.uid;
                    return (
                      <div key={adm.uid} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {adm.fullName || adm.name || adm.email}{' '}
                            {isSelf && <span className="text-indigo-600 dark:text-indigo-400">(You)</span>}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{adm.email}</p>
                        </div>
                        <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                          {adm.slot || 'admin'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  All {MAX_ADMINS} staff seats (<code>adminSlots/slot1..slot3</code>) are permanent once claimed. Staff registration closes automatically once all 3 seats are filled.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Soft Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Move scholarship to Trash?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>{deleteTarget.name}</strong> will be hidden from all students via soft delete. You can restore it anytime from the Trash filter, and this action will be logged.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmSoftDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Moving to Trash...' : 'Confirm Soft Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Read-only Student Profile Inspector Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{selectedStudent.fullName}</h4>
                <p className="text-[11px] text-slate-500">Read-Only Student Record · UID: {selectedStudent.uid}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div><dt className="text-slate-400">Email</dt><dd className="font-medium break-all">{selectedStudent.email}</dd></div>
              <div><dt className="text-slate-400">Phone</dt><dd className="font-mono">{selectedStudent.phone || '—'}</dd></div>
              <div><dt className="text-slate-400">Father&apos;s Name</dt><dd className="font-medium">{selectedStudent.fatherName || '—'}</dd></div>
              <div><dt className="text-slate-400">DOB</dt><dd className="font-mono">{selectedStudent.dob || '—'}</dd></div>
              <div><dt className="text-slate-400">Gender</dt><dd className="capitalize">{selectedStudent.gender || '—'}</dd></div>
              <div><dt className="text-slate-400">Category</dt><dd>{selectedStudent.category || '—'}</dd></div>
              <div><dt className="text-slate-400">Domicile State</dt><dd>{selectedStudent.domicileState || '—'}</dd></div>
              <div><dt className="text-slate-400">Income Range</dt><dd>{selectedStudent.incomeRange || '—'}</dd></div>
              <div><dt className="text-slate-400">Academic Level</dt><dd>{selectedStudent.academicLevel || '—'}</dd></div>
              <div><dt className="text-slate-400">Marks / CGPA</dt><dd className="font-mono">{selectedStudent.percentageOrCGPA ?? '—'}</dd></div>
              <div className="col-span-2"><dt className="text-slate-400">Course &amp; Institute</dt><dd>{selectedStudent.course || '—'} · {selectedStudent.institute || '—'}</dd></div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};
