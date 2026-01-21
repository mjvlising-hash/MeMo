import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import toast from 'react-hot-toast';
import { Camera, Edit2, Save, X, LogOut, Moon, Sun } from 'lucide-react';
import api from '../config/api';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, darkMode, toggleDarkMode } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(currentUser || {
    name: 'Your Name',
    email: 'your@email.com',
    role: 'attendee',
    profileImage: null
  });

  const handleSave = async () => {
    try {
      const response = await api.patch(`/users/${currentUser._id}`, {
        name: editedUser.name,
        role: editedUser.role
      });
      
      setCurrentUser({
        ...currentUser,
        ...response.data.user
      });
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditedUser(currentUser);
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedUser({ ...editedUser, profileImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gradient-to-r from-primary to-secondary'} pt-8 pb-20`}>
        <div className="max-w-lg mx-auto px-4">
          <div className="flex justify-between items-start mb-6">
            <h1 className="text-2xl font-bold text-white">My Profile</h1>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 backdrop-blur-sm"
              >
                <Edit2 size={18} />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="bg-white/20 text-white p-2 rounded-lg hover:bg-white/30 backdrop-blur-sm"
                >
                  <X size={20} />
                </button>
                <button
                  onClick={handleSave}
                  className="bg-white text-primary px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2 font-medium"
                >
                  <Save size={18} />
                  Save
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-12">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6 mb-6`}>
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              {editedUser.profileImage ? (
                <img
                  src={editedUser.profileImage}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-lg">
                  {editedUser.name?.charAt(0).toUpperCase()}
                </div>
              )}
              
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-accent text-white p-2 rounded-full cursor-pointer hover:bg-opacity-90 shadow-lg">
                  <Camera size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={`text-sm font-medium mb-1 block ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedUser.name}
                  onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              ) : (
                <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{editedUser.name}</p>
              )}
            </div>

            <div>
              <label className={`text-sm font-medium mb-1 block ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Email
              </label>
              <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{editedUser.email}</p>
            </div>

            <div>
              <label className={`text-sm font-medium mb-1 block ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Role
              </label>
              {isEditing ? (
                <select
                  value={editedUser.role}
                  onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="attendee">Attendee</option>
                  <option value="organizer">Organizer</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="speaker">Speaker</option>
                </select>
              ) : (
                <p className={`capitalize ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{editedUser.role}</p>
              )}
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6 mb-6`}>
          <h3 className={`font-bold text-lg mb-4 ${darkMode ? 'text-white' : 'text-primary'}`}>Settings</h3>
          
          <div className={`flex items-center justify-between p-4 border rounded-lg ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="text-accent" size={20} /> : <Sun className="text-accent" size={20} />}
              <div>
                <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Dark Mode</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`w-12 h-6 rounded-full transition-colors ${
                darkMode ? 'bg-accent' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className={`w-full border-2 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
            darkMode 
              ? 'bg-gray-800 border-primary text-white hover:bg-gray-700' 
              : 'bg-white border-primary text-primary hover:bg-primary hover:text-white'
          }`}
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;