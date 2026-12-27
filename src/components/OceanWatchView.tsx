import { useState, type FormEvent } from 'react';
import {
  Flag,
  Waves,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import {
  COPY,
  FLAG_OPTIONS,
  type ActiveDutyContext,
  type Lang,
} from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';
import { SafeImage } from './SafeImage';

interface OceanWatchViewProps {
  lang: Lang;
  activeDuty: ActiveDutyContext | null;
  isGoogleConnected: boolean;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<'google' | 'local'>;
}

export function OceanWatchView({
  lang,
  activeDuty,
  isGoogleConnected,
  onAppendRow,
}: OceanWatchViewProps) {
  const t = COPY[lang];

  const [lifeguardName, setLifeguardName] = useState(
    activeDuty?.lifeguardName || ''
  );
  const [sector, setSector] = useState(
    lang === 'ms' ? 'Menara A — Zon Berenang Utama' : 'Tower A — Main Swim Zone'
  );
  const [flagStatus, setFlagStatus] = useState<string>('GREEN');
  const [tideState, setTideState] = useState(
    lang === 'ms' ? 'Pasang Naik' : 'Rising Tide'
  );
  const [waveHeight, setWaveHeight] = useState('0.3 - 0.6 m');
  const [currentCond, setCurrentCond] = useState(
    lang === 'ms' ? 'Perlahan / Tenang' : 'Weak / Calm'
  );
  const [visibility, setVisibility] = useState(
    lang === 'ms' ? 'Jelas (> 3 m)' : 'Clear (> 3 m)'
  );
  const [buoyStatus, setBuoyStatus] = useState(
    lang === 'ms' ? 'Utuh & Selamat' : 'Intact & Secure'
  );
  const [marineHazards, setMarineHazards] = useState('');
  const [swimmersIn, setSwimmersIn] = useState('0');
  const [swimmersOut, setSwimmersOut] = useState('0');
  const [watercraftCheck, setWatercraftCheck] = useState(
    lang === 'ms'
      ? 'Selamat (Luar kawasan boya)'
      : 'Clear (Outside buoy perimeter)'
  );
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const selectedFlagObj =
    FLAG_OPTIONS.find((f) => f.id === flagStatus) ?? FLAG_OPTIONS[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const timestamp = new Date().toLocaleString('en-GB', { hour12: false });

    try {
      const mode = await onAppendRow('Ocean_Watch', [
        timestamp,
        lifeguardName.trim() || activeDuty?.lifeguardName || '-',
        sector.trim(),
        `${selectedFlagObj.id} (${lang === 'ms' ? selectedFlagObj.msLabel : selectedFlagObj.enLabel})`,
        tideState,
        waveHeight,
        currentCond,
        visibility,
        buoyStatus,
        marineHazards.trim() || (lang === 'ms' ? 'Tiada dikesan' : 'None observed'),
        Number(swimmersIn) || 0,
        Number(swimmersOut) || 0,
        watercraftCheck,
        notes.trim(),
      ]);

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
        } ${savedDest} (Ocean_Watch · ${timestamp})`,
      });
      setMarineHazards('');
      setNotes('');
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
      {/* Visual Hero Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#0B3A63]/20 bg-[#082947] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="p-6 lg:p-8 lg:col-span-7 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
            <Waves className="h-4 w-4" />
            <span>
              {lang === 'ms'
                ? 'Kawasan Berenang Laut & Pantai'
                : 'Ocean & Beach Swim Zone'}
            </span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
            {t.oceanHeroTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C9DEEE]">
            {t.oceanHeroDesc}
          </p>
        </div>
        <div className="lg:col-span-5 relative min-h-[180px]">
          <SafeImage
            src={ASSETS.oceanArea}
            alt="Aerial view of resort ocean swimming area buoy line"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#082947]/80 via-[#082947]/10 to-transparent lg:block hidden" />
        </div>
      </div>

      {/* Beach Warning Flag Selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Flag className="h-5 w-5 text-[#EA580C]" />
          <h3 className="font-display text-lg font-bold text-[#0A2540]">
            {t.flagSelectionTitle}
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {FLAG_OPTIONS.map((opt) => {
            const active = flagStatus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFlagStatus(opt.id)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? `${opt.softBg} ring-2 ${opt.ringClass}`
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-4 w-4 shrink-0 rounded-sm ${opt.colorClass}`}
                    aria-hidden="true"
                  />
                  <span className="font-display text-sm font-bold text-[#0A2540]">
                    {lang === 'ms' ? opt.msLabel : opt.enLabel}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {lang === 'ms' ? opt.msDesc : opt.enDesc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ocean Conditions Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.sectorLabel} *
            </label>
            <input
              type="text"
              required
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder={t.sectorPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.tideState}
            </label>
            <select
              value={tideState}
              onChange={(e) => setTideState(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Pasang Naik' : 'Rising Tide'}>
                {lang === 'ms' ? 'Pasang Naik' : 'Rising Tide'}
              </option>
              <option value={lang === 'ms' ? 'Pasang Penuh' : 'High Tide'}>
                {lang === 'ms' ? 'Pasang Penuh' : 'High Tide'}
              </option>
              <option value={lang === 'ms' ? 'Air Surut' : 'Falling Tide'}>
                {lang === 'ms' ? 'Air Surut' : 'Falling Tide'}
              </option>
              <option value={lang === 'ms' ? 'Surut Rendah' : 'Low Tide'}>
                {lang === 'ms' ? 'Surut Rendah' : 'Low Tide'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.waveHeight}
            </label>
            <select
              value={waveHeight}
              onChange={(e) => setWaveHeight(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value="0.0 - 0.3 m">0.0 - 0.3 m</option>
              <option value="0.3 - 0.6 m">0.3 - 0.6 m</option>
              <option value="0.6 - 1.2 m">0.6 - 1.2 m</option>
              <option value="> 1.2 m">&gt; 1.2 m</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.currentCond}
            </label>
            <select
              value={currentCond}
              onChange={(e) => setCurrentCond(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Perlahan / Tenang' : 'Weak / Calm'}>
                {lang === 'ms' ? 'Perlahan / Tenang' : 'Weak / Calm'}
              </option>
              <option value={lang === 'ms' ? 'Arus Sederhana (Sisi)' : 'Moderate Drift Current'}>
                {lang === 'ms' ? 'Arus Sederhana (Sisi)' : 'Moderate Drift Current'}
              </option>
              <option value={lang === 'ms' ? 'Arus Kuat / Arus Karau (Rip)' : 'Strong / Rip Current'}>
                {lang === 'ms' ? 'Arus Kuat / Arus Karau (Rip)' : 'Strong / Rip Current'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.visibility}
            </label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Jelas (> 3 m)' : 'Clear (> 3 m)'}>
                {lang === 'ms' ? 'Jelas (> 3 m)' : 'Clear (> 3 m)'}
              </option>
              <option value={lang === 'ms' ? 'Sederhana (1–3 m)' : 'Moderate (1–3 m)'}>
                {lang === 'ms' ? 'Sederhana (1–3 m)' : 'Moderate (1–3 m)'}
              </option>
              <option value={lang === 'ms' ? 'Keruh (< 1 m)' : 'Murky (< 1 m)'}>
                {lang === 'ms' ? 'Keruh (< 1 m)' : 'Murky (< 1 m)'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.buoyStatus}
            </label>
            <select
              value={buoyStatus}
              onChange={(e) => setBuoyStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Utuh & Selamat' : 'Intact & Secure'}>
                {lang === 'ms' ? 'Utuh & Selamat' : 'Intact & Secure'}
              </option>
              <option value={lang === 'ms' ? 'Tali Longgar / Perlu Ketatkan' : 'Loose Line / Needs Tension'}>
                {lang === 'ms' ? 'Tali Longgar / Perlu Ketatkan' : 'Loose Line / Needs Tension'}
              </option>
              <option value={lang === 'ms' ? 'Rosak / Boya Hanyut (Tindakan Segera)' : 'Damaged / Buoy Drifted (Urgent)'}>
                {lang === 'ms' ? 'Rosak / Boya Hanyut (Tindakan Segera)' : 'Damaged / Buoy Drifted (Urgent)'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.watercraftCheck}
            </label>
            <select
              value={watercraftCheck}
              onChange={(e) => setWatercraftCheck(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Selamat (Luar kawasan boya)' : 'Clear (Outside buoy perimeter)'}>
                {lang === 'ms' ? 'Selamat (Luar kawasan boya)' : 'Clear (Outside buoy perimeter)'}
              </option>
              <option value={lang === 'ms' ? 'Peringatan diberi kepada operator bot' : 'Warning issued to boat operator'}>
                {lang === 'ms' ? 'Peringatan diberi kepada operator bot' : 'Warning issued to boat operator'}
              </option>
              <option value={lang === 'ms' ? 'Pencerobohan zon (dilaporkan)' : 'Zone intrusion (reported)'}>
                {lang === 'ms' ? 'Pencerobohan zon (dilaporkan)' : 'Zone intrusion (reported)'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.swimmersIn}
            </label>
            <input
              type="number"
              min="0"
              value={swimmersIn}
              onChange={(e) => setSwimmersIn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.swimmersOut}
            </label>
            <input
              type="number"
              min="0"
              value={swimmersOut}
              onChange={(e) => setSwimmersOut(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.marineHazards}
            </label>
            <input
              type="text"
              value={marineHazards}
              onChange={(e) => setMarineHazards(e.target.value)}
              placeholder={t.marineHazardsPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.oceanNotes}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.oceanNotesPh}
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
            {isSaving ? t.saving : t.submitOcean}
          </button>
        </div>
      </section>
    </form>
  );
}
