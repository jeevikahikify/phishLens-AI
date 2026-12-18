import { useState } from 'react';
import { AlertCircle, Link2, Loader2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { scanUrl } from '../services/scanService';
import { CLIENT_INPUT_LIMITS, validateUrlInput } from '../utils/validators';
import AnalysisResultCard from '../components/scanner/AnalysisResultCard';

const SAMPLE_URLS = [
  { label: 'Low Risk Example', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { label: 'Suspicious Shortener', url: 'https://bit.ly/verify-account-now' },
  { label: 'High-Risk IP Link', url: 'http://192.168.1.45/paypal/login-verify.php?token=123' },
];

const UrlScanner = () => {
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setApiError('');

    const check = validateUrlInput(urlInput);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setLoading(true);
    try {
      const scan = await scanUrl(check.normalized);
      setScanResult(scan);
    } catch (err) {
      setApiError(err.message || 'Unable to analyze URL right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUrlInput('');
    setValidationError('');
    setApiError('');
    setScanResult(null);
  };

  const handleSampleClick = (sampleUrl) => {
    setUrlInput(sampleUrl);
    setValidationError('');
    setApiError('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">URL Scanner</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect web links for phishing patterns, deceptive domains, and obfuscation without ever visiting the destination.
        </p>
      </div>

      {/* URL Input Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-navy-700/80 bg-navy-900/90 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="url-scanner-input" className="text-sm font-semibold text-white">
            Target URL
          </label>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Static string check only — destination is never opened
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Link2
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="url-scanner-input"
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (validationError) setValidationError('');
              }}
              maxLength={CLIENT_INPUT_LIMITS.URL_MAX_LENGTH}
              placeholder="https://example.com/account/login"
              aria-invalid={Boolean(validationError)}
              className={`w-full rounded-lg border bg-navy-950 py-2.5 pl-10 pr-9 font-mono text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 ${
                validationError
                  ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500'
                  : 'border-navy-700 focus:border-blue-500 focus:ring-blue-500'
              }`}
            />
            {urlInput && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear URL input"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {loading ? 'Analyzing...' : 'Analyze URL'}
          </button>
        </div>

        {/* Inline Validation or API Error */}
        {(validationError || apiError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{validationError || apiError}</span>
          </div>
        )}

        {/* Quick-fill Test Samples */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            Try sample:
          </span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSampleClick(sample.url)}
              className="rounded-md border border-navy-700 bg-navy-800/80 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-blue-500/40 hover:text-white"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </form>

      {/* Analysis Result */}
      {scanResult && <AnalysisResultCard scan={scanResult} showSuccessBanner />}
    </div>
  );
};

export default UrlScanner;
