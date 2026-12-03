import { DiscoveryFlow } from '../components/discovery/DiscoveryFlow.jsx';

export default function DiscoveryPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 max-w-2xl">
        <span className="inline-block rounded-full bg-[#ffddb3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#291800]">
          Project Discovery
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#181c1d] sm:text-4xl">
          Build your project brief
        </h1>
        <p className="mt-2 text-base text-[#455052]">
          Answer four guided steps so we can recommend the right Cynbit capability and prepare a
          practical project brief.
        </p>
      </div>

      <DiscoveryFlow />
    </div>
  );
}
