import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'An unexpected error occurred while loading Crumb & Whisk.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Quota exceeded')) {
          readable =
            'Daily database quota has been reached. Please try again tomorrow.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          readable =
            'You do not have permission to complete this database action. Please sign in with a verified Google account and try again.';
        } else {
          readable = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-stone-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-stone-200 bg-[#F7F5F2] p-8">
            <p className="text-xs font-medium text-rose-900">Crumb &amp; Whisk</p>
            <h1 className="mt-2 font-serif text-2xl font-medium text-stone-900">
              Something interrupted your bake
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
