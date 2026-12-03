import { useCallback, useEffect, useState } from 'react';
import { Download, Loader2, LogOut, RefreshCw, Search } from 'lucide-react';
import {
  ApiError,
  adminLogin,
  downloadAdminCsv,
  fetchAdminRequests,
  updateRequestStatus,
} from '../services/api.js';
import { REQUEST_STATUS_OPTIONS } from '../utils/discoverySchema.js';

const TOKEN_STORAGE_KEY = 'cynbit_admin_token';

const STATUS_BADGES = {
  new: 'bg-[#e3eff0] text-[#00474d]',
  reviewing: 'bg-[#ffddb3] text-[#291800]',
  contacted: 'bg-[#e6f4ea] text-[#13532d]',
  closed: 'bg-[#eceff0] text-[#455052]',
};

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const loadRequests = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    setListError('');
    try {
      const data = await fetchAdminRequests(token, {
        search: searchQuery,
        status: statusFilter,
        page,
        limit: 15,
      });
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken('');
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      setListError(err instanceof Error ? err.message : 'Unable to load discovery requests.');
    } finally {
      setLoadingList(false);
    }
  }, [token, searchQuery, statusFilter, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function handleLogin(event) {
    event.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const data = await adminLogin(password);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setItems([]);
  }

  async function handleStatusChange(id, nextStatus) {
    setUpdatingId(id);
    setListError('');
    try {
      const data = await updateRequestStatus(token, id, nextStatus);
      setItems((prev) => prev.map((row) => (row._id === id ? data.item : row)));
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleExport() {
    setIsExporting(true);
    setListError('');
    try {
      const blob = await downloadAdminCsv(token, {
        search: searchQuery,
        status: statusFilter,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'cynbit-discovery-requests.csv';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setIsExporting(false);
    }
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[#d0dcdd] bg-white p-6 shadow-xs sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-[#181c1d]">
            Discovery Team Triage
          </h1>
          <p className="mt-2 text-sm text-[#455052]">
            Sign in with the admin password to review submitted project briefs, update lead status,
            or export CSV records.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-semibold text-[#181c1d]">
                Admin password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] focus:border-[#006067] focus:bg-white"
              />
            </div>

            <div aria-live="polite">
              {authError && (
                <p className="text-sm font-semibold text-[#b42318]">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#006067] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#00474d] disabled:opacity-70"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-[#d0dcdd] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#181c1d] sm:text-3xl">
            Project Discovery Requests
          </h1>
          <p className="mt-1 text-sm text-[#455052]">
            {total} {total === 1 ? 'submission' : 'submissions'} matched
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#bdc9ca] bg-white px-4 py-2 text-sm font-semibold text-[#181c1d] hover:bg-[#edf4f4] disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#bdc9ca] bg-white px-4 py-2 text-sm font-semibold text-[#181c1d] hover:bg-[#edf4f4]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearchQuery(searchInput.trim());
          }}
          className="flex flex-1 gap-2"
        >
          <div className="flex-1">
            <label htmlFor="admin-search" className="sr-only">
              Search requests by name, company, email, or service
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#455052]"
                aria-hidden="true"
              />
              <input
                id="admin-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search company, name, email, or capability..."
                className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-white py-2 pr-3.5 pl-10 text-base text-[#181c1d] placeholder:text-[#667375]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#006067] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00474d]"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <label htmlFor="admin-status-filter" className="text-sm font-semibold text-[#181c1d]">
            Status
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="min-h-[44px] rounded-xl border border-[#bdc9ca] bg-white px-3.5 py-2 text-base text-[#181c1d]"
          >
            <option value="all">All statuses</option>
            {REQUEST_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadRequests}
            aria-label="Refresh requests"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#bdc9ca] bg-white text-[#181c1d] hover:bg-[#edf4f4]"
          >
            <RefreshCw className={`h-4 w-4 ${loadingList ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {listError && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[#f5c2c0] bg-[#fef3f2] p-4 text-sm font-semibold text-[#912018]"
        >
          {listError}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {loadingList && items.length === 0 ? (
          <div className="rounded-2xl border border-[#d0dcdd] bg-white p-8 text-center text-sm text-[#455052]">
            Loading discovery requests...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#d0dcdd] bg-white p-8 text-center text-sm text-[#455052]">
            No discovery requests match the current filter.
          </div>
        ) : (
          items.map((item) => {
            const isExpanded = expandedId === item._id;
            return (
              <article
                key={item._id}
                className="rounded-2xl border border-[#d0dcdd] bg-white p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#181c1d]">
                        {item.company}
                      </h2>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                          STATUS_BADGES[item.status] || STATUS_BADGES.new
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="inline-flex rounded-full border border-[#d0dcdd] bg-[#f7fafa] px-2.5 py-0.5 text-xs font-semibold text-[#455052]">
                        {item.aiGenerated ? 'Gemini AI' : 'Rule fallback'}
                      </span>
                    </div>
                    <p className="text-sm text-[#455052]">
                      {item.name} · {item.email}
                      {item.phone ? ` · ${item.phone}` : ''}
                    </p>
                    <p className="text-xs font-semibold text-[#006067]">
                      Recommended: {item.recommendedService} · Timeline: {item.timeline} · Size:{' '}
                      {item.companySize}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor={`status-${item._id}`} className="sr-only">
                      Update status for {item.company}
                    </label>
                    <select
                      id={`status-${item._id}`}
                      value={item.status}
                      disabled={updatingId === item._id}
                      onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3 py-2 text-sm font-semibold text-[#181c1d]"
                    >
                      {REQUEST_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item._id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-[#bdc9ca] bg-white px-4 py-2 text-sm font-semibold text-[#181c1d] hover:bg-[#edf4f4]"
                    >
                      {isExpanded ? 'Hide brief' : 'View brief'}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-[#e5eded] pt-4 text-sm text-[#181c1d]">
                    <div>
                      <p className="font-bold text-[#455052]">Submitted Problem</p>
                      <p className="mt-1 leading-relaxed">{item.description}</p>
                    </div>
                    {item.existingSystem?.hasExistingSystem && (
                      <div>
                        <p className="font-bold text-[#455052]">Existing System</p>
                        <p className="mt-1">
                          {item.existingSystem.details || 'Yes (no additional details provided)'}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-[#455052]">Generated Summary</p>
                      <p className="mt-1 leading-relaxed">{item.brief?.summary}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[#455052]">Suggested Approach</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {(item.brief?.suggestedApproach || []).map((stepText, idx) => (
                          <li key={idx}>{stepText}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-[#d0dcdd] pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#bdc9ca] bg-white px-4 py-2 text-sm font-semibold text-[#181c1d] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm font-medium text-[#455052]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#bdc9ca] bg-white px-4 py-2 text-sm font-semibold text-[#181c1d] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
