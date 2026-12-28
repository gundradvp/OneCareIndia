import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { I18nProvider } from './lib/i18n';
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
import { PrivacyAttendantsPage } from './pages/PrivacyAttendantsPage';
import { PartnerPortalPage } from './pages/PartnerPortalPage';
import { BlogsPage } from './pages/BlogsPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { AgentPortalPage } from './pages/AgentPortalPage';
import { FeedbackPage } from './pages/FeedbackPage';

function PatientRouteGuard({ children }: { children: React.ReactNode }) {
  const { session, loading, isConfigured } = useAuth();
  if (loading) return <div className="p-6 text-center text-xs text-slate-500">Checking session...</div>;
  if (isConfigured && !session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function OpsRouteGuard({ children }: { children: React.ReactNode }) {
  const { isStaff, loading } = useAuth();
  if (loading) return <div className="p-6 text-center text-xs text-slate-500">Checking permissions...</div>;
  if (!isStaff) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PartnerRouteGuard({ children }: { children: React.ReactNode }) {
  const { isPartner, isStaff, loading } = useAuth();
  if (loading) return <div className="p-6 text-center text-xs text-slate-500">Checking permissions...</div>;
  if (!isPartner && !isStaff) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AgentRouteGuard({ children }: { children: React.ReactNode }) {
  const { isAgent, isStaff, loading } = useAuth();
  if (loading) return <div className="p-6 text-center text-xs text-slate-500">Checking permissions...</div>;
  if (!isAgent && !isStaff) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <MobileLayout>
            <Routes>
            <Route path="/" element={<PatientHomePage />} />
            <Route path="/hospitals" element={<HospitalsDirectoryPage />} />
            <Route path="/hospitals/:slug" element={<HospitalDetailPage />} />
            <Route path="/doctors" element={<DoctorsDirectoryPage />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/blogs/:slug" element={<BlogDetailPage />} />
            <Route
              path="/support"
              element={
                <PatientRouteGuard>
                  <SupportPage />
                </PatientRouteGuard>
              }
            />
            <Route
              path="/privacy"
              element={
                <PatientRouteGuard>
                  <PrivacyAttendantsPage />
                </PatientRouteGuard>
              }
            />
            <Route
              path="/feedback"
              element={
                <PatientRouteGuard>
                  <FeedbackPage />
                </PatientRouteGuard>
              }
            />
            <Route
              path="/partner"
              element={
                <PartnerRouteGuard>
                  <PartnerPortalPage />
                </PartnerRouteGuard>
              }
            />
            <Route
              path="/agent"
              element={
                <AgentRouteGuard>
                  <AgentPortalPage />
                </AgentRouteGuard>
              }
            />
            <Route path="/docs" element={<FeatureDocsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/journey"
              element={
                <PatientRouteGuard>
                  <JourneyPage />
                </PatientRouteGuard>
              }
            />
            <Route path="/services" element={<ServicesPage />} />
            <Route
              path="/documents"
              element={
                <PatientRouteGuard>
                  <DocumentsPage />
                </PatientRouteGuard>
              }
            />
            <Route
              path="/payments"
              element={
                <PatientRouteGuard>
                  <PaymentsPage />
                </PatientRouteGuard>
              }
            />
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
    </I18nProvider>
  );
}

export default App;
