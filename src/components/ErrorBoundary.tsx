import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-center"
          role="alert"
        >
          <span className="text-5xl" aria-hidden="true">
            🚧
          </span>
          <h1 className="text-xl font-extrabold text-slate-900">
            前方路線臨時障礙，列車暫時停駛
          </h1>
          <p className="max-w-md text-sm text-slate-600">
            發生未預期的錯誤：
            <code className="mx-1 rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-800">
              {this.state.error.message}
            </code>
            重新載入後通常可恢復；若持續發生，歡迎到 repo 回報。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-slate-700"
          >
            重新載入
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
