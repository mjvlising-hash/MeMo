import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, QrCode, User, PenSquare, Calendar } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

const Navigation = () => {
  const location = useLocation();
  const { darkMode } = useApp();
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const isActive = (path) => location.pathname === path;

  if (location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/onboarding') {
    return null;
  }

  const handleCreateChat = () => {
    setShowCreateMenu(false);
    alert('Create new chat - Connect with saved contacts');
  };

  const handleCreateGroup = () => {
    setShowCreateMenu(false);
    alert('Create group - Coming soon!');
  };

  return (
    <>
      {showCreateMenu && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setShowCreateMenu(false)}
        >
          <div 
            className={`absolute bottom-20 right-4 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-2 min-w-[200px]`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleCreateGroup}
              className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-xl transition-colors`}
            >
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="font-medium">New Group</span>
            </button>
            
            <button
              onClick={handleCreateChat}
              className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-xl transition-colors`}
            >
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span className="font-medium">New Message</span>
            </button>
          </div>
        </div>
      )}

      <nav className={`fixed bottom-0 left-0 right-0 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'} border-t shadow-lg z-30`}>
        <div className="max-w-lg mx-auto flex justify-around items-center py-2 px-1">
          <Link
            to="/chats"
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-all ${
              isActive('/chats') 
                ? 'text-accent' 
                : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <MessageCircle size={22} strokeWidth={isActive('/chats') ? 2.5 : 2} />
            <span className="text-xs font-medium">Chats</span>
          </Link>

          <Link
            to="/calendar"
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-all ${
              isActive('/calendar') 
                ? 'text-accent' 
                : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Calendar size={22} strokeWidth={isActive('/calendar') ? 2.5 : 2} />
            <span className="text-xs font-medium">Calendar</span>
          </Link>

          <Link
            to="/scanner"
            className={`flex flex-col items-center gap-1 transition-all ${
              isActive('/scanner') 
                ? 'text-accent scale-110' 
                : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <div className={`p-3 rounded-full ${
              isActive('/scanner') 
                ? 'bg-accent shadow-lg' 
                : 'bg-primary'
            }`}>
              <QrCode size={24} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xs font-medium mt-1">Scan</span>
          </Link>

          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-all ${
              showCreateMenu
                ? 'text-accent'
                : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <PenSquare size={22} strokeWidth={showCreateMenu ? 2.5 : 2} />
            <span className="text-xs font-medium">Create</span>
          </button>

          <Link
            to="/profile"
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-all ${
              isActive('/profile') 
                ? 'text-accent' 
                : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <User size={22} strokeWidth={isActive('/profile') ? 2.5 : 2} />
            <span className="text-xs font-medium">Profile</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Navigation;