import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Overview' },
  { to: '/discover', label: 'Project Discovery' },
  { to: '/admin', label: 'Team Triage' },
];

export function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const closeButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      closeButtonRef.current?.focus();
    } else if (prevOpenRef.current) {
      menuButtonRef.current?.focus();
    }
    prevOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f7fafa] text-[#181c1d]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#006067] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#d0dcdd] bg-[#f7fafa]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#181c1d]"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#006067] text-xs font-extrabold text-white"
            >
              CD
            </span>
            <span>
              Cynbit <span className="font-medium text-[#455052]">Discovery Prototype</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-2 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#e3eff0] text-[#00474d]'
                      : 'text-[#455052] hover:bg-[#edf4f4] hover:text-[#181c1d]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/discover"
              className="ml-2 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#006067] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00474d]"
            >
              Start discovery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#d0dcdd] bg-white text-[#181c1d] hover:bg-[#edf4f4] md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          id="mobile-nav-drawer"
        >
          <div
            className="fixed inset-0 bg-[#181c1d]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#d0dcdd] px-4 py-3.5">
              <span className="font-display text-sm font-bold uppercase tracking-wider text-[#455052]">
                Navigation
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#d0dcdd] bg-[#f7fafa] text-[#181c1d] hover:bg-[#edf4f4]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile links" className="flex flex-col gap-1.5 p-4">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-base font-semibold ${
                      isActive
                        ? 'bg-[#e3eff0] text-[#00474d]'
                        : 'text-[#181c1d] hover:bg-[#f7fafa]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/discover"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#006067] px-5 py-3 text-base font-semibold text-white hover:bg-[#00474d]"
              >
                Start project discovery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </div>
      )}

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[#d0dcdd] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="max-w-md space-y-1">
            <p className="font-display text-sm font-bold text-[#181c1d]">
              Cynbit Smart Project Discovery
            </p>
            <p className="text-xs leading-relaxed text-[#455052]">
              Independent full-stack prototype built for evaluation. Not affiliated with or
              modifying Cynbit Technologies&apos; live production website.
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-4 text-sm font-medium text-[#455052]">
              <li>
                <Link to="/" className="inline-flex min-h-[44px] items-center hover:text-[#006067]">
                  Overview
                </Link>
              </li>
              <li>
                <Link
                  to="/discover"
                  className="inline-flex min-h-[44px] items-center hover:text-[#006067]"
                >
                  Start discovery
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex min-h-[44px] items-center hover:text-[#006067]"
                >
                  Team triage
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
