import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthContext';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { Layout } from '@/components/Layout';
import { RequestList } from '@/pages/RequestList';
import { RequestForm } from '@/pages/RequestForm';
import { RequestDetail } from '@/pages/RequestDetail';
import { PortList } from '@/pages/PortList';
import { PortForm } from '@/pages/PortForm';
import { PortDetail } from '@/pages/PortDetail';

const queryClient = new QueryClient();

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<RequestList />} />
                <Route path="/requests/new" element={<RequestForm />} />
                <Route path="/requests/:id" element={<RequestDetail />} />
                <Route path="/ports" element={<PortList />} />
                <Route path="/ports/new" element={<PortForm />} />
                <Route path="/ports/:id" element={<PortDetail />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        </BrowserRouter>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
