import { Component, type ErrorInfo, type ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  showRetry?: boolean;
};

type ErrorBoundaryState = {
  hasError: boolean;
  errorMessage?: string;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: undefined,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "Something went wrong.",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary]", error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: undefined });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const {
      fallbackTitle = "We hit an unexpected issue",
      fallbackDescription = "Please try again. If this continues, refresh the page.",
      showRetry = true,
    } = this.props;

    return (
      <section
        role="alert"
        aria-live="assertive"
        className="mx-auto my-8 w-full max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900"
      >
        <h2 className="text-lg font-bold">{fallbackTitle}</h2>
        <p className="mt-2 text-sm text-red-800">{fallbackDescription}</p>
        {import.meta.env.DEV && this.state.errorMessage && (
          <p className="mt-3 rounded-md bg-red-100 px-3 py-2 text-xs font-medium">
            {this.state.errorMessage}
          </p>
        )}
        {showRetry && (
          <button
            type="button"
            onClick={this.handleRetry}
            className="mt-4 inline-flex items-center rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible-ring"
          >
            Try again
          </button>
        )}
      </section>
    );
  }
}