import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function SubscriptionSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    // Redirect to subscription page after 3 seconds
    const timer = setTimeout(() => {
      navigate('/subscription');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-background-secondary rounded-lg p-8 text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-16 h-16 text-success-500" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-4">
          Subscription Activated!
        </h1>
        <p className="text-text-secondary mb-6">
          Thank you for subscribing to NEXUS Premium. Your account has been upgraded
          and you now have access to all premium features.
        </p>
        <p className="text-text-muted text-sm">
          Redirecting you to your subscription page...
        </p>
      </div>
    </div>
  );
}
