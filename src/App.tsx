/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  UserCheck,
  Waves,
  ShieldAlert,
  Anchor,
  ClipboardCheck,
  FileSpreadsheet,
  BookOpen,
  Globe,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Loader2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './lib/googleAuth';
import {
  appendLogRow,
  createLogbookSpreadsheet,
  ensureLogbookTabsAndHeaders,
  findOrCreateLogbookSpreadsheet,
  getSpreadsheetMetadata,
  GoogleApiError,
  type LogTabKey,
  type LogbookSpreadsheet,
} from './lib/googleSheets';
import { appendLocalRow } from './lib/localLogs';
import { ASSETS } from './lib/assets';
import { COPY, type ActiveDutyContext, type Lang } from './lib/i18n';
import { DutyCheckInView } from './components/DutyCheckInView';
import { OceanWatchView } from './components/OceanWatchView';
import { GoogleLogsView } from './components/GoogleLogsView';
import { SopAndLicenseView } from './components/SopAndLicenseView';
import { UpgradeGate } from './components/UpgradeGate';
import { SafeImage } from './components/SafeImage';

type ViewId =
  | 'checkin'
  | 'ocean'
  | 'incident'
  | 'hotel'
  | 'handover'
  | 'logs'
  | 'sop';

const SHEET_ID_STORAGE_KEY = 'siagalaut_preferred_sheet_id';
const LANG_STORAGE_KEY = 'siagalaut_lang';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ms';
    } catch {
      return 'ms';
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [spreadsheet, setSpreadsheet] = useState<LogbookSpreadsheet | null>(
    null
  );
  const [isProvisioningSheet, setIsProvisioningSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ViewId>('checkin');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDuty, setActiveDuty] = useState<ActiveDutyContext | null>(null);
  const [logsRefreshSignal, setLogsRefreshSignal] = useState(0);

  const t = COPY[lang];
  const isGoogleConnected = Boolean(token && spreadsheet);

  const handleToggleLang = () => {
    setLang((prev) => {
      const next = prev === 'ms' ? 'en' : 'ms';
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // ignore storage restrictions
      }
      document.documentElement.lang = next;
      return next;
    });
  };

  const handleAuthExpired = useCallback(() => {
    clearAccessToken();
    setToken(null);
    setSpreadsheet(null);
    setAuthNotice(COPY[lang].reauthNeeded);
  }, [lang]);

  const bootstrapSpreadsheet = useCallback(
    async (accessToken: string) => {
      setIsProvisioningSheet(true);
      setSheetError(null);
      try {
        let preferredId: string | null = null;
        try {
          preferredId = localStorage.getItem(SHEET_ID_STORAGE_KEY);
        } catch {
          preferredId = null;
        }
        const sheet = await findOrCreateLogbookSpreadsheet(
          accessToken,
          preferredId
        );
        setSpreadsheet(sheet);
        try {
          localStorage.setItem(SHEET_ID_STORAGE_KEY, sheet.spreadsheetId);
        } catch {
          // ignore
        }
      } catch (err) {
        if (err instanceof GoogleApiError && err.status === 401) {
          handleAuthExpired();
          return;
        }
        setSheetError(
          err instanceof Error
            ? err.message
            : 'Unable to initialize Google Sheets logbook.'
        );
      } finally {
        setIsProvisioningSheet(false);
      }
    },
    [handleAuthExpired]
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setSpreadsheet(null);
      }
    );
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        await bootstrapSpreadsheet(result.accessToken);
      }
    } catch {
      setAuthNotice(t.signInError);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setSpreadsheet(null);
    setMobileMenuOpen(false);
  };

  // Saves directly to Google Sheets when connected, otherwise saves locally in browser (Free mode)
  const handleAppendRow = useCallback(
    async (
      tab: LogTabKey,
      values: (string | number)[]
    ): Promise<'google' | 'local'> => {
      if (token && spreadsheet) {
        try {
          await appendLogRow(token, spreadsheet.spreadsheetId, tab, values);
          setLogsRefreshSignal((n) => n + 1);
          return 'google';
        } catch (err) {
          if (err instanceof GoogleApiError && err.status === 401) {
            handleAuthExpired();
          }
          // Save locally so user never loses entered data
          appendLocalRow(tab, values);
          setLogsRefreshSignal((n) => n + 1);
          throw err;
        }
      }

      appendLocalRow(tab, values);
      setLogsRefreshSignal((n) => n + 1);
      return 'local';
    },
    [token, spreadsheet, handleAuthExpired]
  );

  const handleLinkExistingSheet = useCallback(
    async (sheetId: string) => {
      if (!token) {
        handleAuthExpired();
        return;
      }
      const meta = await getSpreadsheetMetadata(token, sheetId);
      const ensured = await ensureLogbookTabsAndHeaders(token, meta);
      setSpreadsheet(ensured);
      try {
        localStorage.setItem(SHEET_ID_STORAGE_KEY, ensured.spreadsheetId);
      } catch {
        // ignore
      }
      setLogsRefreshSignal((n) => n + 1);
    },
    [token, handleAuthExpired]
  );

  const handleCreateNewWorkbook = useCallback(async () => {
    if (!token) {
      handleAuthExpired();
      return;
    }
    const stamped = `SiagaLaut Lifeguard Logbook (${new Date()
      .toISOString()
      .slice(0, 10)})`;
    const created = await createLogbookSpreadsheet(token, stamped);
    setSpreadsheet(created);
    try {
      localStorage.setItem(SHEET_ID_STORAGE_KEY, created.spreadsheetId);
    } catch {
      // ignore
    }
    setLogsRefreshSignal((n) => n + 1);
  }, [token, handleAuthExpired]);

  const navItems: Array<{
    id: ViewId;
    label: string;
    icon: typeof UserCheck;
    isPro?: boolean;
  }> = [
    { id: 'checkin', label: t.nav.checkin, icon: UserCheck },
    { id: 'ocean', label: t.nav.ocean, icon: Waves },
    { id: 'incident', label: t.nav.incident, icon: ShieldAlert, isPro: true },
    { id: 'hotel', label: t.nav.hotel, icon: Anchor, isPro: true },
    { id: 'handover', label: t.nav.handover, icon: ClipboardCheck, isPro: true },
    {
      id: 'logs',
      label: isGoogleConnected
        ? t.nav.logs
        : lang === 'ms'
        ? 'Rekod & CSV'
        : 'Logs & CSV',
      icon: FileSpreadsheet,
    },
    { id: 'sop', label: t.nav.sop, icon: BookOpen },
  ];

  const handleNavClick = (id: ViewId) => {
    setActiveView(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen workspace-ocean-bg flex text-[#0A2540]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#051B2E]/60 lg:hidden no-print"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Ocean-Navy Navigation Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#062038] text-white transition-transform duration-200 lg:static lg:translate-x-0 no-print ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F97316] text-white">
              <Waves className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap truncate">
              Life Guard App
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Duty / Tier Context */}
        <div className="mx-4 mt-4 rounded-lg bg-white/8 px-3.5 py-3 border border-white/10">
          <p className="text-[11px] font-semibold text-[#FDBA74]">
            {activeDuty
              ? t.activeDutyLabel
              : lang === 'ms'
              ? 'Mod Percuma · RM 0'
              : 'Free Mode · RM 0'}
          </p>
          {activeDuty ? (
            <div className="mt-1 space-y-0.5">
              <p className="text-sm font-bold text-white truncate">
                {activeDuty.lifeguardName}
              </p>
              <p className="text-xs text-[#B9D2E5] truncate">
                {activeDuty.station} · {activeDuty.licenseType}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs text-[#A8C4DA] leading-snug">
              {user?.email ||
                (lang === 'ms'
                  ? 'Rekod disimpan di peranti. Langgan Pro untuk akses penuh.'
                  : 'Logs saved on device. Upgrade for full operations.')}
            </p>
          )}
        </div>

        {/* Nav Links */}
        <nav className="mt-5 flex-1 space-y-1 px-3 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#EA580C] text-white font-semibold'
                    : 'text-[#C9DEEE] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.isPro && (
                  <Lock
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-white/90' : 'text-[#FDBA74]/80'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility Zone */}
        <div className="border-t border-white/10 p-4 space-y-2.5">
          {spreadsheet ? (
            <a
              href={spreadsheet.spreadsheetUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/18 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                <span className="truncate">{t.openSheet}</span>
              </span>
              <ExternalLink className="h-3 w-3 shrink-0 text-white/60" />
            </a>
          ) : (
            <button
              type="button"
              disabled={isLoggingIn}
              onClick={handleLogin}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/18 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
              {isLoggingIn
                ? t.signingInBtn
                : lang === 'ms'
                ? 'Sambung Google Sheets'
                : 'Link Google Sheets'}
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLang}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#D7E6F2] hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'ms' ? 'EN' : 'BM'}
            </button>
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#D7E6F2] hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.signOut}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#0A2540] hover:bg-slate-50 lg:hidden shrink-0"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#0A2540] truncate">
                {activeView === 'logs' && !isGoogleConnected
                  ? lang === 'ms'
                    ? 'Rekod & CSV'
                    : 'Logs & CSV'
                  : t.nav[activeView]}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                {t.navSubtitle[activeView]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('sop')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap"
            >
              {lang === 'ms' ? 'Naik Taraf Pro' : 'Upgrade Pro'}
            </button>
            <button
              type="button"
              onClick={handleToggleLang}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#082947] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B3A63] transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'ms' ? 'EN' : 'BM'}
            </button>
          </div>
        </header>

        {/* Auth / Sheet Notice Banners */}
        {authNotice && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-5 flex items-center gap-2.5 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3 text-sm text-[#9A3412]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>{authNotice}</span>
          </div>
        )}

        {isProvisioningSheet && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-5 flex items-center gap-3 rounded-xl border border-[#0E4D7B]/20 bg-[#E3F2FB] px-4 py-3 text-sm text-[#082947]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0E4D7B] shrink-0" />
            <span>{t.connectingSheet}</span>
          </div>
        )}

        {sheetError && token && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{sheetError}</span>
            </div>
            <button
              type="button"
              onClick={() => bootstrapSpreadsheet(token)}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0"
            >
              {lang === 'ms' ? 'Cuba Semula' : 'Retry'}
            </button>
          </div>
        )}

        {/* Active View Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
          {activeView === 'checkin' && (
            <DutyCheckInView
              lang={lang}
              userEmail={user?.email || ''}
              userDisplayName={user?.displayName || ''}
              activeDuty={activeDuty}
              isGoogleConnected={isGoogleConnected}
              onUpdateActiveDuty={setActiveDuty}
              onAppendRow={handleAppendRow}
              onNavigateToSop={() => handleNavClick('sop')}
            />
          )}

          {activeView === 'ocean' && (
            <OceanWatchView
              lang={lang}
              activeDuty={activeDuty}
              isGoogleConnected={isGoogleConnected}
              onAppendRow={handleAppendRow}
            />
          )}

          {activeView === 'incident' && (
            <div className="space-y-6">
              {/* Free Quick EAP Emergency Safety Guide stays accessible to everyone */}
              <div className="rounded-xl bg-[#082947] p-6 text-white">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA580C]">
                    <ShieldAlert className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#FDBA74]">
                      {lang === 'ms'
                        ? 'Panduan Kecemasan Percuma'
                        : 'Free Emergency Reference'}
                    </p>
                    <h2 className="font-display text-2xl font-bold tracking-tight">
                      {t.eapTitle}
                    </h2>
                  </div>
                </div>
                <ol className="mt-5 grid grid-cols-1 gap-3 border-t border-white/15 pt-4 md:grid-cols-2 lg:grid-cols-4">
                  {t.eapSteps.map((step, idx) => (
                    <li
                      key={idx}
                      className="text-xs leading-relaxed text-[#D7E6F2]"
                    >
                      <span className="font-mono font-bold text-[#F97316] mr-1.5">
                        0{idx + 1}.
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <UpgradeGate
                lang={lang}
                title={t.incidentHeroTitle}
                description={t.incidentHeroDesc}
                highlights={
                  lang === 'ms'
                    ? [
                        'No. rujukan laporan insiden automatik',
                        'Rekod butiran mangsa, saksi & rawatan First Aid/CPR',
                        'Status panggilan doktor hotel / EMS 999',
                        'Arkib kekal dalam Google Sheets & laporan rasmi',
                      ]
                    : [
                        'Automatic incident report reference numbering',
                        'Victim, witness & First Aid/CPR documentation',
                        'Hotel doctor / EMS 999 escalation tracking',
                        'Permanent Google Sheets archive for audits',
                      ]
                }
                onGoToUpgrade={() => handleNavClick('sop')}
              />
            </div>
          )}

          {activeView === 'hotel' && (
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-xl border border-[#0B3A63]/20 bg-[#082947] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="p-6 lg:p-8 lg:col-span-7 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
                    <Anchor className="h-4 w-4" />
                    <span>
                      {lang === 'ms'
                        ? 'Water Sports & Kebudayaan Resort'
                        : 'Resort Water Sports & Culture'}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {t.hotelHeroTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C9DEEE]">
                    {t.hotelHeroDesc}
                  </p>
                </div>
                <div className="lg:col-span-5 relative min-h-[180px]">
                  <SafeImage
                    src={ASSETS.waterSports}
                    alt="Resort beachfront water sports station with kayaks and orange life jackets"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#082947]/80 via-[#082947]/10 to-transparent lg:block hidden" />
                </div>
              </div>

              <UpgradeGate
                lang={lang}
                title={
                  lang === 'ms'
                    ? 'Buka Log Tugas Tambahan Hotel (Pro)'
                    : 'Unlock Additional Hotel Duties Log (Pro)'
                }
                description={
                  lang === 'ms'
                    ? 'Rekodkan operasi kayak, SUP, snorkeling, pemakaian jaket keselamatan, borang waiver serta sokongan aktiviti kebudayaan hotel dengan tersusun.'
                    : 'Log kayak, SUP, snorkeling, life vest counts, guest indemnity waivers, and cultural recreation support cleanly.'
                }
                highlights={
                  lang === 'ms'
                    ? [
                        'Log khusus Water Sports & Rekreasi Air',
                        'Log khusus Aktiviti Kebudayaan & Acara Tetamu',
                        'Semakan taklimat keselamatan & borang waiver',
                        'Rekod keadaan & pulangan peralatan selepas aktiviti',
                      ]
                    : [
                        'Dedicated Water Sports & Marine Recreation log',
                        'Dedicated Cultural & Guest Activities log',
                        'Safety briefing & waiver verification checklist',
                        'Post-activity equipment condition tracking',
                      ]
                }
                onGoToUpgrade={() => handleNavClick('sop')}
              />
            </div>
          )}

          {activeView === 'handover' && (
            <div className="space-y-6">
              <UpgradeGate
                lang={lang}
                title={t.handoverHeroTitle}
                description={t.handoverHeroDesc}
                highlights={
                  lang === 'ms'
                    ? [
                        'Senarai semak pulangan tiub, papan, radio & peti First Aid',
                        'Catatan kerosakan peralatan & tugasan tertangguh',
                        'Ramalan laut & cuaca untuk syif akan datang',
                        'Pengesahan masa & nama In-Charge / Penyelia penerima',
                      ]
                    : [
                        'Return checklist for tubes, boards, radios & First Aid',
                        'Equipment defect & pending task tracker',
                        'Sea & weather outlook briefing for incoming shift',
                        'Timestamped In-Charge / Supervisor acknowledgement',
                      ]
                }
                onGoToUpgrade={() => handleNavClick('sop')}
              />
            </div>
          )}

          {activeView === 'logs' && (
            <GoogleLogsView
              lang={lang}
              accessToken={token}
              spreadsheet={spreadsheet}
              refreshSignal={logsRefreshSignal}
              isLoggingIn={isLoggingIn}
              onGoogleSignIn={handleLogin}
              onAuthExpired={handleAuthExpired}
              onLinkExistingSheet={handleLinkExistingSheet}
              onCreateNewWorkbook={handleCreateNewWorkbook}
            />
          )}

          {activeView === 'sop' && (
            <SopAndLicenseView
              lang={lang}
              userEmail={user?.email || ''}
              userDisplayName={user?.displayName || ''}
              activeDuty={activeDuty}
              isGoogleConnected={isGoogleConnected}
              onAppendRow={handleAppendRow}
            />
          )}
        </main>
      </div>
    </div>
  );
}
