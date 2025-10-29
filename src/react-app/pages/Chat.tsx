import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import ChatMessage from '@/react-app/components/ChatMessage';
import Navigation from '@/react-app/components/Navigation';
import { useChat } from '@/react-app/hooks/useChat';

export default function Chat() {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, loading, sending, error, sendMessage } = useChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || sending) return;
    
    const message = inputMessage.trim();
    setInputMessage('');
    await sendMessage(message);
  };

  const sendQuickMessage = async (message: string) => {
    if (sending) return;
    await sendMessage(message);
  };

  const quickMessages = [
    "How's my progress today?",
    "I completed my habit!",
    "I'm struggling with consistency",
    "What should I focus on?"
  ];

  return (
    <div className="relative h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-purple-100 px-4 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Your AI Coach</h1>
            <p className="text-sm text-gray-500">Here to support your journey</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="absolute top-[88px] bottom-[160px] left-0 right-0 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Welcome to your AI Coach!
            </h2>
            <p className="text-gray-600 mb-6">
              I'm here to help you build amazing habits and stay motivated on your journey.
            </p>
            <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
              {quickMessages.map((message, index) => (
                <button
                  key={index}
                  onClick={() => sendQuickMessage(message)}
                  disabled={sending}
                  className="p-3 text-sm bg-white rounded-xl border border-purple-100 text-gray-700 hover:bg-purple-50 transition-colors disabled:opacity-50"
                >
                  {message}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {sending && (
              <div className="flex gap-3 mb-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex items-center gap-1 px-4 py-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl rounded-bl-lg border border-purple-100">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input - Fixed at bottom */}
      <div className="absolute bottom-[80px] left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-purple-100 p-4 shadow-lg z-10">
        <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message here..."
            disabled={sending}
            className="flex-1 px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white placeholder-gray-500 disabled:opacity-50 text-gray-900"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || sending}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl transition-all duration-200 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
        
        {error && (
          <p className="text-red-500 text-sm mt-2 text-center max-w-4xl mx-auto">{error}</p>
        )}
      </div>

      <Navigation />
    </div>
  );
}
