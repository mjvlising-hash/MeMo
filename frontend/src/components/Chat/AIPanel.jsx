import { Sparkles, Send, X } from 'lucide-react';

const AIPanel = ({ bullets, darkMode, onClose, onSendToChat }) => {
  if (!bullets || bullets.length === 0) {
    return (
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-xl`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="text-accent" size={24} />
            <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-primary'}`}>AI Suggestions</h3>
          </div>
          <button onClick={onClose} className={`p-1 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
            <X className={darkMode ? 'text-white' : 'text-gray-700'} size={20} />
          </button>
        </div>
        <p className={`text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          No suggestions available yet. Continue the conversation to get AI insights.
        </p>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-xl max-w-2xl`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="text-accent" size={24} />
          <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-primary'}`}>AI Suggestions</h3>
        </div>
        <button onClick={onClose} className={`p-1 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
          <X className={darkMode ? 'text-white' : 'text-gray-700'} size={20} />
        </button>
      </div>

      <div className={`${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-secondary/20 to-accentLight/20'} rounded-xl p-4 mb-4`}>
        <ul className="space-y-3">
          {bullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-accent mt-1">•</span>
              <span className={`text-sm leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                {bullet}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onClose}
          className={`flex-1 py-3 rounded-lg font-semibold ${
            darkMode 
              ? 'bg-gray-700 text-white hover:bg-gray-600' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Close
        </button>
        <button
          onClick={onSendToChat}
          className="flex-1 bg-gradient-to-r from-accent to-secondary text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <Send size={18} />
          Send to Chat
        </button>
      </div>
    </div>
  );
};

export default AIPanel;