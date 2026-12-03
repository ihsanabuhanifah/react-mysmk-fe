import React from "react";
import { laporErrorClient } from "../utils/clientErrorReporter";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Terjadi kesalahan saat menampilkan halaman.",
    };
  }

  componentDidCatch(error, errorInfo) {
    laporErrorClient({
      source: "ErrorBoundary",
      message: error?.message || String(error),
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHome = () => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.href = "/";
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 font-poppins">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <span className="text-xl font-bold">!</span>
          </div>
          <h2 className="mb-2 text-lg font-semibold text-gray-800">
            Halaman mengalami kendala
          </h2>
          <p className="mb-4 text-sm text-gray-600">
            Laporan error sudah tercatat otomatis di server. Silakan muat ulang halaman atau kembali ke beranda.
          </p>
          {this.state.errorMessage && (
            <details className="mb-5 rounded-lg bg-gray-100 p-3 text-left text-xs text-gray-700">
              <summary className="cursor-pointer font-medium text-gray-600">
                Detail teknis error
              </summary>
              <p className="mt-2 break-words font-mono text-[11px] text-red-700">
                {this.state.errorMessage}
              </p>
            </details>
          )}
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-lg bg-[#18a558] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={this.handleHome}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
