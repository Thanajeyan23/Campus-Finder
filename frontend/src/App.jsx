import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Home   from './pages/Home';
import Admin  from './pages/Admin';
import useAppStore from './store/useAppStore';

export default function App() {
  const darkMode = useAppStore((s) => s.darkMode);

  // Apply initial dark class on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark',  darkMode);
    document.documentElement.classList.toggle('light', !darkMode);
  }, [darkMode]);

  return (
    <div className={darkMode ? 'dark' : 'light'} style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/"      element={<Home />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            color: '#f0f0ff',
            border: '1px solid #2d2d4e',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#818cf8', secondary: '#1a1a2e' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1a2e' } },
          duration: 3500,
        }}
      />
    </div>
  );
}
