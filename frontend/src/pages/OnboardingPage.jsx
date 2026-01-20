import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import toast from 'react-hot-toast';
import { User, Sparkles } from 'lucide-react';
import api from '../config/api';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    role: 'attendee'
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleFinish = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.patch(`/users/${currentUser._id}`, formData);
      
      setCurrentUser({
        ...currentUser,
        ...response.data.user
      });
      
      toast.success('Profile completed!');
      navigate('/chats');
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-white to-accentLight flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Welcome to MEMO</h1>
          <p className="text-gray-600">Let's set up your profile</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-2 mb-6">
            <User className="text-primary" size={24} />
            <h2 className="text-2xl font-bold text-primary">Your Information</h2>
          </div>

          <form onSubmit={handleFinish} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="attendee">Attendee</option>
                <option value="organizer">Organizer</option>
                <option value="recruiter">Recruiter</option>
                <option value="speaker">Speaker</option>
              </select>
            </div>

            <div className="bg-gradient-to-r from-secondary to-accentLight p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-primary" size={20} />
                <h3 className="font-semibold text-primary">AI-Powered Networking</h3>
              </div>
              <p className="text-sm text-gray-700">
                Our AI will help you make meaningful connections at events
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Get Started'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;