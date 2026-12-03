import { CheckCircle2, RotateCcw } from 'lucide-react';

export function BriefResult({ result, onStartOver }) {
  const { brief, recommendedService } = result;

  return (
    <section aria-labelledby="brief-heading" className="space-y-6">
      <div className="rounded-2xl border border-[#b7d6d8] bg-[#e9f4f5] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#006067]" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-[#00474d]">
              Your brief has been saved for the Cynbit team to review.
            </p>
            <p className="mt-1 text-sm text-[#324648]">
              Below is a structured project brief generated from your answers so both sides share
              the same starting context.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#d0dcdd] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5eded] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#455052]">
              Recommended Cynbit Capability
            </p>
            <h2
              id="brief-heading"
              tabIndex={-1}
              className="mt-1 font-display text-2xl font-extrabold text-[#181c1d] outline-none sm:text-3xl"
            >
              {recommendedService || brief.recommendedService}
            </h2>
          </div>
          <span className="inline-flex rounded-full bg-[#ffddb3] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#291800]">
            Project Brief Ready
          </span>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#455052]">
              Summary
            </h3>
            <p className="mt-2 text-base leading-relaxed text-[#181c1d]">{brief.summary}</p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#455052]">
              Why This Fits
            </h3>
            <p className="mt-2 text-base leading-relaxed text-[#181c1d]">{brief.reasoning}</p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#455052]">
              Suggested Approach
            </h3>
            <ol className="mt-3 space-y-2.5">
              {brief.suggestedApproach.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-3 text-base text-[#181c1d]">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#006067] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-[#d0dcdd] bg-[#f7fafa] p-4 sm:p-5">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#006067]">
              Recommended Next Step
            </h3>
            <p className="mt-1.5 text-base leading-relaxed text-[#181c1d]">{brief.nextStep}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[#e5eded] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#455052]">
            Reference ID: <span className="font-mono font-semibold text-[#181c1d]">{result.id}</span>
          </p>
          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#bdc9ca] bg-white px-5 py-2.5 text-sm font-semibold text-[#181c1d] transition-colors hover:bg-[#edf4f4]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Start over
          </button>
        </div>
      </div>
    </section>
  );
}
