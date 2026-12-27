import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  Award,
  Copy,
  Check,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { COPY, type ActiveDutyContext, type Lang } from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';
import { SafeImage } from './SafeImage';

interface SopAndLicenseViewProps {
  lang: Lang;
  userEmail: string;
  userDisplayName: string;
  activeDuty: ActiveDutyContext | null;
  isGoogleConnected: boolean;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<'google' | 'local'>;
}

export function SopAndLicenseView({
  lang,
  userEmail,
  userDisplayName,
  activeDuty,
  isGoogleConnected,
  onAppendRow,
}: SopAndLicenseViewProps) {
  const t = COPY[lang];

  // License Renewal & Pro Upgrade Inquiry state
  const [inqName, setInqName] = useState(
    activeDuty?.lifeguardName || userDisplayName || ''
  );
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState(userEmail || '');
  const [inqCompany, setInqCompany] = useState('');
  const [inqLicense, setInqLicense] = useState('LSSM');
  const [inqExpiry, setInqExpiry] = useState(activeDuty?.licenseExpiry || '');
  const [inqPackage, setInqPackage] = useState(
    'Detailed Pro App + License Renewal'
  );
  const [inqNotes, setInqNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const buildInquirySummary = () => {
    return `${
      lang === 'ms' ? 'Permintaan Langganan / Pembaharuan Lesen' : 'Subscription / License Renewal Request'
    } — Life Guard App
Nama: ${inqName.trim() || '-'}
Telefon/WhatsApp: ${inqPhone.trim() || '-'}
Emel: ${inqEmail.trim() || '-'}
Hotel/Syarikat: ${inqCompany.trim() || '-'}
Lesen: ${inqLicense} (Tamat: ${inqExpiry || '-'})
Pakej: ${inqPackage}
Catatan: ${inqNotes.trim() || '-'}`;
  };

  const handleCopySummary = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqPhone.trim()) return;
    setIsSaving(true);
    setFeedback(null);
    const timestamp = new Date().toLocaleString('en-GB', { hour12: false });

    try {
      const mode = await onAppendRow('License_Renewals', [
        timestamp,
        inqName.trim(),
        inqPhone.trim(),
        inqEmail.trim(),
        inqCompany.trim(),
        inqLicense,
        inqExpiry,
        inqPackage,
        inqNotes.trim(),
      ]);
      const summary = buildInquirySummary();
      setLastSummary(summary);
      const savedDest =
        mode === 'google' || isGoogleConnected
          ? 'Google Sheets'
          : lang === 'ms'
          ? 'Rekod Peranti'
          : 'Device Logs';
      setFeedback({
        type: 'success',
        text: `${
          lang === 'ms' ? 'Permintaan direkodkan ke' : 'Request saved to'
        } ${savedDest} (${timestamp}).`,
      });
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

  const scrollToForm = () => {
    const el = document.getElementById('pro-inquiry-form');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      {/* Intro Band */}
      <div className="rounded-xl bg-[#082947] p-6 lg:p-8 text-white">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
          <BookOpen className="h-4 w-4" />
          <span>
            {lang === 'ms'
              ? 'Percuma Untuk Bermula · Bayar Hanya Untuk Akses Penuh'
              : 'Free to Start · Pay Only for Full Operations'}
          </span>
        </div>
        <h2 className="mt-2 font-display text-2xl lg:text-3xl font-bold tracking-tight max-w-3xl">
          {t.sopHeroTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#C9DEEE] max-w-2xl">
          {t.sopHeroDesc}
        </p>
      </div>

      {/* 1. Free 6 Pillars SOP Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-[#0A2540]">
            {t.sopGuideTitle}
          </h3>
          <span className="text-xs font-semibold text-emerald-700">
            {lang === 'ms' ? 'Akses Percuma' : 'Free Access'}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          {t.sopGuideIntro}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 border-t border-slate-100 pt-6">
          {t.sopPillars.map((pillar) => (
            <div key={pillar.num}>
              <span className="font-mono text-xs font-semibold text-[#EA580C]">
                {pillar.num}.
              </span>
              <h4 className="mt-1 font-display text-base font-bold text-[#0A2540]">
                {pillar.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Free vs Paid Comparison */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 text-[#0E4D7B]">
          <ShieldCheck className="h-5 w-5" />
          <h3 className="font-display text-xl font-bold text-[#0A2540]">
            {lang === 'ms'
              ? 'Pelan Percuma vs. Pelan Berbayar (Akses Penuh)'
              : 'Free Plan vs. Paid Full Operations Plan'}
          </h3>
        </div>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          {lang === 'ms'
            ? 'Semua pengguna boleh mula menggunakan asas aplikasi secara percuma tanpa kad bank. Bayaran hanya dikenakan apabila anda memilih naik taraf ke fungsi penuh.'
            : 'Anyone can start using core tools for free with no card required. Payment applies only when upgrading to full resort operations.'}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Free Tier */}
          <div className="rounded-xl border border-slate-200 bg-[#F7FAFC] p-6 flex flex-col">
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h4 className="font-display text-lg font-bold text-[#0A2540]">
                  {lang === 'ms' ? 'Pelan Percuma' : 'Free Starter'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'ms'
                    ? 'Untuk semakan asas harian individu'
                    : 'For individual daily essentials'}
                </p>
              </div>
              <span className="font-mono text-xl font-bold tabular-nums text-[#0B3A63]">
                RM 0
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 flex-1">
              <li>· {lang === 'ms' ? 'Daftar Masuk & Semakan Kelengkapan (Kolam & Laut)' : 'Duty Check-In & Readiness Checklist'}</li>
              <li>· {lang === 'ms' ? 'Pemantauan Kawasan Berenang Laut & Bendera' : 'Ocean Swimming Area & Flag Monitoring'}</li>
              <li>· {lang === 'ms' ? 'Simpanan Peranti & Muat Turun CSV' : 'Local Device Storage & CSV Export'}</li>
              <li>· {lang === 'ms' ? 'Panduan 6 Teras Membina SOP Lifeguard' : '6-Pillar Lifeguard SOP Guide'}</li>
            </ul>
          </div>

          {/* Paid Pro Tier */}
          <div className="rounded-xl border border-[#EA580C]/40 bg-[#FFF7ED] p-6 flex flex-col">
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[#FDBA74]/60">
              <div>
                <h4 className="font-display text-lg font-bold text-[#0A2540] flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#EA580C]" />
                  {lang === 'ms' ? 'Pelan Berbayar (Pro)' : 'Paid Pro Plan'}
                </h4>
                <p className="text-xs text-[#9A3412] mt-0.5">
                  {lang === 'ms'
                    ? 'Untuk lifeguard profesional & pasukan hotel/resort'
                    : 'For active teams, hotels & resorts'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#C2410C] whitespace-nowrap">
                {lang === 'ms' ? 'Langganan' : 'Subscription'}
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#0A2540] flex-1">
              <li>· {lang === 'ms' ? 'Semua ciri Pelan Percuma + Rekod Penuh' : 'Everything in Free + Full Archive'}</li>
              <li>· {lang === 'ms' ? 'Laporan Insiden & Penyelamatan Lengkap' : 'Full Incident & Rescue Reporting'}</li>
              <li>· {lang === 'ms' ? 'Log Tugas Hotel (Water Sports & Kebudayaan)' : 'Hotel Duties (Water Sports & Cultural)'}</li>
              <li>· {lang === 'ms' ? 'Serah Tugas Akhir Syif (Handover ke In-Charge)' : 'Shift Handover Sign-Off to In-Charge'}</li>
              <li>· {lang === 'ms' ? 'Templat SOP Operasi Tersuai Hotel & Resort' : 'Custom Hotel & Resort SOP Setup'}</li>
              <li>· {lang === 'ms' ? 'Tawaran Istimewa Pembaharuan Lesen LSSM / SSI' : 'Exclusive LSSM / SSI License Renewal Offer'}</li>
            </ul>
            <button
              type="button"
              onClick={scrollToForm}
              className="mt-5 w-full rounded-lg bg-[#EA580C] px-5 py-3 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors"
            >
              {lang === 'ms'
                ? 'Daftar Langganan / Mohon Sebut Harga'
                : 'Request Subscription / Quote'}
            </button>
          </div>
        </div>
      </section>

      {/* 3. LSSM & SSI Renewal Offer */}
      <section className="overflow-hidden rounded-xl border border-[#0B3A63]/20 bg-[#082947] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[240px]">
          <SafeImage
            src={ASSETS.rescueGear}
            alt="Professional lifeguard rescue tube, whistle, radio, binoculars and first aid kit"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#082947]/80 hidden lg:block" />
        </div>

        <div className="p-6 lg:p-8 lg:col-span-7 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FDBA74]">
            <Award className="h-4 w-4" />
            <span>
              {lang === 'ms'
                ? 'Tawaran Khas Pelanggan Berbayar'
                : 'Paid Subscriber Exclusive'}
            </span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">
            {t.licenseTitle}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#C9DEEE]">
            {t.licenseSubtitle}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 border-t border-white/15 pt-5">
            <div>
              <h4 className="font-display text-sm font-bold text-[#FDBA74]">
                {t.lssmTitle}
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#D7E6F2]">
                {t.lssmPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#F97316] font-bold">·</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#FDBA74]">
                {t.ssiTitle}
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#D7E6F2]">
                {t.ssiPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#F97316] font-bold">·</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Subscription & Renewal Request Form */}
      <form
        id="pro-inquiry-form"
        onSubmit={handleInquirySubmit}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <h3 className="font-display text-xl font-bold text-[#0A2540]">
          {t.inquiryTitle}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {lang === 'ms'
            ? 'Isi maklumat anda di bawah. Anda boleh salin ringkasan untuk hantar terus melalui WhatsApp kepada pemilik aplikasi bagi proses langganan & pembaharuan lesen.'
            : 'Fill in your details below. You can copy the formatted summary to send via WhatsApp to activate subscription & license renewal.'}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqName} *
            </label>
            <input
              type="text"
              required
              value={inqName}
              onChange={(e) => setInqName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqPhone} *
            </label>
            <input
              type="tel"
              required
              value={inqPhone}
              onChange={(e) => setInqPhone(e.target.value)}
              placeholder="012-3456789"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqEmail}
            </label>
            <input
              type="email"
              value={inqEmail}
              onChange={(e) => setInqEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqCompany}
            </label>
            <input
              type="text"
              value={inqCompany}
              onChange={(e) => setInqCompany(e.target.value)}
              placeholder={t.sopHotelPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqLicense}
            </label>
            <select
              value={inqLicense}
              onChange={(e) => setInqLicense(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value="LSSM">LSSM Lifeguard</option>
              <option value="SSI Lifeguard">SSI Lifeguard</option>
              <option value="LSSM + SSI">LSSM &amp; SSI Lifeguard</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqExpiry}
            </label>
            <input
              type="date"
              value={inqExpiry}
              onChange={(e) => setInqExpiry(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqPackage}
            </label>
            <select
              value={inqPackage}
              onChange={(e) => setInqPackage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value="Detailed Pro App + License Renewal">
                {lang === 'ms'
                  ? 'Langganan App Terperinci (Pro) + Pembaharuan Lesen LSSM/SSI'
                  : 'Detailed Pro App Subscription + LSSM/SSI Renewal'}
              </option>
              <option value="License Renewal Only">
                {lang === 'ms'
                  ? 'Pembaharuan Lesen LSSM / SSI Sahaja'
                  : 'LSSM / SSI License Renewal Only'}
              </option>
              <option value="Custom Hotel SOP Setup">
                {lang === 'ms'
                  ? 'Bina & Semak SOP Operasi Hotel Tersuai'
                  : 'Custom Hotel Operations SOP Setup'}
              </option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inqNotes}
            </label>
            <textarea
              rows={2}
              value={inqNotes}
              onChange={(e) => setInqNotes(e.target.value)}
              placeholder={t.inqNotesPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>
        </div>

        {lastSummary && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-[#F4F8FB] p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-[#0B3A63]">
                {lang === 'ms'
                  ? 'Ringkasan Permintaan (Sedia Hantar WhatsApp / Emel)'
                  : 'Request Summary (Ready for WhatsApp / Email)'}
              </span>
              <button
                type="button"
                onClick={() => handleCopySummary(lastSummary)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
              >
                {copiedMsg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedMsg
                  ? lang === 'ms'
                    ? 'Disalin!'
                    : 'Copied!'
                  : lang === 'ms'
                  ? 'Salin Mesej'
                  : 'Copy Message'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700">
              {lastSummary}
            </pre>
          </div>
        )}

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
            {isSaving
              ? t.saving
              : lang === 'ms'
              ? 'Rekod Permintaan Langganan'
              : 'Record Subscription Request'}
          </button>
        </div>
      </form>
    </div>
  );
}
