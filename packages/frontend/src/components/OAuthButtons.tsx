import { FcGoogle } from 'react-icons/fc';
import { FaGithub, FaDiscord } from 'react-icons/fa';

interface OAuthButtonsProps {
  mode?: 'login' | 'register';
}

export function OAuthButtons({ mode = 'login' }: OAuthButtonsProps) {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const handleOAuthLogin = (provider: 'google' | 'github' | 'discord') => {
    window.location.href = `${API_URL}/api/auth/${provider}`;
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-background-secondary text-gray-400">
            Or {mode} with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthLogin('google')}
          className="flex items-center justify-center px-4 py-2 border border-gray-600 rounded-md shadow-sm bg-background-tertiary hover:bg-background-secondary transition-colors"
        >
          <FcGoogle className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('github')}
          className="flex items-center justify-center px-4 py-2 border border-gray-600 rounded-md shadow-sm bg-background-tertiary hover:bg-background-secondary transition-colors"
        >
          <FaGithub className="h-5 w-5 text-white" />
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('discord')}
          className="flex items-center justify-center px-4 py-2 border border-gray-600 rounded-md shadow-sm bg-background-tertiary hover:bg-background-secondary transition-colors"
        >
          <FaDiscord className="h-5 w-5 text-indigo-400" />
        </button>
      </div>
    </div>
  );
}
