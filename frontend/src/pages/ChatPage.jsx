import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { ArrowLeft, Send, Sparkles, Calendar, Mail, MoreVertical, Smile, Paperclip, FileText, Image as ImageIcon, X, Search, Trash2, AlertTriangle } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';
import BookingMessage from '../components/Chat/BookingMessage';
import AIMessage from '../components/Chat/AIMessage';
import TypingIndicator from '../components/Chat/TypingIndicator';
import BookingModal from '../components/Chat/BookingModal';
import AIPanel from '../components/Chat/AIPanel';
import api from '../config/api';
import { joinChat, leaveChat, sendMessage, startTyping, stopTyping, getSocket } from '../config/socket';

const ChatPage = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { chats, setChats, currentUser, darkMode } = useApp();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const chat = chats.find(c => c.id === chatId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages, isTyping]);

  useEffect(() => {
    const handleClickOutside = () => {
      setShowEmojiPicker(false);
      setShowAttachMenu(false);
      setShowOptionsMenu(false);
    };
    
    if (showEmojiPicker || showAttachMenu || showOptionsMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showEmojiPicker, showAttachMenu, showOptionsMenu]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!chatId || !currentUser) return;
      
      try {
        const response = await api.get(`/chats/${chatId}/messages`, {
          headers: {
            'x-user-id': currentUser._id
          }
        });

        const messages = response.data.items.map(msg => ({
          id: msg._id,
          clientMessageId: msg.clientMessageId,
          text: msg.body,
          senderId: msg.senderId,
          type: msg.type,
          timestamp: msg.createdAt
        }));

        setChats(prev => prev.map(c => {
          if (c.id === chatId) {
            return { ...c, messages: messages };
          }
          return c;
        }));
      } catch (error) {
        console.error('Load messages error:', error);
      }
    };

    loadMessages();
  }, [chatId, currentUser, setChats]);

  useEffect(() => {
    if (!chatId) return;

    const socket = getSocket();
    if (!socket) return;

    joinChat(chatId);

    const handleNewMessage = ({ message: msg }) => {
      const newMsg = {
        id: msg._id,
        clientMessageId: msg.clientMessageId,
        text: msg.body,
        senderId: msg.senderId,
        type: msg.type,
        timestamp: msg.createdAt
      };

      setChats(prev => prev.map(c => {
        if (c.id === chatId) {
          const exists = c.messages.find(m => m.clientMessageId === newMsg.clientMessageId);
          if (exists) return c;
          return { ...c, messages: [...c.messages, newMsg] };
        }
        return c;
      }));
    };

    const handleTyping = ({ userId, isTyping: typing }) => {
      if (userId !== currentUser?._id) {
        setIsTyping(typing);
      }
    };

    socket.on('message:new', handleNewMessage);
    socket.on('chat:typing', handleTyping);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('chat:typing', handleTyping);
      leaveChat(chatId);
    };
  }, [chatId, currentUser, setChats]);

  if (!chat) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
        <div className={`text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-2xl shadow-xl`}>
          <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-primary'}`}>Chat not found</h2>
          <button
            onClick={() => navigate('/chats')}
            className="bg-accent text-white px-6 py-3 rounded-lg hover:bg-opacity-90"
          >
            Back to chats
          </button>
        </div>
      </div>
    );
  }

  const handleViewAISuggestions = async () => {
    setLoadingAI(true);
    try {
      const response = await api.get(`/ai/chats/${chatId}/synergy`);
      setAiSuggestions(response.data.bullets || []);
      setShowAIPanel(true);
      toast.success('AI suggestions generated!');
    } catch (error) {
      console.error('AI suggestions error:', error);
      toast.error('Failed to get AI suggestions');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSendAIToChat = () => {
    if (!aiSuggestions || aiSuggestions.length === 0) return;

    const aiMessage = {
      id: Date.now().toString(),
      clientMessageId: `ai_${Date.now()}_${Math.random()}`,
      text: aiSuggestions.join('\n'),
      senderId: 'system',
      type: 'aiSuggestion',
      timestamp: new Date().toISOString()
    };

    setChats(prev => prev.map(c => {
      if (c.id === chatId) {
        return { ...c, messages: [...c.messages, aiMessage] };
      }
      return c;
    }));

    setShowAIPanel(false);
    toast.success('AI suggestions sent to chat!');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim()) {
      const clientMessageId = `msg_${Date.now()}_${Math.random()}`;
      const newMessage = {
        id: Date.now().toString(),
        clientMessageId: clientMessageId,
        text: message.trim(),
        senderId: currentUser?._id || '1',
        type: 'text',
        timestamp: new Date().toISOString()
      };

      setChats(prev => prev.map(c => {
        if (c.id === chatId) {
          return { ...c, messages: [...c.messages, newMessage] };
        }
        return c;
      }));

      const messageText = message.trim();
      setMessage('');
      setShowEmojiPicker(false);

      sendMessage(chatId, messageText, clientMessageId);
      stopTyping(chatId);
    }
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (e.target.value.trim()) {
      startTyping(chatId);
      
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(chatId);
      }, 2000);
    } else {
      stopTyping(chatId);
    }
  };

  const handleEmojiClick = (emojiData) => {
    setMessage(prev => prev + emojiData.emoji);
  };

  const handleDocumentUpload = () => {
    setShowAttachMenu(false);
    toast.success('Document upload - Coming soon!');
  };

  const handleImageUpload = () => {
    setShowAttachMenu(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      toast.success(`Image selected: ${file.name}`);
    }
  };

  const handleSearch = () => {
    setShowOptionsMenu(false);
    toast('Search - Coming soon!');
  };

  const handleDelete = () => {
    setShowOptionsMenu(false);
    toast.error('Delete chat - Coming soon!');
  };

  const handleReport = () => {
    setShowOptionsMenu(false);
    toast.error('Report user - Coming soon!');
  };

  const renderMessage = (msg) => {
    const isOwn = msg.senderId === (currentUser?._id || '1');

    if (msg.type === 'aiSuggestion') {
      return <AIMessage key={msg.id} message={msg} darkMode={darkMode} />;
    }

    if (msg.type === 'booking') {
      return (
        <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
          <BookingMessage booking={msg.booking} darkMode={darkMode} isOwn={isOwn} />
        </div>
      );
    }

    return (
      <div
        key={msg.id}
        className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3 animate-fadeIn`}
      >
        <div
          className={`max-w-[75%] px-4 py-3 rounded-2xl shadow-md ${
            isOwn
              ? 'bg-gradient-to-r from-accent to-secondary text-white rounded-br-sm'
              : darkMode 
                ? 'bg-gray-800 text-white rounded-bl-sm border border-gray-700'
                : 'bg-white text-gray-900 rounded-bl-sm border border-gray-100'
          }`}
        >
          <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{msg.text}</p>
          <p className={`text-xs mt-1 ${isOwn ? 'text-white/80' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            {new Date(msg.timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/20 to-white'}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-gradient-to-r from-primary to-secondary'} px-4 py-4 flex items-center gap-3 shadow-lg`}>
        <button
          onClick={() => navigate('/chats')}
          className={`${darkMode ? 'text-white hover:bg-gray-700' : 'text-white hover:bg-white/20'} p-2 rounded-lg transition-colors`}
        >
          <ArrowLeft size={24} />
        </button>

        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accentLight to-white flex items-center justify-center text-primary font-bold text-lg shadow-lg">
          {chat.user.name.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className={`font-bold truncate text-lg ${darkMode ? 'text-white' : 'text-white'}`}>{chat.user.name}</h2>
          <p className={`text-sm truncate ${darkMode ? 'text-gray-300' : 'text-secondary'}`}>
            {chat.user.role}
          </p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setShowBookingModal(true)}
            className={`${darkMode ? 'text-white hover:bg-gray-700' : 'text-white hover:bg-white/20'} p-2 rounded-lg transition-colors`}
          >
            <Calendar size={20} />
          </button>
          <button className={`${darkMode ? 'text-white hover:bg-gray-700' : 'text-white hover:bg-white/20'} p-2 rounded-lg transition-colors`}>
            <Mail size={20} />
          </button>
          <div className="relative">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowOptionsMenu(!showOptionsMenu);
              }}
              className={`${darkMode ? 'text-white hover:bg-gray-700' : 'text-white hover:bg-white/20'} p-2 rounded-lg transition-colors`}
            >
              <MoreVertical size={20} />
            </button>
            
            {showOptionsMenu && (
              <div 
                className={`absolute right-0 top-full mt-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl shadow-2xl p-2 min-w-[180px] z-50`}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={handleSearch}
                  className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-lg transition-colors`}
                >
                  <Search size={18} />
                  <span className="font-medium text-sm">Search</span>
                </button>
                
                <button
                  onClick={handleDelete}
                  className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-lg transition-colors`}
                >
                  <Trash2 size={18} />
                  <span className="font-medium text-sm">Delete</span>
                </button>
                
                <button
                  onClick={handleReport}
                  className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} text-red-500 rounded-lg transition-colors`}
                >
                  <AlertTriangle size={18} />
                  <span className="font-medium text-sm">Report</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {chat.aiSummary && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gradient-to-r from-secondary to-accentLight/30 border-accent/20'} border-b px-4 py-3`}>
          <div className="flex items-start gap-2">
            <Sparkles size={20} className="text-accent mt-0.5 flex-shrink-0" />
            <div>
              <p className={`text-sm font-bold mb-1 ${darkMode ? 'text-accent' : 'text-primary'}`}>AI-Generated Insights</p>
              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{chat.aiSummary}</p>
            </div>
          </div>
        </div>
      )}

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-sm border-gray-100'} border-b px-4 py-3 flex items-center justify-between`}>
        <div className="flex flex-wrap gap-2">
          {chat.user.interests?.map((interest, idx) => (
            <span
              key={idx}
              className={`px-3 py-1 text-xs rounded-full font-medium ${darkMode ? 'bg-gray-700 text-accent' : 'bg-gradient-to-r from-secondary to-accentLight/30 text-primary'}`}
            >
              {interest}
            </span>
          ))}
        </div>
        <button
          onClick={handleViewAISuggestions}
          disabled={loadingAI}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50 text-sm font-medium"
        >
          <Sparkles size={16} />
          {loadingAI ? 'Loading...' : 'AI Suggestions'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-32">
        {showAIPanel && (
          <div className="max-w-2xl mx-auto mb-4">
            <AIPanel 
              bullets={aiSuggestions}
              darkMode={darkMode}
              onClose={() => setShowAIPanel(false)}
              onSendToChat={handleSendAIToChat}
            />
          </div>
        )}

        {chat.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className={`text-center ${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-2xl shadow-lg max-w-sm`}>
              <div className="bg-gradient-to-br from-primary to-accent p-4 rounded-full inline-block mb-4">
                <Sparkles className="text-white" size={32} />
              </div>
              <p className={`mb-2 font-medium ${darkMode ? 'text-white' : 'text-gray-700'}`}>
                Start the conversation with {chat.user.name.split(' ')[0]}
              </p>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Connected on {new Date(chat.connectedAt).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {chat.messages.map((msg) => renderMessage(msg))}
            {isTyping && <TypingIndicator userName={chat.user.name} darkMode={darkMode} />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t px-4 py-3 shadow-lg relative mb-16`}>
        {showEmojiPicker && (
          <div 
            className="absolute bottom-full mb-2 right-4"
            onClick={(e) => e.stopPropagation()}
          >
            <EmojiPicker 
              onEmojiClick={handleEmojiClick}
              theme={darkMode ? 'dark' : 'light'}
              height={400}
            />
          </div>
        )}

        {showAttachMenu && (
          <div 
            className={`absolute bottom-full mb-2 left-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl shadow-2xl p-2 min-w-[180px]`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleDocumentUpload}
              className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-xl transition-colors`}
            >
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <FileText className="text-white" size={20} />
              </div>
              <span className="font-medium text-sm">Send Document</span>
            </button>
            
            <button
              onClick={handleImageUpload}
              className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-gray-900'} rounded-xl transition-colors`}
            >
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <ImageIcon className="text-white" size={20} />
              </div>
              <span className="font-medium text-sm">Attach Image</span>
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <form onSubmit={handleSendMessage} className="flex items-end gap-2 max-w-2xl mx-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowAttachMenu(!showAttachMenu);
              setShowEmojiPicker(false);
            }}
            className={`p-3 rounded-lg transition-colors flex-shrink-0 ${
              showAttachMenu 
                ? 'bg-accent text-white' 
                : darkMode 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {showAttachMenu ? <X size={22} /> : <Paperclip size={22} />}
          </button>

          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={handleTyping}
              placeholder="Type a message..."
              rows="1"
              className={`w-full resize-none border rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent max-h-32 ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
            
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowEmojiPicker(!showEmojiPicker);
                setShowAttachMenu(false);
              }}
              className={`absolute right-3 bottom-3 p-1 rounded-lg transition-colors ${
                showEmojiPicker 
                  ? 'text-accent' 
                  : darkMode 
                    ? 'text-gray-400 hover:text-gray-200' 
                    : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Smile size={20} />
            </button>
          </div>

          <button
            type="submit"
            disabled={!message.trim()}
            className="bg-gradient-to-r from-accent to-secondary text-white p-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 flex-shrink-0"
          >
            <Send size={22} />
          </button>
        </form>
      </div>

      <BookingModal 
        isOpen={showBookingModal} 
        onClose={() => setShowBookingModal(false)}
        chatUser={chat.user}
        darkMode={darkMode}
      />

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ChatPage;