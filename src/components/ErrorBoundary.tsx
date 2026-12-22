import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorText: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorText: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorText: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'An unexpected error happened while loading this page. Please refresh and try again.';
      try {
        const parsed = JSON.parse(this.state.errorText) as { error?: string };
        if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
          friendly = 'You do not have permission to view or change this record. Please sign in with the right account.';
        }
      } catch {
        // Keep plain fallback copy
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12 text-ink">
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-8 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Reload app</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
