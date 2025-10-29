import { MessageCircle, CheckSquare } from 'lucide-react';
import { useLocation, Link } from 'react-router';

export default function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-purple-100 px-4 py-2 z-50">
      <div className="flex justify-around max-w-md mx-auto">
        <Link
          to="/chat"
          className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
            location.pathname === '/chat'
              ? 'text-purple-600 bg-purple-50'
              : 'text-gray-500 hover:text-purple-600'
          }`}
        >
          <MessageCircle className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Coach</span>
        </Link>
        
        <Link
          to="/habits"
          className={`flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
            location.pathname === '/habits'
              ? 'text-purple-600 bg-purple-50'
              : 'text-gray-500 hover:text-purple-600'
          }`}
        >
          <CheckSquare className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Habits</span>
        </Link>
      </div>
    </nav>
  );
}
