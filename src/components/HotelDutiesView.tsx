import { useState, type FormEvent } from 'react';
import {
  Anchor,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CheckSquare,
  Square,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { COPY, type ActiveDutyContext, type Lang } from '../lib/i18n';
import type { LogTabKey } from '../lib/googleSheets';
import { SafeImage } from './SafeImage';

interface HotelDutiesViewProps {
  lang: Lang;
  activeDuty: ActiveDutyContext | null;
  onAppendRow: (tab: LogTabKey, values: (string | number)[]) => Promise<void>;
}

const WATER_SPORT_ACTIVITIES = {
  ms: [
    'Kayak / Sea Kayaking',
    'Stand-Up Paddleboard (SUP)',
    'Snorkeling & Pemakaian Jaket',
    'Banana Boat / Tube Tow',
    'Pengawasan Jet Ski / Bot',
    'Pemeriksaan & Cucian Jaket Keselamatan',
  ],
  en: [
    'Kayak / Sea Kayaking',
    'Stand-Up Paddleboard (SUP)',
    'Snorkeling & Life Vest Issue',
    'Banana Boat / Tube Tow',
    'Jet Ski / Boat Safety Escort',
    'Life Jacket Inspection & Rinse',
  ],
};

const CULTURAL_ACTIVITIES = {
  ms: [
    'Permainan Tradisional (Congkak / Batu Seremban / Batik)',
    'Bola Tampar Pantai / Sukaneka Tetamu',
    'Persiapan Persembahan Kebudayaan Pantai',
    'Sokongan Kids Club / Aktiviti Kolam Kanak-kanak',
    'Pengurusan Tuala, Cabana & Kerusi Pantai',
    'Bantuan Acara VIP / Makan Malam Pantai',
  ],
  en: [
    'Traditional Games (Congkak / Batik Painting)',
    'Beach Volleyball / Guest Games',
    'Beach Cultural Show Setup & Support',
    'Kids Club / Children Pool Support',
    'Towel, Cabana & Lounger Management',
    'VIP Event / Beach Dinner Support',
  ],
};

export function HotelDutiesView({
  lang,
  activeDuty,
  onAppendRow,
}: HotelDutiesViewProps) {
  const t = COPY[lang];

  const [dutyCategory, setDutyCategory] = useState<'Water Sports' | 'Cultural'>(
    'Water Sports'
  );
  const [lifeguardName, setLifeguardName] = useState(
    activeDuty?.lifeguardName || ''
  );
  const [activityType, setActivityType] = useState(
    WATER_SPORT_ACTIVITIES[lang][0]
  );
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('11:00');
  const [participantsCount, setParticipantsCount] = useState('0');
  const [equipmentChecked, setEquipmentChecked] = useState('');
  const [briefingDone, setBriefingDone] = useState(true);
  const [waiverVerified, setWaiverVerified] = useState(false);
  const [equipmentCond, setEquipmentCond] = useState(
    lang === 'ms' ? 'Baik & Bersih' : 'Good & Clean'
  );
  const [remarks, setRemarks] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const activities =
    dutyCategory === 'Water Sports'
      ? WATER_SPORT_ACTIVITIES[lang]
      : CULTURAL_ACTIVITIES[lang];

  const handleCategorySwitch = (cat: 'Water Sports' | 'Cultural') => {
    setDutyCategory(cat);
    const list =
      cat === 'Water Sports'
        ? WATER_SPORT_ACTIVITIES[lang]
        : CULTURAL_ACTIVITIES[lang];
    setActivityType(list[0]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    const timestamp = new Date().toLocaleString('en-GB', { hour12: false });

    try {
      await onAppendRow('Hotel_Duties', [
        timestamp,
        lifeguardName.trim() || activeDuty?.lifeguardName || '-',
        dutyCategory,
        activityType,
        startTime,
        endTime,
        Number(participantsCount) || 0,
        equipmentChecked.trim(),
        briefingDone ? 'Yes' : 'No',
        waiverVerified ? 'Yes' : 'No',
        equipmentCond,
        remarks.trim(),
      ]);

      setFeedback({
        type: 'success',
        text: `${t.savedSuccess} (Hotel_Duties · ${timestamp})`,
      });
      setEquipmentChecked('');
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
      {/* Header Banner */}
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

      {/* Form Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        {/* Category Segmented Toggle */}
        <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => handleCategorySwitch('Water Sports')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              dutyCategory === 'Water Sports'
                ? 'bg-[#0E4D7B] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0A2540]'
            }`}
          >
            {t.tabWaterSport}
          </button>
          <button
            type="button"
            onClick={() => handleCategorySwitch('Cultural')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              dutyCategory === 'Cultural'
                ? 'bg-[#0E4D7B] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0A2540]'
            }`}
          >
            {t.tabCultural}
          </button>
        </div>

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
              {t.activityType}
            </label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              {activities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.startTime}
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.endTime}
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.participantsCount}
            </label>
            <input
              type="number"
              min="0"
              value={participantsCount}
              onChange={(e) => setParticipantsCount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.equipmentChecked}
            </label>
            <input
              type="text"
              value={equipmentChecked}
              onChange={(e) => setEquipmentChecked(e.target.value)}
              placeholder={t.equipmentCheckedPh}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.equipmentCond}
            </label>
            <select
              value={equipmentCond}
              onChange={(e) => setEquipmentCond(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
            >
              <option value={lang === 'ms' ? 'Baik & Bersih' : 'Good & Clean'}>
                {lang === 'ms' ? 'Baik & Bersih' : 'Good & Clean'}
              </option>
              <option value={lang === 'ms' ? 'Perlu Bilas / Pengeringan' : 'Needs Rinse / Drying'}>
                {lang === 'ms' ? 'Perlu Bilas / Pengeringan' : 'Needs Rinse / Drying'}
              </option>
              <option value={lang === 'ms' ? 'Kerosakan Ringan (Dilapor)' : 'Minor Wear / Damage (Logged)'}>
                {lang === 'ms' ? 'Kerosakan Ringan (Dilapor)' : 'Minor Wear / Damage (Logged)'}
              </option>
            </select>
          </div>
        </div>

        {/* Safety Checkboxes */}
        <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setBriefingDone((v) => !v)}
            className="flex items-center gap-3 text-left text-sm text-[#0A2540]"
          >
            {briefingDone ? (
              <CheckSquare className="h-5 w-5 text-[#EA580C] shrink-0" />
            ) : (
              <Square className="h-5 w-5 text-slate-300 shrink-0" />
            )}
            <span>{t.briefingDone}</span>
          </button>

          <button
            type="button"
            onClick={() => setWaiverVerified((v) => !v)}
            className="flex items-center gap-3 text-left text-sm text-[#0A2540]"
          >
            {waiverVerified ? (
              <CheckSquare className="h-5 w-5 text-[#EA580C] shrink-0" />
            ) : (
              <Square className="h-5 w-5 text-slate-300 shrink-0" />
            )}
            <span>{t.waiverVerified}</span>
          </button>
        </div>

        <div className="mt-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t.hotelRemarks}
          </label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder={t.hotelRemarksPh}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A2540] focus:border-[#0E4D7B] focus:outline-none focus:ring-2 focus:ring-[#0E4D7B]/20"
          />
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
            {isSaving ? t.saving : t.submitHotel}
          </button>
        </div>
      </section>
    </form>
  );
}
