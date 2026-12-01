'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import { SOPDocument, UserGuideData } from '@/types/sop';
import { SOP_TEMPLATES, createBlankSOP } from '@/data/sopTemplates';
import SOPEditor from '@/components/SOPEditor';
import SOPDocumentPreview from '@/components/SOPDocumentPreview';
import FieldRunnerView from '@/components/FieldRunnerView';
import UserGuideStudio from '@/components/UserGuideStudio';
import UserGuidePreview from '@/components/UserGuidePreview';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import AuthGate from '@/components/AuthGate';
import {
  downloadSOPAsWord,
  downloadSOPAsHTML,
  downloadSOPAsJSON,
  downloadUserGuideAsWord,
  downloadUserGuideAsHTML,
} from '@/utils/exportSop';
import { generateUserGuideFromSOP } from '@/utils/userGuideGenerator';
import { getAssetUrl } from '@/utils/assetPath';
import {
  Plus,
  Printer,
  FileText,
  Download,
  Upload,
  Columns,
  Edit3,
  Eye,
  ClipboardCheck,
  Search,
  Copy,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Bot,
  CheckCircle2,
  FileCode2,
  ZoomIn,
  ZoomOut,
  Lock,
  BookOpen,
  Type,
} from 'lucide-react';

const STORAGE_KEY = 'greyorange_sop_studio_docs_v1';
const FONT_SCALE_KEY = 'greyorange_sop_font_scale_v1';

type ViewMode = 'split' | 'editor' | 'preview' | 'guide' | 'runner';

export default function GreyOrangeSOPStudioPage() {
  return <AuthGate>{(onLock) => <GreyOrangeSOPStudio onLock={onLock} />}</AuthGate>;
}

