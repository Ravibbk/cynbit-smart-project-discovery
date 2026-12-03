import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import LandingPage from './pages/LandingPage.jsx';

const DiscoveryPage = lazy(() => import('./pages/DiscoveryPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

function RouteFallback() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 text-sm font-medium text-[#455052]" role="status">
      Loading view...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/discover" element={<DiscoveryPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
