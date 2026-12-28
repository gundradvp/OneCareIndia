import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MobileLayout } from './components/MobileLayout';
import { PatientHomePage } from './pages/PatientHomePage';
import { EnquiryPage } from './pages/EnquiryPage';
import { JourneyPage } from './pages/JourneyPage';
import { ServicesPage } from './pages/ServicesPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { OpsDashboardPage } from './pages/OpsDashboardPage';

export function App() {
  return (
    <BrowserRouter>
      <MobileLayout>
        <Routes>
          <Route path="/" element={<PatientHomePage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/enquiry" element={<EnquiryPage />} />
          <Route path="/ops" element={<OpsDashboardPage />} />
        </Routes>
      </MobileLayout>
    </BrowserRouter>
  );
}

export default App;
