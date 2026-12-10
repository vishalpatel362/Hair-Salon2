import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SalonProvider } from './context/SalonContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ConceptAPage } from './pages/ConceptAPage';
import { ConceptBPage } from './pages/ConceptBPage';
import { ShowcaseHubPage } from './pages/ShowcaseHubPage';

export default function App() {
  return (
    <SalonProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ConceptAPage />} />
          <Route path="/concept-a" element={<ConceptAPage />} />
          <Route path="/concept-b" element={<ConceptBPage />} />
          <Route path="/hub" element={<ShowcaseHubPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SalonProvider>
  );
}
