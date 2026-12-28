import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { I18nProvider } from './lib/i18n-context';
import { ThemeProvider } from './lib/theme-context';
import { ToastProvider } from './lib/toast';
import { isAuthed } from './lib/auth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Board from './pages/Board';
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
                <Route path="/" element={<Navigate to="/project/mobile-app" replace />} />
                <Route path="/project/:id" element={<Board />} />
                <Route path="*" element={<Placeholder />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
