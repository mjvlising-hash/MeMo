import { Calendar, Clock, MapPin, Check, X, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const BookingMessage = ({ booking, darkMode, isOwn }) => {
  const [showActions, setShowActions] = useState(booking.status === 'pending');

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const handleConfirm = () => {
    // TODO: Backend API call
    toast.success('Booking confirmed!');
    setShowActions(false);
  };

  const handleCancel = () => {
    // TODO: Backend API call
    toast.error('Booking cancelled');
    setShowActions(false);
  };

  const handleProposeNewTime = () => {
    // TODO: Open modal to propose new time
    toast('Propose new time - Coming soon');
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div
      className={`${
        darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      } border-2 rounded-2xl p-4 max-w-md shadow-lg`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
            <Calendar className="text-white" size={20} />
          </div>
          <span className={`font-bold ${darkMode ? 'text-white' : 'text-primary'}`}>
            Meeting Request
          </span>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
          {booking.status}
        </span>
      </div>

      {/* Booking Details */}
      <div className="space-y-2 mb-4">
        <h4 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          {booking.title}
        </h4>
        
        <div className="flex items-center gap-2 text-sm">
          <Clock className="text-accent" size={16} />
          <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            {formatDateTime(booking.date)}
          </span>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="text-accent" size={16} />
          <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            {booking.location}
          </span>
        </div>

        <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Duration: {booking.duration} minutes
        </div>
      </div>

      {/* Actions - Only show if pending and not your own message */}
      {showActions && !isOwn && (
        <div className="flex gap-2">
          <button
            onClick={handleConfirm}
            className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors font-medium"
          >
            <Check size={18} />
            Confirm
          </button>
          <button
            onClick={handleProposeNewTime}
            className="flex-1 flex items-center justify-center gap-2 bg-accent text-white py-2 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
          >
            <RefreshCw size={18} />
            Propose
          </button>
          <button
            onClick={handleCancel}
            className={`p-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} rounded-lg transition-colors`}
          >
            <X size={18} className={darkMode ? 'text-white' : 'text-gray-700'} />
          </button>
        </div>
      )}

      {booking.status === 'confirmed' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
          ✓ This meeting has been confirmed
        </div>
      )}

      {booking.status === 'cancelled' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
          ✗ This meeting has been cancelled
        </div>
      )}
    </div>
  );
};

export default BookingMessage;