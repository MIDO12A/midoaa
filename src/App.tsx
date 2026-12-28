import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { I18nProvider } from './lib/i18n-context';
import { ThemeProvider } from './lib/theme-context';
import { ToastProvider } from './lib/toast';
import { isAuthed } from './lib/auth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Users from './pages/Users';
import Rooms from './pages/Rooms';
import Gifts from './pages/Gifts';
import Reports from './pages/Reports';
import Admins from './pages/Admins';
import Settings from './pages/Settings';
import Placeholder from './pages/Placeholder';

export default function App() {
  const [authed, setAuthed] = useState(isAuthed());

  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/login"
                element={authed ? <Navigate to="/" replace /> : <Login onSuccess={() => setAuthed(true)} />}
              />
              <Route
                element={authed ? <Layout onLogout={() => setAuthed(false)} /> : <Navigate to="/login" replace />}
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/users" element={<Users />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/gifts" element={<Gifts />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/admins" element={<Admins />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Placeholder />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
