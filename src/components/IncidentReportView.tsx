import { useState, type FormEvent } from 'react';
import {
  ShieldAlert,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { COPY, type ActiveDutyContext, type Lang } from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';

interface IncidentReportViewProps {
  lang: Lang;
  activeDuty: ActiveDutyContext | null;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<void>;
}

function generateReportId() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const r = String(Math.floor(100 + Math.random() * 900));
  return `INC-${y}${m}${d}-${r}`;
}

function getLocalDateTimeInput() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function IncidentReportView({
  lang,
  activeDuty,
  onAppendRow,
}: IncidentReportViewProps) {
  const t = COPY[lang];

  const [reportId, setReportId] = useState(generateReportId);
  const [lifeguardName, setLifeguardName] = useState(
    activeDuty?.lifeguardName || ''
  );
  const [incidentDateTime, setIncidentDateTime] = useState(getLocalDateTimeInput);
  const [zoneLocation, setZoneLocation] = useState('');
  const [category, setCategory] = useState(
    lang === 'ms' ? 'Pertolongan Cemas Ringan' : 'Minor First Aid'
  );
  const [severity, setSeverity] = useState('Low');
  const [victimNameAge, setVictimNameAge] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [summary, setSummary] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [emsCalled, setEmsCalled] = useState(
    lang === 'ms' ? 'Tidak diperlukan' : 'Not required'
  );
  const [witnessDetails, setWitnessDetails] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!summary.trim() || !actionTaken.trim()) return;

    setIsSaving(true);
    setFeedback(null);
    const timestamp = new Date().toLocaleString('en-GB', { hour12: false });

    try {
      await onAppendRow('Incident_Reports', [
        timestamp,
        reportId,
        lifeguardName.trim() || activeDuty?.lifeguardName || '-',
        incidentDateTime,
        zoneLocation.trim(),
        category,
        severity,
        victimNameAge.trim(),
        guestContact.trim(),
        summary.trim(),
        actionTaken.trim(),
        emsCalled,
        witnessDetails.trim(),
        followUp.trim(),
      ]);

      setFeedback({
        type: 'success',
        text: `${t.savedSuccess} (${reportId})`,
      });
      setReportId(generateReportId());
      setZoneLocation('');
      setVictimNameAge('');
      setGuestContact('');
      setSummary('');
      setActionTaken('');
      setWitnessDetails('');
      setFollowUp('');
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
      {/* Header + Quick EAP strip */}
      <div className="rounded-xl bg-[#082947] p-6 text-white">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA580C]">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {t.incidentHeroTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#C9DEEE]">
              {t.incidentHeroDesc}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-white/15 pt-4">
          <p className="text-xs font-bold text-[#FDBA74] mb-2.5">{t.eapTitle}</p>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {t.eapSteps.map((step, idx) => (
              <li key={idx} className="text-xs leading-relaxed text-[#D7E6F2]">
                <span className="font-mono font-bold text-[#F97316] mr-1.5">
                  0{idx + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Incident Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.reportId}
            </label>
            <input
              type="text"
              readOnly
              value={reportId}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.fullName}
            </label>
            <input
              type="text"
              value={lifeguardName}
              onChange={(e) => setLifeguardName(e.target.value)}
              placeholder={t.fullNamePh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.incidentDateTime} *
            </label>
            <input
              type="datetime-local"
              required
              value={incidentDateTime}
              onChange={(e) => setIncidentDateTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.zoneLocation} *
            </label>
            <input
              type="text"
              required
              value={zoneLocation}
              onChange={(e) => setZoneLocation(e.target.value)}
              placeholder={t.zoneLocationPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.incidentCategory}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Pertolongan Cemas Ringan' : 'Minor First Aid'}>
                {lang === 'ms' ? 'Pertolongan Cemas Ringan' : 'Minor First Aid'}
              </option>
              <option value={lang === 'ms' ? 'Penyelamatan Air (Kolam)' : 'Water Rescue (Pool)'}>
                {lang === 'ms' ? 'Penyelamatan Air (Kolam)' : 'Water Rescue (Pool)'}
              </option>
              <option value={lang === 'ms' ? 'Penyelamatan Air (Laut)' : 'Water Rescue (Ocean)'}>
                {lang === 'ms' ? 'Penyelamatan Air (Laut)' : 'Water Rescue (Ocean)'}
              </option>
              <option value={lang === 'ms' ? 'Sengatan Obor-obor / Hidupan Laut' : 'Jellyfish / Marine Sting'}>
                {lang === 'ms' ? 'Sengatan Obor-obor / Hidupan Laut' : 'Jellyfish / Marine Sting'}
              </option>
              <option value={lang === 'ms' ? 'Insiden Water Sports' : 'Water Sports Incident'}>
                {lang === 'ms' ? 'Insiden Water Sports' : 'Water Sports Incident'}
              </option>
              <option value={lang === 'ms' ? 'Orang / Kanak-kanak Hilang' : 'Missing Person / Child'}>
                {lang === 'ms' ? 'Orang / Kanak-kanak Hilang' : 'Missing Person / Child'}
              </option>
              <option value={lang === 'ms' ? 'Bahaya Fasiliti / Kerosakan' : 'Facility Hazard / Equipment Failure'}>
                {lang === 'ms' ? 'Bahaya Fasiliti / Kerosakan' : 'Facility Hazard / Equipment Failure'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.severity}
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
              {[
                { key: 'Low', ms: 'Rendah', en: 'Low' },
                { key: 'Moderate', ms: 'Sederhana', en: 'Moderate' },
                { key: 'Critical', ms: 'Kritikal', en: 'Critical' },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSeverity(s.key)}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    severity === s.key
                      ? s.key === 'Critical'
                        ? 'bg-red-600 text-white shadow-xs'
                        : s.key === 'Moderate'
                        ? 'bg-[#EA580C] text-white shadow-xs'
                        : 'bg-[#0E4D7B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0A2540]'
                  }`}
                >
                  {lang === 'ms' ? s.ms : s.en}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.victimNameAge}
            </label>
            <input
              type="text"
              value={victimNameAge}
              onChange={(e) => setVictimNameAge(e.target.value)}
              placeholder={t.victimNameAgePh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.guestContact}
            </label>
            <input
              type="text"
              value={guestContact}
              onChange={(e) => setGuestContact(e.target.value)}
              placeholder={t.guestContactPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.emsCalled}
            </label>
            <select
              value={emsCalled}
              onChange={(e) => setEmsCalled(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Tidak diperlukan' : 'Not required'}>
                {lang === 'ms' ? 'Tidak diperlukan' : 'Not required'}
              </option>
              <option value={lang === 'ms' ? 'Klinik / Doktor Hotel Dihubungi' : 'Hotel Clinic / Doctor Called'}>
                {lang === 'ms' ? 'Klinik / Doktor Hotel Dihubungi' : 'Hotel Clinic / Doctor Called'}
              </option>
              <option value={lang === 'ms' ? 'Ambulans / EMS 999 Dihubungi' : 'Ambulance / EMS 999 Called'}>
                {lang === 'ms' ? 'Ambulans / EMS 999 Dihubungi' : 'Ambulance / EMS 999 Called'}
              </option>
              <option value={lang === 'ms' ? 'Dihantar ke Hospital' : 'Transported to Hospital'}>
                {lang === 'ms' ? 'Dihantar ke Hospital' : 'Transported to Hospital'}
              </option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.incidentSummary} *
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={t.incidentSummaryPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.actionTaken} *
            </label>
            <textarea
              rows={3}
              required
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder={t.actionTakenPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-1 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.witnessDetails}
            </label>
            <input
              type="text"
              value={witnessDetails}
              onChange={(e) => setWitnessDetails(e.target.value)}
              placeholder={t.witnessDetailsPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-1 lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.followUp}
            </label>
            <input
              type="text"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              placeholder={t.followUpPh}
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
            {isSaving ? t.saving : t.submitIncident}
          </button>
        </div>
      </section>
    </form>
  );
}