function GreyOrangeSOPStudio({ onLock }: { onLock: () => void }) {
  const [docs, setDocs] = useState<SOPDocument[]>(SOP_TEMPLATES);
  const [activeId, setActiveId] = useState<string>(SOP_TEMPLATES[0].id);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewZoom, setPreviewZoom] = useState<number>(72);
  const [fontScale, setFontScale] = useState<number>(100);
  const [saveBanner, setSaveBanner] = useState<string>('Synced');
  const [hydrated, setHydrated] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sopPreviewViewportRef = useRef<HTMLDivElement>(null);

  // Load saved SOPs from localStorage + apply initial responsive defaults
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SOPDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDocs(parsed);
          setActiveId(parsed[0].id);
        }
      }
      const savedFs = localStorage.getItem(FONT_SCALE_KEY);
      if (savedFs) {
        const n = parseInt(savedFs, 10);
        if (!Number.isNaN(n) && n >= 80 && n <= 135) setFontScale(n);
      }
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setSidebarOpen(false);
        setViewMode((prev) => (prev === 'split' ? 'editor' : prev));
      }
    } catch {
      // Fallback to built-in templates
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-fit A4 SOP Preview across Mobile, Tablet, Desktop & TV viewports
  useEffect(() => {
    const el = sopPreviewViewportRef.current;
    if (!el) return;
    const recalc = () => {
      const availPx = el.clientWidth - 36;
      if (availPx <= 120) return;
      const a4Px = 794; // 210mm at 96dpi
      const fitted = Math.round((availPx / a4Px) * 100);
      setPreviewZoom(Math.min(130, Math.max(36, fitted)));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode, sidebarOpen]);

  // Auto-save whenever docs change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
      setSaveBanner('Saved locally');
    } catch {
      setSaveBanner('Storage full');
    }
  }, [docs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(fontScale));
    } catch {}
  }, [fontScale, hydrated]);

  const activeDoc = docs.find((d) => d.id === activeId) || docs[0];

  const activeGuide = useMemo<UserGuideData>(
    () => activeDoc.userGuide || generateUserGuideFromSOP(activeDoc),
    [activeDoc]
  );

  const handleUpdateActiveDoc = (updated: SOPDocument) => {
    setSaveBanner('Saving...');
    setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleUpdateActiveGuide = (updatedGuide: UserGuideData) => {
    handleUpdateActiveDoc({
      ...activeDoc,
      userGuide: updatedGuide,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCreateNew = () => {
    const fresh = createBlankSOP();
    setDocs((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    if (viewMode === 'runner') setViewMode('split');
  };

  const handleDuplicate = (doc: SOPDocument, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const copy: SOPDocument = {
      ...JSON.parse(JSON.stringify(doc)),
      id: `sop-${Date.now()}`,
      docNumber: `${doc.docNumber}-COPY`,
      title: `${doc.title} (Copy)`,
      status: 'Draft',
      updatedAt: new Date().toISOString(),
    };
    setDocs((prev) => [copy, ...prev]);
    setActiveId(copy.id);
  };

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (docs.length <= 1) return;
    const remaining = docs.filter((d) => d.id !== id);
    setDocs(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
    }
  };

  const handleRestoreDefaults = () => {
    setDocs(SOP_TEMPLATES);
    setActiveId(SOP_TEMPLATES[0].id);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as SOPDocument;
        if (parsed && parsed.title && Array.isArray(parsed.steps)) {
          const imported: SOPDocument = {
            ...parsed,
            id: `sop-imp-${Date.now()}`,
            updatedAt: new Date().toISOString(),
          };
          setDocs((prev) => [imported, ...prev]);
          setActiveId(imported.id);
        }
      } catch {
        alert('Invalid SOP JSON file. Please select a file exported from GreyOrange SOP Studio.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredDocs = docs.filter((d) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.docNumber.toLowerCase().includes(q) ||
      d.robotCategory.toLowerCase().includes(q) ||
      d.robotModel.toLowerCase().includes(q)
    );
  });

  return (
    <div className="h-screen flex flex-col bg-[#EEF1F6] overflow-hidden print:h-auto print:overflow-visible">
      {/* ========================================================= */}
      {/* PROTECTED TOP ATTRIBUTION STRIP (Hidden on Print — Doc has its own) */}
      {/* ========================================================= */}
      <div className="no-print shrink-0">
        <ProtectedAttribution variant="app-top" />
      </div>

      {/* ========================================================= */}
      {/* ENTERPRISE TOP COMMAND BAR (Hidden on Print) */}
      {/* ========================================================= */}
      <header className="no-print sticky top-0 z-40 bg-[#14181F] text-white border-b border-slate-800 shadow-md shrink-0">
        <div className="px-2.5 sm:px-4 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 max-w-[3840px] mx-auto">
          {/* Left: Sidebar Toggle + Official GreyOrange Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                sidebarOpen
                  ? 'bg-[#1F2630] text-slate-200 border-slate-700 hover:text-white hover:bg-slate-800'
                  : 'bg-[#FF8400] text-white border-[#FF8400] hover:bg-[#E06D00] shadow-sm'
              }`}
              title={sidebarOpen ? 'Hide SOP Library Sidebar' : 'Show SOP Library Sidebar'}
              aria-label="Toggle SOP Library"
            >
              {sidebarOpen ? (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span className="hidden sm:inline">Hide SOPs</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Show SOPs</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="bg-white rounded-md px-2 sm:px-2.5 py-1 sm:py-1.5 shadow-sm flex items-center shrink-0">
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange"
                  className="h-4 sm:h-5 lg:h-6 w-auto object-contain"
                />
              </div>
              <div className="hidden xl:block border-l border-slate-700 pl-3">
                <div className="text-xs font-extrabold tracking-[0.14em] uppercase text-white flex items-center gap-1.5">
                  SOP Studio
                  <span className="px-1.5 py-0.5 rounded bg-[#FF8400]/20 text-[#FF8400] text-[9px] font-mono">
                    QMS v2
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  AMR &amp; Industrial Robotics Documentation
                </div>
              </div>
            </div>
          </div>

          {/* Center: Workspace View Switcher */}
          <div className="hidden lg:flex items-center bg-[#1F2630] p-1 rounded-lg border border-slate-700/80">
            {(
              [
                { id: 'split', label: 'Split Studio', icon: <Columns className="w-3.5 h-3.5" /> },
                { id: 'editor', label: 'Editor', icon: <Edit3 className="w-3.5 h-3.5" /> },
                { id: 'preview', label: 'A4 Preview', icon: <Eye className="w-3.5 h-3.5" /> },
                { id: 'guide', label: 'User Guide', icon: <BookOpen className="w-3.5 h-3.5" /> },
                {
                  id: 'runner',
                  label: 'Field Checklist',
                  icon: <ClipboardCheck className="w-3.5 h-3.5" />,
                },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === mode.id
                    ? 'bg-[#FF8400] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                {mode.icon}
                {mode.label}
              </button>
            ))}
          </div>

          {/* Right: Export & Print Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <span className="hidden 2xl:inline-flex items-center gap-1 text-[10.5px] text-emerald-400 font-medium mr-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {saveBanner}
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-lg bg-[#1F2630] hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors cursor-pointer"
              title="Import SOP JSON"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Import</span>
            </button>

            <button
              onClick={() => downloadSOPAsJSON(activeDoc)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-lg bg-[#1F2630] hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors cursor-pointer"
              title="Export SOP JSON Backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">JSON</span>
            </button>

            <button
              onClick={() =>
                viewMode === 'guide'
                  ? downloadUserGuideAsHTML(activeDoc, activeGuide, fontScale)
                  : downloadSOPAsHTML(activeDoc, undefined, fontScale)
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-lg bg-[#1F2630] hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors cursor-pointer"
              title={
                viewMode === 'guide'
                  ? 'Download Standalone User Guide HTML'
                  : 'Download Standalone Offline SOP HTML'
              }
            >
              <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden lg:inline">HTML</span>
            </button>

            <button
              onClick={() =>
                viewMode === 'guide'
                  ? downloadUserGuideAsWord(activeDoc, activeGuide, fontScale)
                  : downloadSOPAsWord(activeDoc, undefined, fontScale)
              }
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#1F2630] hover:bg-slate-700 text-white text-[11px] font-semibold border border-slate-600 transition-colors cursor-pointer"
              title={
                viewMode === 'guide'
                  ? 'Export Editable User Guide Word (.doc)'
                  : 'Export Editable SOP Word (.doc)'
              }
            >
              <FileText className="w-3.5 h-3.5 text-[#FF8400]" />
              <span className="hidden sm:inline">Word</span>
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-[11px] font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              title={
                viewMode === 'guide'
                  ? 'Print or Save User Guide as A4 PDF'
                  : 'Print or Save Controlled SOP as A4 PDF'
              }
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{viewMode === 'guide' ? 'PDF' : 'Print / PDF'}</span>
            </button>

            <button
              onClick={onLock}
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-200 text-[11px] font-semibold border border-red-800/70 transition-colors cursor-pointer"
              title="Lock SOP Studio & Sign Out"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Lock</span>
            </button>
          </div>
        </div>

        {/* Mobile & Tablet View Mode Bar (< lg) */}
        <div className="grid grid-cols-4 lg:hidden border-t border-slate-800 px-2 py-1.5 gap-1 bg-[#1A2029]">
          {(
            [
              { id: 'editor', label: 'SOP Editor' },
              { id: 'preview', label: 'A4 Preview' },
              { id: 'guide', label: 'User Guide' },
              { id: 'runner', label: 'Checklist' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => setViewMode(m.id)}
              className={`px-2 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap text-center cursor-pointer transition-colors ${
                viewMode === m.id ? 'bg-[#FF8400] text-white shadow-xs' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      {/* ========================================================= */}
      {/* MAIN STUDIO BODY (Hidden on Print — Dedicated Print Container below) */}
      {/* ========================================================= */}
      <div className="no-print relative flex-1 flex overflow-hidden min-h-0">
        {/* Mobile & Tablet Backdrop when Slide-Over SOP Drawer is Open */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-black/55 backdrop-blur-[1px] z-40 lg:hidden transition-opacity duration-300 ${
            sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          aria-hidden="true"
        />

        {/* LEFT SIDEBAR: SMOOTH SLIDING SOP LIBRARY (Mobile/Tablet Drawer + Desktop/TV Slide) */}
        <aside
          className={`sidebar-slide fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[320px] lg:static lg:z-auto lg:max-w-none bg-[#1B212B] text-slate-200 flex flex-col border-slate-800 overflow-hidden shrink-0 ${
            sidebarOpen
              ? 'translate-x-0 opacity-100 border-r lg:w-72 xl:w-80 2xl:w-[340px] 3xl:w-[380px]'
              : '-translate-x-full opacity-0 border-r-0 pointer-events-none lg:w-0'
          }`}
        >
          <div className="w-[85vw] max-w-[320px] lg:w-72 xl:w-80 2xl:w-[340px] 3xl:w-[380px] flex flex-col h-full shrink-0">
            <div className="p-3.5 border-b border-slate-800 space-y-2.5">
              <button
                onClick={handleCreateNew}
                className="w-full py-2.5 px-3 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create New Robot SOP
              </button>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search AMR, LiDAR, Cobot, Doc ID..."
                  className="w-full rounded-md bg-[#14181F] border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#FF8400] focus:outline-none"
                />
              </div>
            </div>

            <div className="px-3.5 pt-3 pb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>SOP Library ({filteredDocs.length})</span>
              <div className="flex items-center gap-2">
                <span className="text-[#FF8400]">ISO 3691-4</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-[#FF8400] text-slate-300 hover:text-white text-[9.5px] font-bold transition-colors cursor-pointer"
                  title="Hide SOP Library Sidebar"
                >
                  <PanelLeftClose className="w-3 h-3" />
                  Hide
                </button>
              </div>
            </div>

            {/* SOP Cards List */}
            <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1.5">
              {filteredDocs.map((doc) => {
                const isActive = doc.id === activeDoc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      setActiveId(doc.id);
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setSidebarOpen(false);
                      }
                    }}
                    className={`group rounded-lg p-2.5 border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#262F3D] border-[#FF8400] shadow-sm'
                        : 'bg-[#14181F]/60 border-slate-800 hover:border-slate-700 hover:bg-[#222A36]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          isActive ? 'text-[#FF8400]' : 'text-slate-400'
                        }`}
                      >
                        {doc.docNumber}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                            doc.status === 'Approved'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : doc.status === 'In Review'
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {doc.revision}
                        </span>
                        <button
                          onClick={(e) => handleDuplicate(doc, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-white transition-opacity cursor-pointer"
                          title="Duplicate SOP"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {docs.length > 1 && (
                          <button
                            onClick={(e) => handleDelete(doc.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-400 transition-opacity cursor-pointer"
                            title="Delete SOP"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-white mt-1 line-clamp-2 leading-snug">
                      {doc.title}
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Bot className="w-3 h-3 text-[#FF8400] shrink-0" />
                        <span className="truncate">{doc.robotCategory}</span>
                      </span>
                      <span className="font-mono shrink-0 ml-2">{doc.steps.length} steps</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sidebar Footer */}
            <div className="p-3 border-t border-slate-800 flex items-center justify-between bg-[#14181F]">
              <div className="text-[10px] text-slate-400">
                5 Built-in Robotics Templates
              </div>
              <button
                onClick={handleRestoreDefaults}
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-400 hover:text-[#FF8400] transition-colors cursor-pointer"
                title="Restore built-in GreyOrange AMR & Robot SOP templates"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN WORKSPACE PANELS */}
        <main className="flex-1 flex overflow-hidden min-w-0">
          {viewMode === 'runner' ? (
            <div className="flex-1 overflow-y-auto bg-[#EEF1F6]">
              <FieldRunnerView key={activeDoc.id} sop={activeDoc} />
            </div>
          ) : viewMode === 'guide' ? (
            <UserGuideStudio
              key={activeDoc.id}
              sop={activeDoc}
              guide={activeGuide}
              fontScale={fontScale}
              onChangeFontScale={setFontScale}
              onChangeGuide={handleUpdateActiveGuide}
              onChangeSop={handleUpdateActiveDoc}
            />
          ) : (
            <>
              {/* Editor Pane */}
              {(viewMode === 'split' || viewMode === 'editor') && (
                <div
                  className={
                    viewMode === 'split'
                      ? 'w-full lg:w-[45%] xl:w-[43%] 2xl:w-[40%] 3xl:w-[36%] h-full overflow-hidden'
                      : 'w-full max-w-4xl 3xl:max-w-6xl mx-auto h-full overflow-hidden shadow-sm'
                  }
                >
                  <SOPEditor sop={activeDoc} onChange={handleUpdateActiveDoc} />
                </div>
              )}

              {/* Live A4 Preview Pane */}
              {(viewMode === 'split' || viewMode === 'preview') && (
                <div
                  className={`${
                    viewMode === 'split'
                      ? 'hidden lg:flex lg:w-[55%] xl:w-[57%] 2xl:w-[60%] 3xl:w-[64%]'
                      : 'flex w-full'
                  } flex-col h-full bg-[#DCE2EC] overflow-hidden`}
                >
                  {/* Preview Font Size & Zoom Bar */}
                  <div className="min-h-10 py-1 bg-[#E6EBF3] border-b border-slate-300 px-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                    <div className="flex items-center gap-2 text-slate-600 truncate min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span className="font-semibold text-[11px] truncate">
                        Live ISO A4 Preview — {activeDoc.docNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      {/* Document Font Size Control */}
                      <div
                        className="flex items-center gap-1 bg-white border border-slate-300 rounded px-1.5 py-0.5"
                        title="Adjust Document Font Size (applies to Preview, Print/PDF, Word & HTML)"
                      >
                        <Type className="w-3 h-3 text-[#FF8400]" />
                        <button
                          onClick={() => setFontScale((s) => Math.max(80, s - 5))}
                          className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
                          title="Decrease Font Size"
                        >
                          A-
                        </button>
                        <button
                          onClick={() => setFontScale(100)}
                          className="font-mono text-[10px] font-bold text-[#14181F] w-9 text-center hover:text-[#FF8400] cursor-pointer"
                          title="Reset Font Size to 100%"
                        >
                          {fontScale}%
                        </button>
                        <button
                          onClick={() => setFontScale((s) => Math.min(135, s + 5))}
                          className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
                          title="Increase Font Size"
                        >
                          A+
                        </button>
                      </div>

                      {/* Page Zoom Control */}
                      <div className="flex items-center gap-1 border-l border-slate-300 pl-2 sm:pl-2.5">
                        <button
                          onClick={() => setPreviewZoom((z) => Math.max(35, z - 10))}
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                          title="Zoom Out"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-[11px] font-bold text-slate-700 w-10 text-center">
                          {previewZoom}%
                        </span>
                        <button
                          onClick={() => setPreviewZoom((z) => Math.min(150, z + 10))}
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                          title="Zoom In"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Scrollable Scaled A4 Viewport (Auto-fits Mobile, Tablet, Desktop & TV) */}
                  <div ref={sopPreviewViewportRef} className="flex-1 overflow-auto p-3 sm:p-5 lg:p-6">
                    <div
                      className="mx-auto"
                      style={{
                        width: `calc(210mm * ${previewZoom / 100})`,
                      }}
                    >
                      <div
                        style={{
                          transform: `scale(${previewZoom / 100})`,
                          transformOrigin: 'top left',
                          width: '210mm',
                        }}
                      >
                        <SOPDocumentPreview sop={activeDoc} fontScale={fontScale} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ========================================================= */}
      {/* PROTECTED BOTTOM ATTRIBUTION BAR (Hidden on Print — Doc has its own) */}
      {/* ========================================================= */}
      <div className="no-print shrink-0">
        <ProtectedAttribution variant="app-bottom" />
      </div>

      {/* ========================================================= */}
      {/* DEDICATED PRINT-ONLY A4 SHEET (Prints User Guide in Guide mode, SOP otherwise) */}
      {/* ========================================================= */}
      <div className="hidden print-only-container">
        {viewMode === 'guide' ? (
          <UserGuidePreview sop={activeDoc} guide={activeGuide} fontScale={fontScale} />
        ) : (
          <SOPDocumentPreview sop={activeDoc} fontScale={fontScale} />
        )}
      </div>
    </div>
  );
}
