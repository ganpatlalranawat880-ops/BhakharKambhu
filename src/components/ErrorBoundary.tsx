import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#1D1D1F] flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center space-y-4">
            <img
              src="/assets/hd/logo-hd.png"
              alt="Bhakhar Khambhu"
              className="w-16 h-16 mx-auto object-contain"
            />
            <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
            <p className="text-sm text-[#6E6E73] leading-relaxed">
              We ran into a display issue. Please refresh the page to continue exploring Bhakhar Khambhu&apos;s official website.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#007AFF] text-white text-sm font-medium hover:bg-[#0062CC] transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
