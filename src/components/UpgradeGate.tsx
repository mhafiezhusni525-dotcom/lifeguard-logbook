import { Lock, ArrowRight, Award, Check } from 'lucide-react';
import type { Lang } from '../lib/i18n';

interface UpgradeGateProps {
  lang: Lang;
  title: string;
  description: string;
  highlights: string[];
  onGoToUpgrade: () => void;
}

export function UpgradeGate({
  lang,
  title,
  description,
  highlights,
  onGoToUpgrade,
}: UpgradeGateProps) {
  return (
    <section className="rounded-xl border border-[#0B3A63]/20 bg-white overflow-hidden">
      <div className="bg-[#082947] px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA580C]">
            <Lock className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#FDBA74]">
              {lang === 'ms' ? 'Ciri Langganan Pro' : 'Pro Subscription Feature'}
            </p>
            <h3 className="font-display text-xl font-bold tracking-tight">
              {title}
            </h3>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        <p className="text-sm leading-relaxed text-slate-600 max-w-2xl">
          {description}
        </p>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-slate-100 pt-5">
          {highlights.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-[#0A2540]"
            >
              <Check className="h-4 w-4 shrink-0 text-[#EA580C] mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-lg border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3 flex items-start gap-2.5 text-xs leading-relaxed text-[#9A3412]">
          <Award className="h-4 w-4 shrink-0 text-[#EA580C] mt-0.5" />
          <span>
            {lang === 'ms'
              ? 'Termasuk tawaran istimewa pembaharuan lesen LSSM atau SSI Lifeguard bersama kami untuk semua pelanggan yang melanggan.'
              : 'Includes our exclusive renewal offer for LSSM or SSI Lifeguard certifications for all paid subscribers.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoToUpgrade}
            className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-5 py-3 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap"
          >
            <span>
              {lang === 'ms'
                ? 'Langgan Untuk Buka Akses Penuh'
                : 'Subscribe to Unlock Full Access'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-slate-500">
            {lang === 'ms'
              ? 'Tiada caj dikenakan tanpa pengesahan anda.'
              : 'No charges are applied without your confirmation.'}
          </span>
        </div>
      </div>
    </section>
  );
}
