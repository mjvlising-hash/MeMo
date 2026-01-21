import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { MessageCircle, Search, Sparkles } from 'lucide-react';
import api from '../config/api';

const ChatsPage = () => {
  const { chats, setChats, currentUser, darkMode } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConnections = async () => {
      try {
        const response = await api.get('/connections', {
          headers: {
            'x-user-id': currentUser._id
          }
        });

        const formattedChats = response.data.connections.map(conn => ({
          id: conn.chatId,
          user: {
            id: conn.user._id,
            name: conn.user.name,
            email: conn.user.email,
            role: conn.user.role,
            position: conn.user.role,
            company: 'N/A',
            interests: []
          },
          messages: [],
          connectedAt: conn.connectedAt,
          aiSummary: conn.aiSummary,
          lastMessageAt: conn.lastMessageAt
        }));

        setChats(formattedChats);
      } catch (error) {
        console.error('Load connections error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser?._id) {
      loadConnections();
    }
  }, [currentUser, setChats]);

  const filteredChats = chats.filter(chat =>
    chat.user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 86400000) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className={darkMode ? 'text-white' : 'text-primary'}>Loading connections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gradient-to-r from-primary to-accent'} sticky top-0 z-10 shadow-lg ${darkMode ? 'border-b' : ''}`}>
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-white'}`}>Connections</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-secondary'}`}>
                {chats.length} {chats.length === 1 ? 'connection' : 'connections'}
              </p>
            </div>
            <div className={`${darkMode ? 'bg-gray-700' : 'bg-white/20 backdrop-blur-sm'} p-2 rounded-full`}>
              <Sparkles className={darkMode ? 'text-accent' : 'text-accentLight'} size={24} />
            </div>
          </div>
          
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} size={20} />
            <input
              type="text"
              placeholder="Search connections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 ${darkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-accent' : 'bg-white/90 backdrop-blur-sm text-gray-900 placeholder-gray-500 focus:ring-accentLight'} border-0 rounded-xl focus:outline-none focus:ring-2 shadow-lg`}
            />
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4">
        {filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className={`${darkMode ? 'bg-gradient-to-br from-gray-700 to-gray-800' : 'bg-gradient-to-br from-primary to-accent'} p-8 rounded-full mb-6 shadow-xl`}>
              <MessageCircle size={64} className="text-white" />
            </div>
            <h3 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-primary'}`}>
              {searchTerm ? 'No matches found' : 'No connections yet'}
            </h3>
            <p className={`text-center mb-8 max-w-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {searchTerm 
                ? 'Try searching with a different term'
                : 'Start networking by scanning QR codes at events'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => navigate('/scanner')}
                className="bg-gradient-to-r from-accent to-accentLight text-white px-8 py-4 rounded-xl font-semibold hover:shadow-xl transition-all transform hover:scale-105"
              >
                Scan QR Code
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredChats.map((chat, index) => (
              <div
                key={chat.id}
                onClick={() => navigate(`/chat/${chat.id}`)}
                className={`${darkMode ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' : 'bg-white border-gray-100'} rounded-2xl p-4 hover:shadow-xl cursor-pointer transition-all transform hover:scale-[1.02] border`}
                style={{
                  animation: `slideIn 0.3s ease-out ${index * 0.1}s both`
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary via-accent to-accentLight flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {chat.user.name.charAt(0).toUpperCase()}
                    </div>
                    {chat.messages.length === 0 && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-white animate-pulse" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between mb-1">
                      <h3 className={`font-bold truncate text-lg ${darkMode ? 'text-white' : 'text-primary'}`}>
                        {chat.user.name}
                      </h3>
                      {chat.lastMessageAt && (
                        <span className={`text-xs ml-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          {formatTimestamp(chat.lastMessageAt)}
                        </span>
                      )}
                    </div>
                    
                    <p className={`text-sm truncate mb-2 capitalize ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {chat.user.role}
                    </p>

                    {chat.messages.length > 0 ? (
                      <p className={`text-sm truncate ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        {chat.messages[chat.messages.length - 1].text}
                      </p>
                    ) : (
                      <div className="flex items-center gap-1 text-accent text-sm font-medium">
                        <Sparkles size={14} />
                        <span>New connection</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ChatsPage;