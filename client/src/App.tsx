import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { MobileLayout } from './components/MobileLayout';
import { PatientHomePage } from './pages/PatientHomePage';
import { EnquiryPage } from './pages/EnquiryPage';
import { JourneyPage } from './pages/JourneyPage';
import { ServicesPage } from './pages/ServicesPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { OpsDashboardPage } from './pages/OpsDashboardPage';
import { LoginPage } from './pages/LoginPage';
import { HospitalsDirectoryPage } from './pages/HospitalsDirectoryPage';
import { HospitalDetailPage } from './pages/HospitalDetailPage';
import { DoctorsDirectoryPage } from './pages/DoctorsDirectoryPage';
import { SupportPage } from './pages/SupportPage';
import { FeatureDocsPage } from './pages/FeatureDocsPage';

function OpsRouteGuard({ children }: { children: React.ReactNode }) {
  const { isStaff, loading } = useAuth();
  if (loading) return <div className="p-6 text-center text-xs text-slate-500">Checking permissions...</div>;
  if (!isStaff) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MobileLayout>
          <Routes>
            <Route path="/" element={<PatientHomePage />} />
            <Route path="/hospitals" element={<HospitalsDirectoryPage />} />
            <Route path="/hospitals/:slug" element={<HospitalDetailPage />} />
            <Route path="/doctors" element={<DoctorsDirectoryPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/docs" element={<FeatureDocsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/enquiry" element={<EnquiryPage />} />
            <Route
              path="/ops"
              element={
                <OpsRouteGuard>
                  <OpsDashboardPage />
                </OpsRouteGuard>
              }
            />
          </Routes>
        </MobileLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
