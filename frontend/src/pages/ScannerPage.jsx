import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { QrCode, Camera, Zap, Users, TrendingUp, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';

const ScannerPage = () => {
  const navigate = useNavigate();
  const { currentUser, setChats, darkMode } = useApp();
  const [mode, setMode] = useState('scan');
  const [searchEmail, setSearchEmail] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleScan = async () => {
    setIsScanning(true);

    setTimeout(async () => {
      try {
        const mockQrCode = 'memo_12345_test';
        
        const response = await api.post('/scan', {
          scannedUserToken: mockQrCode
        }, {
          headers: {
            'x-user-id': currentUser._id
          }
        });

        const { connection, chat } = response.data;

        setChats(prev => [...prev, {
          id: chat._id,
          user: {
            id: connection.user2._id,
            name: connection.user2.name,
            email: connection.user2.email,
            role: connection.user2.role,
            position: connection.user2.role,
            company: 'TechCorp',
            interests: []
          },
          messages: [],
          connectedAt: connection.createdAt,
          aiSummary: connection.aiSummary || null
        }]);

        toast.success(`Connected with ${connection.user2.name}!`);
        navigate('/chats');
      } catch (error) {
        console.error('Scan error:', error);
        toast.error(error.response?.data?.message || 'Failed to scan QR code');
      } finally {
        setIsScanning(false);
      }
    }, 2500);
  };

  const handleSearchByEmail = async (e) => {
    e.preventDefault();
    if (!searchEmail.trim()) {
      toast.error('Please enter an email');
      return;
    }

    setIsSearching(true);

    try {
      const userResponse = await api.get(`/users/search?email=${searchEmail}`);
      const targetUser = userResponse.data.user;

      if (!targetUser) {
        toast.error('User not found');
        setIsSearching(false);
        return;
      }

      if (targetUser._id === currentUser._id) {
        toast.error('Cannot connect with yourself');
        setIsSearching(false);
        return;
      }

        const response = await api.post('/scan', {
          scannedUserToken: targetUser._id
        }, {
        headers: {
          'x-user-id': currentUser._id
        }
      });

      const { connection, chat } = response.data;

      setChats(prev => {
        const exists = prev.find(c => c.id === chat._id);
        if (exists) return prev;
        
        return [...prev, {
          id: chat._id,
          user: {
            id: targetUser._id,
            name: targetUser.name,
            email: targetUser.email,
            role: targetUser.role,
            position: targetUser.role,
            company: 'N/A',
            interests: []
          },
          messages: [],
          connectedAt: connection.createdAt,
          aiSummary: connection.aiSummary || null
        }];
      });

      toast.success(`Connected with ${targetUser.name}!`);
      setSearchEmail('');
      navigate('/chats');
    } catch (error) {
      console.error('Search error:', error);
      toast.error(error.response?.data?.message || 'Failed to connect');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-gradient-to-r from-primary to-accent'} sticky top-0 z-10 shadow-lg`}>
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <QrCode className={darkMode ? 'text-accent' : 'text-white'} size={32} />
            <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-white'}`}>Connect</h1>
          </div>
          
          <div className={`flex gap-2 ${darkMode ? 'bg-gray-700' : 'bg-white/20 backdrop-blur-sm'} p-1 rounded-xl`}>
            <button
              onClick={() => setMode('scan')}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                mode === 'scan'
                  ? darkMode
                    ? 'bg-accent text-white shadow-lg'
                    : 'bg-white text-primary shadow-lg'
                  : darkMode
                    ? 'text-gray-300 hover:text-white'
                    : 'text-white hover:bg-white/10'
              }`}
            >
              Scan QR
            </button>
            <button
              onClick={() => setMode('email')}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                mode === 'email'
                  ? darkMode
                    ? 'bg-accent text-white shadow-lg'
                    : 'bg-white text-primary shadow-lg'
                  : darkMode
                    ? 'text-gray-300 hover:text-white'
                    : 'text-white hover:bg-white/10'
              }`}
            >
              By Email
            </button>
            <button
              onClick={() => setMode('show')}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                mode === 'show'
                  ? darkMode
                    ? 'bg-accent text-white shadow-lg'
                    : 'bg-white text-primary shadow-lg'
                  : darkMode
                    ? 'text-gray-300 hover:text-white'
                    : 'text-white hover:bg-white/10'
              }`}
            >
              My QR
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {mode === 'scan' ? (
          <div className="space-y-6">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8 relative overflow-hidden`}>
              <div className="aspect-square relative flex items-center justify-center bg-gradient-to-br from-primary to-accent rounded-xl">
                <div className="absolute inset-4 border-4 border-white/50 rounded-xl">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl" />
                </div>

                {isScanning && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-1 bg-accentLight animate-scan" />
                  </div>
                )}

                <Camera className="text-white" size={80} />
              </div>

              <button
                onClick={handleScan}
                disabled={isScanning}
                className="w-full mt-6 bg-accent text-white py-4 rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isScanning ? 'Scanning...' : 'Start Scanning'}
              </button>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6`}>
              <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-primary'}`}>
                <Zap className="text-accent" size={20} />
                How It Works
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    1
                  </div>
                  <div>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Scan QR Code</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Point your camera at someone's QR code
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    2
                  </div>
                  <div>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Instant Connection</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Automatically create a connection
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    3
                  </div>
                  <div>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>AI Insights</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Get AI-powered networking suggestions
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : mode === 'email' ? (
          <div className="space-y-6">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-primary to-accent rounded-xl">
                  <Mail className="text-white" size={32} />
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-primary'}`}>
                    Connect by Email
                  </h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Search for users by their email
                  </p>
                </div>
              </div>

              <form onSubmit={handleSearchByEmail} className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSearching}
                  className="w-full bg-accent text-white py-4 rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearching ? 'Searching...' : 'Connect'}
                </button>
              </form>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6`}>
              <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-primary'}`}>
                <Users className="text-accent" size={20} />
                Perfect for Remote
              </h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Can't scan a QR code? No problem! Connect with anyone by simply entering their email address.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
              <div className="flex flex-col items-center">
                <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-primary'}`}>
                  My QR Code
                </h3>
                
                <div className="w-64 h-64 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-6 border-4 border-accent">
                  <div className="text-center">
                    <QrCode className="text-primary mx-auto mb-2" size={200} />
                    <p className="text-xs text-gray-500 font-mono">{currentUser?.qrCode || 'Loading...'}</p>
                  </div>
                </div>

                <div className={`${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-secondary to-accentLight'} rounded-xl p-4 w-full`}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                      {currentUser?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={`font-bold ${darkMode ? 'text-white' : 'text-primary'}`}>
                        {currentUser?.name}
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {currentUser?.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className={`px-3 py-1 ${darkMode ? 'bg-gray-600' : 'bg-white'} rounded-full text-xs font-medium capitalize ${darkMode ? 'text-white' : 'text-primary'}`}>
                      {currentUser?.role}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6`}>
              <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-primary'}`}>
                <Users className="text-accent" size={20} />
                Share Your Code
              </h3>
              <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Let others scan your QR code to connect instantly. Perfect for networking events!
              </p>
              <button className="w-full bg-accent text-white py-3 rounded-lg font-semibold hover:bg-opacity-90">
                Download QR Code
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(400%);
          }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ScannerPage;