import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan sistem yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MarketingOS ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0F1A2C] flex items-center justify-center p-6 text-slate-100">
          <div className="max-w-lg w-full bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
            <div className="text-xs font-mono text-red-400">STATUS KESALAHAN APLIKASI</div>
            <h1 className="text-xl font-semibold text-white">
              Terjadi Gangguan pada Antarmuka
            </h1>
            <p className="text-sm text-slate-300 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
            >
              Muat Ulang Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
