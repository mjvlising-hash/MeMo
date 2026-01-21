import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import toast from 'react-hot-toast';
import { LogIn, Mail } from 'lucide-react';
import api from '../config/api';
import { initializeSocket } from '../config/socket';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/auth/request-code', { email });
      toast.success('Code sent to your email!');
      setStep(2);
    } catch (error) {
      console.error('Request code error:', error);
      toast.error(error.response?.data?.message || 'Failed to send code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/auth/verify-code', { email, code });
      
      const { user } = response.data;
      
      setCurrentUser({
        ...user,
        isAuthenticated: true
      });

      initializeSocket(user._id);
      
      toast.success('Login successful!');
      
      if (user.name) {
        navigate('/chats');
      } else {
        navigate('/onboarding');
      }
    } catch (error) {
      console.error('Verify code error:', error);
      toast.error(error.response?.data?.message || 'Invalid code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-white to-accentLight flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-primary mb-2">MEMO</h1>
          <p className="text-gray-600">Meaningful Moments</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {step === 1 ? (
            <>
              <div className="flex items-center gap-2 mb-6">
                <Mail className="text-primary" size={24} />
                <h2 className="text-2xl font-bold text-primary">Sign In</h2>
              </div>

              <form onSubmit={handleRequestCode} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Sending code...' : 'Send Login Code'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  We'll send a 6-digit code to your email
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-6">
                <LogIn className="text-primary" size={24} />
                <h2 className="text-2xl font-bold text-primary">Enter Code</h2>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-2">
                  We sent a code to:
                </p>
                <p className="font-semibold text-primary">{email}</p>
              </div>

              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    6-Digit Code
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-center text-2xl tracking-widest font-bold"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || code.length !== 6}
                  className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full text-gray-600 py-2 hover:text-gray-800"
                >
                  Use different email
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;