import { ShieldCheck, Waves, FileSpreadsheet, Globe, BookOpen } from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { COPY, type Lang } from '../lib/i18n';
import { GoogleSignInButton } from './GoogleSignInButton';
import { SafeImage } from './SafeImage';

interface SignedOutLandingProps {
  lang: Lang;
  onToggleLang: () => void;
  onSignIn: () => void;
  isSigningIn: boolean;
  notice: string | null;
}

export function SignedOutLanding({
  lang,
  onToggleLang,
  onSignIn,
  isSigningIn,
  notice,
}: SignedOutLandingProps) {
  const t = COPY[lang];

  return (
    <div className="min-h-screen ocean-canvas text-white flex flex-col">
      {/* Clean Top Bar Contract: Brand wordmark — nav links — primary language/action */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-5">
        <span className="font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F97316] text-white">
            <Waves className="h-5 w-5" />
          </span>
          Life Guard App
        </span>

        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="h-3.5 w-3.5" />
          {t.langSwitchLabel}
        </button>
      </header>

      {/* Hero Split */}
      <main className="relative flex-1 flex items-center">
        {/* Background coastal image with deep ocean blue scrim */}
        <div className="absolute inset-0 overflow-hidden">
          <SafeImage
            src={ASSETS.heroCoast}
            alt="Tropical resort lifeguard watchtower overlooking ocean swimming area"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051B2E]/95 via-[#072642]/82 to-[#0A3559]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051B2E] via-transparent to-[#051B2E]/50" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-12 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#FDBA74] tracking-wide">
              {t.landingKicker}
              <span className="mx-2 text-white/40" aria-hidden="true">
                ·
              </span>
              <span className="text-white/75">BM &amp; EN</span>
            </p>

            <h1
              className="mt-4 font-display text-white font-extrabold leading-[1.1] tracking-tight"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              {t.landingTitle}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E7F3]">
              {t.landingSubtitle}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <GoogleSignInButton
                label={t.signInBtn}
                loadingLabel={t.signingInBtn}
                isLoading={isSigningIn}
                onClick={onSignIn}
              />
              <span className="text-xs leading-relaxed text-[#B9D2E5] max-w-xs">
                {t.landingConnectNote}
              </span>
            </div>

            {notice && (
              <div
                role="alert"
                className="mt-5 max-w-lg rounded-lg border border-[#F97316]/50 bg-[#C2410C]/25 px-4 py-3 text-sm text-[#FFEDD5]"
              >
                {notice}
              </div>
            )}
          </div>

          {/* 3-Column Capability Overview (Zero fake data, zero pills) */}
          <div className="mt-14 grid grid-cols-1 gap-6 border-t border-white/15 pt-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-[#F97316]">
                <Waves className="h-4 w-4 shrink-0" />
                <h2 className="font-display text-sm font-bold text-white">
                  {t.landingFeature1Title}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#C2D8E9]">
                {t.landingFeature1Desc}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#F97316]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <h2 className="font-display text-sm font-bold text-white">
                  {t.landingFeature2Title}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#C2D8E9]">
                {t.landingFeature2Desc}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#F97316]">
                <BookOpen className="h-4 w-4 shrink-0" />
                <h2 className="font-display text-sm font-bold text-white">
                  {t.landingFeature3Title}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#C2D8E9]">
                {t.landingFeature3Desc}
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-6 py-5 text-xs text-[#9AB8CE]">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-[#F97316]" />
          <span>{t.landingPrivacy}</span>
        </div>
        <span>LSSM · SSI · Google Sheets &amp; Drive</span>
      </footer>
    </div>
  );
}
