import { useNavigate, useRouteError } from 'react-router-dom';

export default function ErrorPage() {
  const error = useRouteError() as any;
  const navigate = useNavigate();

  const getErrorMessage = () => {
    if (error?.status === 404) {
      return {
        title: 'Page Not Found',
        message: "The page you're looking for doesn't exist or has been moved.",
        icon: (
          <svg className="w-16 h-16 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      };
    }

    if (error?.status === 403) {
      return {
        title: 'Access Denied',
        message: "You don't have permission to access this resource.",
        icon: (
          <svg className="w-16 h-16 text-error-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        ),
      };
    }

    return {
      title: 'Something Went Wrong',
      message: error?.message || 'An unexpected error occurred. Please try again later.',
      icon: (
        <svg className="w-16 h-16 text-error-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    };
  };

  const errorInfo = getErrorMessage();

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          {errorInfo.icon}
        </div>

        <h1 className="text-3xl font-bold text-text-primary mb-4">
          {errorInfo.title}
        </h1>

        <p className="text-text-secondary mb-8">
          {errorInfo.message}
        </p>

        {process.env.NODE_ENV === 'development' && error?.stack && (
          <div className="mb-6 p-4 bg-background-secondary rounded-lg text-left overflow-auto max-h-48">
            <pre className="text-xs text-error-400 font-mono whitespace-pre-wrap">
              {error.stack}
            </pre>
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-background-secondary hover:bg-background-tertiary text-text-primary rounded-lg transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}
