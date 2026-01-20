const TypingIndicator = ({ userName, darkMode }) => {
  return (
    <div className="flex justify-start my-2">
      <div
        className={`px-4 py-3 rounded-2xl rounded-bl-sm ${
          darkMode ? 'bg-gray-800' : 'bg-white'
        } shadow-md`}
      >
        <div className="flex items-center gap-2">
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {userName} is typing
          </span>
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;