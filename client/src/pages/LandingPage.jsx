import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Workflow } from 'lucide-react';

const CAPABILITY_TRANSLATIONS = [
  {
    problem: 'Manual ticket triage, repetitive document review, or voice support load',
    capability: 'AI Automation Suite',
    detail: 'Autonomous agents, LLM task pipelines, and audited AI integrations.',
  },
  {
    problem: 'Launching a new customer portal, SaaS product, or internal web tool',
    capability: 'Full-Stack Product Engineering',
    detail: 'End-to-end interface, API, and database delivery built for real usage.',
  },
  {
    problem: 'Slow legacy software, fragile spreadsheets, or billing systems that crash',
    capability: 'System Modernization & Backend',
    detail: 'Incremental migration, clean API boundaries, and stable data models.',
  },
  {
    problem: 'Downtime under traffic spikes or slow manual server deployments',
    capability: 'Cloud Infrastructure & Scaling',
    detail: 'Reliable hosting, CI/CD automation, caching, and capacity planning.',
  },
  {
    problem: 'Low organic search visibility, slow pages, or weak landing conversion',
    capability: 'Digital Marketing & Technical SEO',
    detail: 'Core Web Vitals, technical SEO hygiene, and measurable acquisition funnels.',
  },
  {
    problem: 'Teams copying leads and invoices by hand across CRM and chat tools',
    capability: 'CRM & Workflow Automation',
    detail: 'Reliable webhooks, API syncing, and single-source-of-truth lead records.',
  },
];

const WORKFLOW_HIGHLIGHTS = [
  {
    icon: Workflow,
    title: '1. Plain-language intake',
    body: 'Choose your business goal and explain the bottleneck without guessing technical jargon.',
  },
  {
    icon: Layers,
    title: '2. Verified capability match',
    body: 'Deterministic mapping pairs your goal and context with the right Cynbit engineering suite.',
  },
  {
    icon: ShieldCheck,
    title: '3. Actionable project brief',
    body: 'Receive a structured summary, suggested approach, and next step while saving the brief for review.',
  },
];

export default function LandingPage() {
  return (
    <div className="bg-[#f7fafa]">
      <section className="border-b border-[#d0dcdd] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-[#ffddb3] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#291800]">
              Guided Project Discovery
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#181c1d] sm:text-5xl sm:leading-[1.1]">
              Tell us what you&apos;re trying to solve.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#455052] sm:text-lg">
              Most businesses know the operational bottleneck before they know the technical
              architecture. Answer four short questions to turn a rough idea into a clear project
              brief mapped to Cynbit&apos;s software, AI, cloud, and growth capabilities.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/discover"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#006067] px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-[#00474d]"
              >
                Start project discovery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#bdc9ca] bg-[#f7fafa] px-6 py-3 text-base font-semibold text-[#181c1d] transition-colors hover:bg-[#edf4f4]"
              >
                See how it works
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#455052]">
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#006067]" aria-hidden="true" />
                4 short steps, under 2 minutes
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#006067]" aria-hidden="true" />
                Instant brief preview on completion
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#006067]" aria-hidden="true" />
                No technical jargon required
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#181c1d] sm:text-3xl">
            From rough problem statement to structured brief
          </h2>
          <p className="mt-2 text-base text-[#455052]">
            Designed to replace blank contact boxes with guided questions that help both your team
            and Cynbit&apos;s engineers prepare for a useful first conversation.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {WORKFLOW_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#d0dcdd] bg-white p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3eff0] text-[#006067]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#181c1d]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#455052]">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-[#d0dcdd] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#181c1d] sm:text-3xl">
              Business problems mapped to Cynbit capabilities
            </h2>
            <p className="mt-2 text-base text-[#455052]">
              You describe what is slowing the business down; the discovery engine recommends the
              matching technical service category.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITY_TRANSLATIONS.map((row) => (
              <div
                key={row.capability}
                className="flex flex-col justify-between rounded-2xl border border-[#d0dcdd] bg-[#f7fafa] p-5"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006067]">
                    {row.capability}
                  </p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#181c1d]">
                    {row.problem}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#455052]">{row.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#d0dcdd] bg-[#181c1d] text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Not sure which service fits your project?
            </h2>
            <p className="mt-2 text-base text-[#cbd5d6]">
              Walk through four quick steps and get a clear, plain-English project brief you can
              review right away.
            </p>
          </div>
          <Link
            to="/discover"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#ffddb3] px-7 py-3 text-base font-bold text-[#291800] transition-colors hover:bg-[#ffd096]"
          >
            Start project discovery
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
