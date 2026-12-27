import { useState, useEffect, useCallback } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  Download,
  Trash2,
  Link2,
  Plus,
  Search,
  ExternalLink,
  AlertCircle,
  X,
  HardDrive,
} from 'lucide-react';
import { COPY, type Lang } from '../lib/i18n';
import {
  ALL_TAB_KEYS,
  deleteSheetRow,
  extractSpreadsheetIdFromInput,
  fetchTabRows,
  GoogleApiError,
  TAB_SCHEMAS,
  type LogTabKey,
  type LogbookSpreadsheet,
} from '../lib/googleSheets';
import { deleteLocalRow, exportRowsToCsv, getLocalRows } from '../lib/localLogs';
import { ConfirmModal } from './ConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleLogsViewProps {
  lang: Lang;
  accessToken: string | null;
  spreadsheet: LogbookSpreadsheet | null;
  refreshSignal: number;
  isLoggingIn: boolean;
  onGoogleSignIn: () => void;
  onAuthExpired: () => void;
  onLinkExistingSheet: (spreadsheetId: string) => Promise<void>;
  onCreateNewWorkbook: () => Promise<void>;
}

const TAB_LABELS: Record<LogTabKey, { ms: string; en: string }> = {
  Duty_CheckIn: { ms: 'Mula Tugas', en: 'Check-In' },
  Ocean_Watch: { ms: 'Pantauan Laut', en: 'Ocean Watch' },
  Incident_Reports: { ms: 'Insiden', en: 'Incidents' },
  Hotel_Duties: { ms: 'Tugas Hotel', en: 'Hotel Duties' },
  Shift_Handover: { ms: 'Serah Tugas', en: 'Handover' },
  License_Renewals: { ms: 'Lesen & Pro', en: 'Renewals' },
};

