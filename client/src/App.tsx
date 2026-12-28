import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import { MobileLayout } from './components/MobileLayout';
import { PatientHomePage } from './pages/PatientHomePage';
import { EnquiryPage } from './pages/EnquiryPage';
import { JourneyPage } from './pages/JourneyPage';
import { ServicesPage } from './pages/ServicesPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { OpsDashboardPage } from './pages/OpsDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MobileLayout>
          <Routes>
            <Route path="/" element={<PatientHomePage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/enquiry" element={<EnquiryPage />} />
            <Route path="/ops" element={<OpsDashboardPage />} />
          </Routes>
        </MobileLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
