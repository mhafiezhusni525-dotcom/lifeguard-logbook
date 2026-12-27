import { useState, type FormEvent } from 'react';
import {
  ClipboardCheck,
  CheckSquare,
  Square,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  COPY,
  HANDOVER_GEAR_ITEMS,
  type ActiveDutyContext,
  type Lang,
} from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';

interface ShiftHandoverViewProps {
  lang: Lang;
  activeDuty: ActiveDutyContext | null;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<void>;
}

export function ShiftHandoverView({
  lang,
  activeDuty,
  onAppendRow,
}: ShiftHandoverViewProps) {
  const t = COPY[lang];

  const [outgoingName, setOutgoingName] = useState(
    activeDuty?.lifeguardName || ''
  );
  const [shiftCompleted, setShiftCompleted] = useState(
    activeDuty?.shift || (lang === 'ms' ? 'Pagi (07:00–15:00)' : 'Morning (07:00–15:00)')
  );
  const [station, setStation] = useState(
    activeDuty?.station || (lang === 'ms' ? 'Pantai & Kawasan Laut' : 'Beach & Ocean Area')
  );
  const [incomingIc, setIncomingIc] = useState('');
  const [handoverTime, setHandoverTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
  });
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [equipmentIssues, setEquipmentIssues] = useState('');
  const [pendingTasks, setPendingTasks] = useState('');
  const [seaOutlook, setSeaOutlook] = useState('');
  const [handoverNotes, setHandoverNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    setCheckedIds((prev) => {
      if (prev.size === HANDOVER_GEAR_ITEMS.length) return new Set();
      return new Set(HANDOVER_GEAR_ITEMS.map((i) => i.id));
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!incomingIc.trim()) return;

    setIsSaving(true);
    setFeedback(null);
    const timestamp = new Date().toLocaleString('en-GB', { hour12: false });

    try {
      await onAppendRow('Shift_Handover', [
        timestamp,
        outgoingName.trim() || activeDuty?.lifeguardName || '-',
        shiftCompleted,
        station,
        incomingIc.trim(),
        checkedIds.size,
        HANDOVER_GEAR_ITEMS.length,
        equipmentIssues.trim() || 'None',
        pendingTasks.trim() || 'None',
        seaOutlook.trim(),
        handoverNotes.trim(),
        handoverTime,
      ]);

      setFeedback({
        type: 'success',
        text: `${t.savedSuccess} (Shift_Handover · ${timestamp})`,
      });
      setEquipmentIssues('');
      setPendingTasks('');
      setSeaOutlook('');
      setHandoverNotes('');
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
      <div className="rounded-xl bg-[#082947] p-6 text-white flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
            <ClipboardCheck className="h-4 w-4" />
            <span>
              {lang === 'ms' ? 'Penutupan Syif & Serah Tugas' : 'Shift Closure & Sign-Off'}
            </span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
            {t.handoverHeroTitle}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C9DEEE]">
            {t.handoverHeroDesc}
          </p>
        </div>
        <div className="font-mono text-sm tabular-nums text-[#FDBA74] shrink-0">
          {checkedIds.size} / {HANDOVER_GEAR_ITEMS.length} {t.checkedCount}
        </div>
      </div>

      {/* Handover People & Shift */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.outgoingLg} *
            </label>
            <input
              type="text"
              required
              value={outgoingName}
              onChange={(e) => setOutgoingName(e.target.value)}
              placeholder={t.fullNamePh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.incomingIc} *
            </label>
            <input
              type="text"
              required
              value={incomingIc}
              onChange={(e) => setIncomingIc(e.target.value)}
              placeholder={t.incomingIcPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.handoverTime}
            </label>
            <input
              type="time"
              value={handoverTime}
              onChange={(e) => setHandoverTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.shiftCompleted}
            </label>
            <input
              type="text"
              value={shiftCompleted}
              onChange={(e) => setShiftCompleted(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.station}
            </label>
            <input
              type="text"
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
        </div>
      </section>

      {/* Gear Return Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <h3 className="font-display text-base font-bold text-[#0A2540]">
            {t.gearReturnTitle}
          </h3>
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-xs font-semibold text-[#0E4D7B] hover:text-[#EA580C] transition-colors whitespace-nowrap"
          >
            {checkedIds.size === HANDOVER_GEAR_ITEMS.length
              ? lang === 'ms'
                ? 'Nyahpilih'
                : 'Clear'
              : lang === 'ms'
              ? 'Tandakan semua'
              : 'Check all'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-x-6 md:grid-cols-2 divide-y divide-slate-100 md:divide-y-0">
          {HANDOVER_GEAR_ITEMS.map((item) => {
            const active = checkedIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-[#F2F8FC] rounded-md px-2 -mx-2 border-b border-slate-100"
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
            );
          })}
        </div>
      </section>

      {/* Handover Notes */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.equipmentIssues}
            </label>
            <textarea
              rows={3}
              value={equipmentIssues}
              onChange={(e) => setEquipmentIssues(e.target.value)}
              placeholder={t.equipmentIssuesPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.pendingTasks}
            </label>
            <textarea
              rows={3}
              value={pendingTasks}
              onChange={(e) => setPendingTasks(e.target.value)}
              placeholder={t.pendingTasksPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.seaOutlook}
            </label>
            <textarea
              rows={2}
              value={seaOutlook}
              onChange={(e) => setSeaOutlook(e.target.value)}
              placeholder={t.seaOutlookPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.handoverNotes}
            </label>
            <textarea
              rows={2}
              value={handoverNotes}
              onChange={(e) => setHandoverNotes(e.target.value)}
              placeholder={t.handoverNotesPh}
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
            {isSaving ? t.saving : t.submitHandover}
          </button>
        </div>
      </section>
    </form>
  );
}
