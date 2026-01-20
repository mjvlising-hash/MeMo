import { Sparkles, Lightbulb, TrendingUp, Users } from 'lucide-react';

const AIMessage = ({ message, darkMode }) => {
  const getIcon = () => {
    // Different icons based on AI suggestion type
    if (message.text.includes('connect')) return <Users className="text-accent" size={20} />;
    if (message.text.includes('suggest') || message.text.includes('recommend')) return <Lightbulb className="text-accent" size={20} />;
    if (message.text.includes('insight')) return <TrendingUp className="text-accent" size={20} />;
    return <Sparkles className="text-accent" size={20} />;
  };

  return (
    <div className="flex justify-center my-4">
      <div
        className={`max-w-[85%] ${
          darkMode 
            ? 'bg-gradient-to-r from-gray-800 to-gray-750 border-accent/30' 
            : 'bg-gradient-to-r from-secondary/30 to-accentLight/20 border-accent/20'
        } border-2 rounded-2xl p-4 shadow-lg`}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-white'} shadow-md flex-shrink-0`}>
            {getIcon()}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="text-accent" size={16} />
              <span className={`text-xs font-bold uppercase tracking-wide ${darkMode ? 'text-accent' : 'text-primary'}`}>
                AI Insight
              </span>
            </div>
            
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
              {message.text}
            </p>
            
            {message.timestamp && (
              <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {new Date(message.timestamp).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIMessage;