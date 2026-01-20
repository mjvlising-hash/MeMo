import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './contexts/AppContext';
import Navigation from './components/Layout/Navigation';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import ChatsPage from './pages/ChatsPage';
import ChatPage from './pages/ChatPage';
import ScannerPage from './pages/ScannerPage';
import ProfilePage from './pages/ProfilePage';
import CalendarPage from './pages/CalendarPage';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Toaster
          position="top-center"
          toastOptions={{
            success: {
              style: {
                background: '#F16D34',
                color: 'white',
              },
              iconTheme: {
                primary: 'white',
                secondary: '#F16D34',
              },
            },
            error: {
              style: {
                background: '#161E54',
                color: 'white',
              },
            },
          }}
        />
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/chats" element={<ChatsPage />} />
            <Route path="/chat/:chatId" element={<ChatPage />} />
            <Route path="/scanner" element={<ScannerPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/calendar" element={<CalendarPage />} />
          </Routes>
          <Navigation />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;