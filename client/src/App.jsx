import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import UrlScanner from './pages/UrlScanner';
import MessageScanner from './pages/MessageScanner';
import ScanHistory from './pages/ScanHistory';
import NotFound from './pages/NotFound';

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/url-scanner" element={<UrlScanner />} />
        <Route path="/message-scanner" element={<MessageScanner />} />
        <Route path="/history" element={<ScanHistory />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

export default App;
