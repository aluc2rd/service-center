import { Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import EditRequestPage from './pages/EditRequestPage';
import NewRequestPage from './pages/NewRequestPage';
import PaymentPage from './pages/PaymentPage';
import RepairOrdersPage from './pages/RepairOrdersPage';
import StatisticsPage from './pages/StatisticsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/repair-orders/new" element={<NewRequestPage />} />
        <Route path="/repair-orders/:id/edit" element={<EditRequestPage />} />
        <Route path="/repair-orders/:id/payment" element={<PaymentPage />} />
        <Route path="/" element={<RepairOrdersPage />} />
        <Route path="*" element={<RepairOrdersPage />} />
      </Routes>
    </ErrorBoundary>
  );
}
