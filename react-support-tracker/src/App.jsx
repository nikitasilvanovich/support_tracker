import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import ClientAuth from './components/ClientAuth';
import AdminLayout from './components/AdminLayout';
import ClientDashboard from './components/ClientDashboard';
import Tickets from './components/Tickets';
import ClientTickets from './components/ClientTickets';
import Statuses from './components/Statuses';
import Tags from './components/Tags';
import apiService from './services/api';

function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [clientUser, setClientUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = apiService.getToken();
    if (token) {
      try {
        const response = await apiService.getCurrentUser();
        if (response.user.role === 'admin') {
          setAdminUser(response.user);
        } else {
          setClientUser(response.user);
        }
      } catch (error) {
        apiService.logout();
      }
    }
    setLoading(false);
  };

  const handleAdminLogin = (userData) => {
    setAdminUser(userData);
    setClientUser(null);
  };

  const handleClientLogin = (userData) => {
    setClientUser(userData);
    setAdminUser(null);
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
  };

  const handleClientLogout = () => {
    setClientUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={
          !clientUser ? (
            <ClientAuth onLogin={handleClientLogin} />
          ) : (
            <ClientDashboard user={clientUser} onLogout={handleClientLogout} />
          )
        }>
          {clientUser && (
            <>
              <Route index element={<ClientTickets user={clientUser} />} />
              <Route path="tickets" element={<ClientTickets user={clientUser} />} />
            </>
          )}
        </Route>

        <Route path="/admin/*" element={
          !adminUser ? (
            <Routes>
              <Route path="*" element={<Auth onLogin={handleAdminLogin} />} />
            </Routes>
          ) : (
            <Routes>
              <Route element={<AdminLayout user={adminUser} onLogout={handleAdminLogout} />}>
                <Route index element={<Navigate to="/admin/tickets" replace />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="statuses" element={<Statuses />} />
                <Route path="tags" element={<Tags />} />
              </Route>
            </Routes>
          )
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
