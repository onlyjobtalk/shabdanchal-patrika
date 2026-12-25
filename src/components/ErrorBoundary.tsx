import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'अप्रत्याशित त्रुटि उत्पन्न हुई।' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] px-5">
          <div className="max-w-lg w-full bg-white border border-[#DED9CB] border-t-4 border-t-[#7A1E24] rounded-3xl p-8 space-y-4 text-center shadow-lg">
            <h1 className="font-display text-[26px] text-[#0D2447]">कुछ तकनीकी त्रुटि आई है</h1>
            <p className="text-[14px] text-[#464A56] leading-[1.7]">
              कृपया पृष्ठ को पुनः लोड करें। यदि समस्या बनी रहे तो संपादकीय टीम से संपर्क करें।
            </p>
            <p className="text-[12px] font-mono text-[#7A1E24] bg-[#FCF3F3] rounded-xl p-2.5 break-all">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#0D2447] hover:bg-[#7A1E24] text-white rounded-xl text-[14px] font-medium px-6 py-2.5 transition-colors cursor-pointer"
            >
              पृष्ठ पुनः लोड करें
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
