import { useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Square,
  AlertCircle,
  UserCheck,
  Waves,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  CHECK_IN_CHECKLIST,
  COPY,
  type ActiveDutyContext,
  type Lang,
} from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';

interface DutyCheckInViewProps {
  lang: Lang;
  userEmail: string;
  userDisplayName: string;
  activeDuty: ActiveDutyContext | null;
  isGoogleConnected: boolean;
  onUpdateActiveDuty: (duty: ActiveDutyContext) => void;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<'google' | 'local'>;
  onNavigateToSop: () => void;
}

export function DutyCheckInView({
  lang,
  userEmail,
  userDisplayName,
  activeDuty,
  isGoogleConnected,
  onUpdateActiveDuty,
  onAppendRow,
  onNavigateToSop,
}: DutyCheckInViewProps) {
  const t = COPY[lang];

  const [name, setName] = useState(
    activeDuty?.lifeguardName || userDisplayName || ''
  );
  const [staffId, setStaffId] = useState(activeDuty?.staffId || '');
  const [licenseType, setLicenseType] = useState(
    activeDuty?.licenseType || 'LSSM'
  );
  const [licenseNo, setLicenseNo] = useState(activeDuty?.licenseNo || '');
  const [licenseExpiry, setLicenseExpiry] = useState(
    activeDuty?.licenseExpiry || ''
  );
  const [shift, setShift] = useState(
    activeDuty?.shift || (lang === 'ms' ? 'Pagi (07:00–15:00)' : 'Morning (07:00–15:00)')
  );
  const [station, setStation] = useState(
    activeDuty?.station || (lang === 'ms' ? 'Pantai & Kawasan Laut' : 'Beach & Ocean Area')
  );
  const [radioChannel, setRadioChannel] = useState(
    activeDuty?.radioChannel || 'CH 1'
  );
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [issueNotes, setIssueNotes] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const includeOcean =
    station.toLowerCase().includes('laut') ||
    station.toLowerCase().includes('ocean') ||
    station.toLowerCase().includes('pantai') ||
    station.toLowerCase().includes('beach') ||
    station.toLowerCase().includes('kedua') ||
    station.toLowerCase().includes('dual');

  const relevantItems = includeOcean
    ? [...CHECK_IN_CHECKLIST.general, ...CHECK_IN_CHECKLIST.ocean]
    : [...CHECK_IN_CHECKLIST.general];

  const checkedCount = relevantItems.filter((item) =>
    checkedIds.has(item.id)
  ).length;

  const isExpiringSoon = (() => {
    if (!licenseExpiry) return false;
    const expiryDate = new Date(licenseExpiry);
    const now = new Date();
    const diffDays =
      (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 60;
  })();

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (group: readonly { id: string }[]) => {
    setCheckedIds((prev) => {
      const allSelected = group.every((item) => prev.has(item.id));
      const next = new Set(prev);
      group.forEach((item) => {
        if (allSelected) next.delete(item.id);
        else next.add(item.id);
      });
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    setFeedback(null);
    const timestamp = new Date().toLocaleString('en-GB', {
      hour12: false,
    });

    const missingLabels = relevantItems
      .filter((item) => !checkedIds.has(item.id))
      .map((item) => (lang === 'ms' ? item.ms : item.en))
      .join('; ');

    const combinedIssue = [issueNotes.trim(), missingLabels ? `Unchecked: ${missingLabels}` : '']
      .filter(Boolean)
      .join(' | ');

    try {
      const mode = await onAppendRow('Duty_CheckIn', [
        timestamp,
        userEmail || 'Local (Free)',
        name.trim(),
        staffId.trim(),
        licenseType,
        licenseNo.trim(),
        licenseExpiry,
        shift,
        station,
        radioChannel.trim(),
        checkedCount,
        relevantItems.length,
        combinedIssue || 'None',
        remarks.trim(),
      ]);

      onUpdateActiveDuty({
        lifeguardName: name.trim(),
        staffId: staffId.trim(),
        licenseType,
        licenseNo: licenseNo.trim(),
        licenseExpiry,
        shift,
        station,
        radioChannel: radioChannel.trim(),
      });

      const savedDest =
        mode === 'google' || isGoogleConnected
          ? 'Google Sheets'
          : lang === 'ms'
          ? 'Rekod Peranti (Percuma)'
          : 'Device Logs (Free)';

      setFeedback({
        type: 'success',
        text: `${
          lang === 'ms' ? 'Berjaya disimpan ke' : 'Successfully saved to'
        } ${savedDest} (Duty_CheckIn · ${timestamp})`,
      });
      setIssueNotes('');
      setRemarks('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: `${t.saveErrorPrefix} ${
          err instanceof Error ? err.message : 'Unknown error'
        }`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Intro band */}
      <div className="rounded-xl bg-[#082947] p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {t.checkinHeroTitle}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#C9DEEE]">
              {t.checkinHeroDesc}
            </p>
          </div>
          <div className="font-mono text-sm tabular-nums text-[#FDBA74] shrink-0">
            {checkedCount} / {relevantItems.length} {t.checkedCount}
          </div>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full bg-[#F97316] transition-transform duration-200 origin-left"
            style={{
              transform: `scaleX(${
                relevantItems.length > 0 ? checkedCount / relevantItems.length : 0
              })`,
            }}
          />
        </div>
      </div>

      {/* Personal Details */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <UserCheck className="h-5 w-5 text-[#0E4D7B]" />
          <h3 className="font-display text-lg font-bold text-[#0A2540]">
            {t.secPersonal}
          </h3>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.fullName} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.fullNamePh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.staffId}
            </label>
            <input
              type="text"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder={t.staffIdPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.radioChannel}
            </label>
            <input
              type="text"
              value={radioChannel}
              onChange={(e) => setRadioChannel(e.target.value)}
              placeholder="CH 1"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.licenseType}
            </label>
            <select
              value={licenseType}
              onChange={(e) => setLicenseType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value="LSSM">LSSM (Life Saving Society Malaysia)</option>
              <option value="SSI Lifeguard">SSI Lifeguard</option>
              <option value="LSSM + SSI">LSSM + SSI Lifeguard</option>
              <option value="Bronze Medallion">Bronze Medallion / Pool</option>
              <option value="In Training">
                {lang === 'ms' ? 'Dalam Latihan / Pelatih' : 'In Training / Trainee'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.licenseNo}
            </label>
            <input
              type="text"
              value={licenseNo}
              onChange={(e) => setLicenseNo(e.target.value)}
              placeholder={t.licenseNoPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.licenseExpiry}
            </label>
            <input
              type="date"
              value={licenseExpiry}
              onChange={(e) => setLicenseExpiry(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.shift}
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Pagi (07:00–15:00)' : 'Morning (07:00–15:00)'}>
                {lang === 'ms' ? 'Pagi (07:00–15:00)' : 'Morning (07:00–15:00)'}
              </option>
              <option value={lang === 'ms' ? 'Petang (11:00–19:00)' : 'Afternoon (11:00–19:00)'}>
                {lang === 'ms' ? 'Petang (11:00–19:00)' : 'Afternoon (11:00–19:00)'}
              </option>
              <option value={lang === 'ms' ? 'Lewat Petang (15:00–23:00)' : 'Evening (15:00–23:00)'}>
                {lang === 'ms' ? 'Lewat Petang (15:00–23:00)' : 'Evening (15:00–23:00)'}
              </option>
              <option value={lang === 'ms' ? 'Syif Penuh' : 'Full Day Shift'}>
                {lang === 'ms' ? 'Syif Penuh' : 'Full Day Shift'}
              </option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.station}
            </label>
            <select
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Pantai & Kawasan Laut' : 'Beach & Ocean Area'}>
                {lang === 'ms' ? 'Pantai & Kawasan Laut' : 'Beach & Ocean Area'}
              </option>
              <option value={lang === 'ms' ? 'Kedua-dua (Kolam & Pantai/Laut)' : 'Dual (Pool & Beach/Ocean)'}>
                {lang === 'ms' ? 'Kedua-dua (Kolam & Pantai/Laut)' : 'Dual (Pool & Beach/Ocean)'}
              </option>
              <option value={lang === 'ms' ? 'Kolam Renang Hotel' : 'Hotel Swimming Pool'}>
                {lang === 'ms' ? 'Kolam Renang Hotel' : 'Hotel Swimming Pool'}
              </option>
              <option value={lang === 'ms' ? 'Stesen Water Sports' : 'Water Sports Station'}>
                {lang === 'ms' ? 'Stesen Water Sports' : 'Water Sports Station'}
              </option>
            </select>
          </div>
        </div>

        {isExpiringSoon && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3 text-sm text-[#9A3412]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#EA580C]" />
              <span>{t.expiryWarning}</span>
            </div>
            <button
              type="button"
              onClick={onNavigateToSop}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2410C] hover:underline whitespace-nowrap shrink-0"
            >
              {t.nav.sop}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Checklists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-[#0A2540]">
              {t.secGeneralGear}
            </h3>
            <button
              type="button"
              onClick={() => handleSelectAll(CHECK_IN_CHECKLIST.general)}
              className="text-xs font-semibold text-[#0E4D7B] hover:text-[#EA580C] transition-colors whitespace-nowrap"
            >
              {CHECK_IN_CHECKLIST.general.every((i) => checkedIds.has(i.id))
                ? lang === 'ms'
                  ? 'Nyahpilih'
                  : 'Clear'
                : lang === 'ms'
                ? 'Tandakan semua'
                : 'Check all'}
            </button>
          </div>

          <ul className="mt-4 divide-y divide-slate-100">
            {CHECK_IN_CHECKLIST.general.map((item) => {
              const active = checkedIds.has(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-[#F2F8FC] rounded-md px-1.5 -mx-1.5"
                  >
                    {active ? (
                      <CheckSquare className="h-5 w-5 shrink-0 text-[#EA580C] mt-0.5" />
                    ) : (
                      <Square className="h-5 w-5 shrink-0 text-slate-300 mt-0.5" />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        active ? 'text-[#0A2540] font-medium' : 'text-slate-600'
                      }`}
                    >
                      {lang === 'ms' ? item.ms : item.en}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          className={`rounded-xl border border-slate-200 bg-white p-6 ${
            includeOcean ? '' : 'opacity-65'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Waves className="h-4 w-4 text-[#0E4D7B]" />
              <h3 className="font-display text-base font-bold text-[#0A2540]">
                {t.secOceanGear}
              </h3>
            </div>
            {includeOcean && (
              <button
                type="button"
                onClick={() => handleSelectAll(CHECK_IN_CHECKLIST.ocean)}
                className="text-xs font-semibold text-[#0E4D7B] hover:text-[#EA580C] transition-colors whitespace-nowrap"
              >
                {CHECK_IN_CHECKLIST.ocean.every((i) => checkedIds.has(i.id))
                  ? lang === 'ms'
                    ? 'Nyahpilih'
                    : 'Clear'
                  : lang === 'ms'
                  ? 'Tandakan semua'
                  : 'Check all'}
              </button>
            )}
          </div>

          <ul className="mt-4 divide-y divide-slate-100">
            {CHECK_IN_CHECKLIST.ocean.map((item) => {
              const active = checkedIds.has(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-[#F2F8FC] rounded-md px-1.5 -mx-1.5"
                  >
                    {active ? (
                      <CheckSquare className="h-5 w-5 shrink-0 text-[#EA580C] mt-0.5" />
                    ) : (
                      <Square className="h-5 w-5 shrink-0 text-slate-300 mt-0.5" />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        active ? 'text-[#0A2540] font-medium' : 'text-slate-600'
                      }`}
                    >
                      {lang === 'ms' ? item.ms : item.en}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Notes & Submit */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.issueNotes}
            </label>
            <textarea
              rows={3}
              value={issueNotes}
              onChange={(e) => setIssueNotes(e.target.value)}
              placeholder={t.issueNotesPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.remarks}
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t.remarksPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-h-[24px]">
            {feedback && (
              <div
                className={`flex items-center gap-2 text-sm font-medium ${
                  feedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-6 py-3 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSaving ? t.saving : t.submitCheckIn}
          </button>
        </div>
      </section>
    </form>
  );
}
