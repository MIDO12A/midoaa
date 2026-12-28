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
import Section from './pages/Section';
import Settings from './pages/Settings';
import Banners from './pages/Banners';
import GiftArt from './pages/GiftArt';
import Media from './pages/Media';
import Admins from './pages/Admins';
import Levels from './pages/Levels';
import AuditLog from './pages/AuditLog';
import Agencies from './pages/Agencies';
import Games from './pages/Games';
import Moderation from './pages/Moderation';
import Disbursement from './pages/Disbursement';
import WebViewEvents from './pages/WebViewEvents';
import GameWinBanners from './pages/GameWinBanners';
import GameLinks from './pages/GameLinks';
import AppScreens from './pages/AppScreens';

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
                <Route path="/users" element={<Users />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/gifts" element={<Gifts />} />
                <Route path="/reports" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/:tab" element={<Settings />} />
                <Route path="/banners" element={<Banners />} />
                <Route path="/banner-rotator" element={<Banners />} />
                <Route path="/gift-art" element={<GiftArt />} />
                <Route path="/gift-items" element={<GiftArt />} />
                <Route path="/gift-banners" element={<GiftArt />} />
                <Route path="/media" element={<Media />} />
                <Route path="/admins" element={<Admins />} />
                <Route path="/super-admin" element={<Admins />} />
                <Route path="/levels" element={<Levels />} />
                <Route path="/store" element={<Levels />} />
                <Route path="/notifications" element={<Levels />} />
                <Route path="/audit" element={<AuditLog />} />
                <Route path="/admin-reports" element={<AuditLog />} />
                <Route path="/agencies" element={<Agencies />} />
                <Route path="/agency" element={<Agencies />} />
                <Route path="/games" element={<Games />} />
                <Route path="/game-pool" element={<Games />} />
                <Route path="/events" element={<Games />} />
                <Route path="/policies" element={<Games />} />
                <Route path="/moderation" element={<Moderation />} />
                <Route path="/content-review" element={<Moderation />} />
                <Route path="/management-disbursement" element={<Disbursement />} />
                <Route path="/recharge-activation" element={<Disbursement />} />
                <Route path="/webview-events" element={<WebViewEvents />} />
                <Route path="/game-win-banners" element={<GameWinBanners />} />
                <Route path="/game-links" element={<GameLinks />} />
                <Route path="/app-screens" element={<AppScreens />} />
                <Route path="/screen-assets" element={<AppScreens />} />
                <Route path="*" element={<Section />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
