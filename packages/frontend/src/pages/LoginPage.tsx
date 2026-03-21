import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Button, Input, Card } from '../components';
import { OAuthButtons } from '../components/OAuthButtons';
import { TwoFactorVerify } from '../components/TwoFactorVerify';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [userId, setUserId] = useState('');
  const login = useAuthStore((state) => state.login);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await login(email, password);

      // Check if 2FA is required
      if (response.requires2FA) {
        setRequires2FA(true);
        setUserId(response.userId);
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FASuccess = (data: any) => {
    setAuth(data.user, data.accessToken, data.refreshToken);
    navigate('/');
  };

  const handle2FACancel = () => {
    setRequires2FA(false);
    setUserId('');
    setPassword('');
  };

  if (requires2FA) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-primary px-4">
        <TwoFactorVerify
          userId={userId}
          onSuccess={handle2FASuccess}
          onCancel={handle2FACancel}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-primary px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white text-2xl font-bold mb-4">
            N
          </div>
          <h1 className="text-3xl font-bold text-text-primary">Welcome back!</h1>
          <p className="mt-2 text-text-secondary">We're so excited to see you again!</p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-error-500/10 border border-error-500/20 p-3 text-sm text-error-400">
                {error}
              </div>
            )}

            <Input
              label="Email"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              placeholder="Enter your email"
            />

            <Input
              label="Password"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              placeholder="Enter your password"
            />

            <Button
              type="submit"
              disabled={isLoading}
              fullWidth
              size="lg"
            >
              {isLoading ? 'Logging in...' : 'Log In'}
            </Button>

            <OAuthButtons mode="login" />

            <div className="text-sm text-text-secondary text-center">
              Need an account?{' '}
              <Link to="/register" className="text-primary-500 hover:text-primary-400 font-medium transition-default">
                Register
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
