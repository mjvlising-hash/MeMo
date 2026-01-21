import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Calendar as CalendarIcon, Clock, MapPin, User, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../config/api';

const CalendarPage = () => {
  const navigate = useNavigate();
  const { darkMode, currentUser } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookings = async () => {
      if (!currentUser) return;
      
      try {
        const response = await api.get('/calendar', {
          headers: {
            'x-user-id': currentUser._id
          }
        });

        const formattedBookings = response.data.bookings?.map(booking => ({
          id: booking._id,
          title: booking.title || 'Meeting',
          date: new Date(booking.datetime),
          duration: booking.duration || 60,
          location: booking.location || 'TBD',
          attendee: booking.attendeeName || 'Contact',
          status: booking.status,
          chatId: booking.chatId
        })) || [];

        setBookings(formattedBookings);
      } catch (error) {
        console.error('Load bookings error:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [currentUser]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleExportICS = (booking) => {
    toast('Download ICS file - Coming soon!');
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className={darkMode ? 'text-white' : 'text-primary'}>Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-secondary/30 to-white'}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-gradient-to-r from-primary to-accent'} sticky top-0 z-10 shadow-lg`}>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <CalendarIcon className={darkMode ? 'text-accent' : 'text-white'} size={32} />
              <div>
                <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-white'}`}>Calendar</h1>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-secondary'}`}>
                  {bookings.length} upcoming {bookings.length === 1 ? 'booking' : 'bookings'}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/chats')}
              className={`${darkMode ? 'bg-gray-700 text-white' : 'bg-white/20 backdrop-blur-sm text-white'} px-4 py-2 rounded-lg hover:bg-opacity-80 transition-colors`}
            >
              Back to Chats
            </button>
          </div>

          <div className="flex gap-2">
            {['month', 'week', 'day'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  view === v
                    ? darkMode 
                      ? 'bg-accent text-white' 
                      : 'bg-white text-primary'
                    : darkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6 mb-6`}>
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setMonth(newDate.getMonth() - 1);
                setSelectedDate(newDate);
              }}
              className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <ChevronLeft className={darkMode ? 'text-white' : 'text-gray-700'} size={24} />
            </button>
            
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-primary'}`}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            
            <button 
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setMonth(newDate.getMonth() + 1);
                setSelectedDate(newDate);
              }}
              className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <ChevronRight className={darkMode ? 'text-white' : 'text-gray-700'} size={24} />
            </button>
          </div>

          <button
            onClick={() => setSelectedDate(new Date())}
            className="text-accent hover:underline text-sm font-medium"
          >
            Today
          </button>
        </div>

        <div className="space-y-4">
          <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-primary'} mb-4`}>
            Upcoming Bookings
          </h3>

          {bookings.length === 0 ? (
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-12 text-center`}>
              <CalendarIcon className={`mx-auto mb-4 ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
              <h4 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-700'}`}>
                No bookings yet
              </h4>
              <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                Schedule meetings with your connections from the chat
              </p>
            </div>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-2xl shadow-lg p-6 border hover:shadow-xl transition-all`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-primary'}`}>
                        {booking.title}
                      </h4>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        {booking.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="text-accent" size={18} />
                        <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {formatDate(booking.date)} at {formatTime(booking.date)} ({booking.duration} min)
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <MapPin className="text-accent" size={18} />
                        <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {booking.location}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <User className="text-accent" size={18} />
                        <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {booking.attendee}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleExportICS(booking)}
                      className={`flex items-center gap-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} px-4 py-2 rounded-lg transition-colors`}
                    >
                      <Download size={16} className={darkMode ? 'text-white' : 'text-gray-700'} />
                      <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-700'}`}>
                        Export
                      </span>
                    </button>
                    
                    <button
                      onClick={() => navigate(`/chat/${booking.chatId}`)}
                      className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors text-sm font-medium"
                    >
                      Open Chat
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;