export function GoogleLogsView({
  lang,
  accessToken,
  spreadsheet,
  refreshSignal,
  isLoggingIn,
  onGoogleSignIn,
  onAuthExpired,
  onLinkExistingSheet,
  onCreateNewWorkbook,
}: GoogleLogsViewProps) {
  const t = COPY[lang];
  const isGoogleConnected = Boolean(accessToken && spreadsheet);

  const [activeTab, setActiveTab] = useState<LogTabKey>('Duty_CheckIn');
  const [headers, setHeaders] = useState<string[]>(TAB_SCHEMAS.Duty_CheckIn);
  const [rows, setRows] = useState<string[][]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [pendingDeleteRow, setPendingDeleteRow] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [isLinking, setIsLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const loadRows = useCallback(async () => {
    setErrorMsg(null);
    if (accessToken && spreadsheet) {
      setIsLoading(true);
      try {
        const result = await fetchTabRows(
          accessToken,
          spreadsheet.spreadsheetId,
          activeTab
        );
        setHeaders(
          result.headers.length > 0 ? result.headers : TAB_SCHEMAS[activeTab]
        );
        setRows(result.rows);
      } catch (err) {
        if (err instanceof GoogleApiError && err.status === 401) {
          onAuthExpired();
          return;
        }
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    } else {
      setHeaders(TAB_SCHEMAS[activeTab]);
      setRows(getLocalRows(activeTab));
      setIsLoading(false);
    }
  }, [accessToken, spreadsheet, activeTab, onAuthExpired]);

  useEffect(() => {
    loadRows();
  }, [loadRows, refreshSignal]);

  const filteredEntries = rows
    .map((cells, idx) => ({ cells, originalIndex: idx, rowNumberOneBased: idx + 2 }))
    .filter(({ cells }) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return cells.some((cell) => String(cell ?? '').toLowerCase().includes(q));
    })
    .reverse();

  const handleExportCsv = () => {
    exportRowsToCsv(activeTab, headers, rows);
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteRow === null) return;

    if (accessToken && spreadsheet) {
      const sheetMeta = spreadsheet.tabs.find((tab) => tab.title === activeTab);
      if (!sheetMeta) {
        setPendingDeleteRow(null);
        return;
      }
      setIsDeleting(true);
      try {
        await deleteSheetRow(
          accessToken,
          spreadsheet.spreadsheetId,
          sheetMeta.sheetId,
          pendingDeleteRow
        );
        setPendingDeleteRow(null);
        await loadRows();
      } catch (err) {
        if (err instanceof GoogleApiError && err.status === 401) {
          onAuthExpired();
          return;
        }
        setErrorMsg(err instanceof Error ? err.message : 'Delete failed');
        setPendingDeleteRow(null);
      } finally {
        setIsDeleting(false);
      }
    } else {
      // pendingDeleteRow stores originalIndex for local mode
      deleteLocalRow(activeTab, pendingDeleteRow);
      setPendingDeleteRow(null);
      loadRows();
    }
  };

  const handleConfirmNewWorkbook = async () => {
    setIsCreatingNew(true);
    try {
      await onCreateNewWorkbook();
      setConfirmNewOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Creation failed');
      setConfirmNewOpen(false);
    } finally {
      setIsCreatingNew(false);
    }
  };

  const handleLinkSubmit = async () => {
    const id = extractSpreadsheetIdFromInput(linkInput);
    if (!id) return;
    setIsLinking(true);
    setLinkError(null);
    try {
      await onLinkExistingSheet(id);
      setLinkModalOpen(false);
      setLinkInput('');
    } catch (err) {
      setLinkError(
        err instanceof Error
          ? err.message
          : 'Could not open this Google Sheet. Check permissions and ID.'
      );
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Band */}
      <div className="rounded-xl bg-[#082947] p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
              {isGoogleConnected ? (
                <>
                  <FileSpreadsheet className="h-4 w-4 shrink-0" />
                  <span className="truncate">{spreadsheet?.title}</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-4 w-4 shrink-0" />
                  <span>
                    {lang === 'ms'
                      ? 'Simpanan Peranti (Percuma · Tanpa Pelayan)'
                      : 'Local Device Logs (Free · No Server Needed)'}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight">
              {isGoogleConnected
                ? t.logsTitle
                : lang === 'ms'
                ? 'Rekod Tugas & Muat Turun CSV'
                : 'Duty Records & CSV Export'}
            </h2>
            <p className="mt-1 text-sm text-[#C9DEEE]">
              {isGoogleConnected
                ? t.logsDesc
                : lang === 'ms'
                ? 'Rekod percuma disimpan terus pada peranti anda & boleh dieksport ke CSV. Sambung Google Sheets jika anda mahu simpanan awan automatik.'
                : 'Free records save directly on your device with instant CSV export. Connect Google Sheets anytime for automatic cloud sync.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isGoogleConnected && spreadsheet ? (
              <>
                <a
                  href={spreadsheet.spreadsheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.openSheet}
                </a>
                <button
                  type="button"
                  onClick={() => setLinkModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {t.linkSheetBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNewOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.newWorkbookBtn}
                </button>
              </>
            ) : (
              <GoogleSignInButton
                label={
                  lang === 'ms'
                    ? 'Sambung Google Sheets'
                    : 'Connect Google Sheets'
                }
                loadingLabel={t.signingInBtn}
                isLoading={isLoggingIn}
                onClick={onGoogleSignIn}
              />
            )}
          </div>
        </div>
      </div>

      {/* Controls & Tab Switcher */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {ALL_TAB_KEYS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setSearchQuery('');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#0E4D7B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0A2540]'
                }`}
              >
                {TAB_LABELS[tab][lang]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-60 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPh}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
              />
            </div>

            <button
              type="button"
              onClick={loadRows}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              {t.refreshBtn}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={rows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {t.exportCsvBtn}
            </button>
          </div>
        </div>

        {/* Metadata line */}
        <div className="px-5 py-2.5 border-b border-slate-100 bg-[#F7FAFC] text-xs text-slate-500 flex items-center justify-between gap-4">
          <div className="font-mono tabular-nums">
            {activeTab}
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            {filteredEntries.length} {t.rowsCount}
          </div>
          <span className="font-mono truncate max-w-[260px]">
            {isGoogleConnected && spreadsheet
              ? `Sheet ID: ${spreadsheet.spreadsheetId}`
              : lang === 'ms'
              ? 'Mod: Simpanan Pelayar Tempatan'
              : 'Mode: Local Browser Storage'}
          </span>
        </div>

        {/* Error state */}
        {errorMsg && (
          <div className="m-5 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="p-5 space-y-3" aria-label={t.loadingLogs}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-10 w-full animate-pulse rounded-md bg-slate-100"
              />
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <FileSpreadsheet className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-[#0A2540]">
              {t.emptyLogsTitle}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {t.emptyLogsDesc}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  {headers.map((header, i) => (
                    <th
                      key={`${header}-${i}`}
                      className="px-4 py-3 text-xs font-semibold text-[#0B3A63] whitespace-nowrap"
                    >
                      {header.replace(/_/g, ' ')}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-xs font-semibold text-[#0B3A63] text-right whitespace-nowrap sticky right-0 bg-slate-50/95">
                    {lang === 'ms' ? 'Tindakan' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredEntries.map(({ cells, originalIndex, rowNumberOneBased }) => (
                  <tr
                    key={isGoogleConnected ? rowNumberOneBased : originalIndex}
                    className="hover:bg-[#F2F8FC] transition-colors"
                  >
                    {headers.map((_, i) => (
                      <td
                        key={i}
                        className={`px-4 py-3 max-w-[260px] truncate text-slate-700 ${
                          i === 0 ? 'font-mono tabular-nums text-slate-500' : ''
                        }`}
                        title={cells[i] ?? ''}
                      >
                        {cells[i] || '—'}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right whitespace-nowrap sticky right-0 bg-white/95">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDeleteRow(
                            isGoogleConnected ? rowNumberOneBased : originalIndex
                          )
                        }
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                        title={t.deleteBtn}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.deleteBtn}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={pendingDeleteRow !== null}
        title={
          isGoogleConnected
            ? t.confirmDeleteTitle
            : lang === 'ms'
            ? 'Padam Rekod dari Peranti?'
            : 'Delete Record from Device?'
        }
        description={
          isGoogleConnected
            ? `${t.confirmDeleteDesc} (${activeTab} · #${pendingDeleteRow})`
            : lang === 'ms'
            ? 'Baris ini akan dipadam daripada simpanan pelayar anda.'
            : 'This row will be removed from your local browser storage.'
        }
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancel}
        destructive
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteRow(null)}
      />

      {/* Confirm New Workbook Modal */}
      <ConfirmModal
        open={confirmNewOpen}
        title={t.confirmNewBookTitle}
        description={t.confirmNewBookDesc}
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        isBusy={isCreatingNew}
        onConfirm={handleConfirmNewWorkbook}
        onCancel={() => setConfirmNewOpen(false)}
      />

      {/* Link Existing Sheet Modal */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#051B2E]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0A2540]">
                  {t.linkSheetTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{t.linkSheetDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder={t.linkSheetPh}
              className="mt-4 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
            {linkError && (
              <p className="mt-2 text-xs text-red-600">{linkError}</p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={isLinking || !linkInput.trim()}
                onClick={handleLinkSubmit}
                className="rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60"
              >
                {isLinking ? '…' : t.linkSheetSubmit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
