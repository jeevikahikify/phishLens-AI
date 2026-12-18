import { useState } from 'react';
import { AlertCircle, Loader2, MailWarning, Sparkles, X } from 'lucide-react';
import { scanMessage } from '../services/scanService';
import { CLIENT_INPUT_LIMITS, validateMessageInput } from '../utils/validators';
import AnalysisResultCard from '../components/scanner/AnalysisResultCard';

const SAMPLE_MESSAGES = [
  {
    label: 'Normal Email',
    text: 'Hi team, please find the agenda for tomorrow morning engineering sync at 10:00 AM.',
  },
  {
    label: 'Suspicious Urgency',
    text: 'Urgent action required: please verify your account within 24 hours to avoid service interruption.',
  },
  {
    label: 'High-Risk Credential Phish',
    text: 'Final notice: your account has been suspended due to unauthorized access. Reply with your password immediately or verify at http://192.168.1.45/paypal/login-verify.php',
  },
];

const MessageScanner = () => {
  const [messageInput, setMessageInput] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setApiError('');

    const check = validateMessageInput(messageInput);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setLoading(true);
    try {
      const scan = await scanMessage(check.normalized);
      setScanResult(scan);
    } catch (err) {
      setApiError(err.message || 'Unable to analyze message right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessageInput('');
    setValidationError('');
    setApiError('');
    setScanResult(null);
  };

  const handleSampleClick = (sampleText) => {
    setMessageInput(sampleText);
    setValidationError('');
    setApiError('');
  };

  const charCount = messageInput.length;
  const isNearLimit = charCount > CLIENT_INPUT_LIMITS.MESSAGE_MAX_LENGTH * 0.9;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Message Scanner</h1>
        <p className="mt-1 text-sm text-slate-400">
          Paste suspicious emails or SMS texts to detect urgency pressure, credential requests, payment scams, and embedded phishing links.
        </p>
      </div>

      {/* Message Input Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-navy-700/80 bg-navy-900/90 p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="message-scanner-input"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white"
          >
            <MailWarning className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            Email or Message Content
          </label>
          <span
            className={`font-mono text-xs ${
              isNearLimit ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {charCount.toLocaleString()} / {CLIENT_INPUT_LIMITS.MESSAGE_MAX_LENGTH.toLocaleString()}
          </span>
        </div>

        <textarea
          id="message-scanner-input"
          rows={6}
          value={messageInput}
          onChange={(e) => {
            setMessageInput(e.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder="Paste the suspicious email body or SMS message here..."
          aria-invalid={Boolean(validationError)}
          className={`w-full rounded-lg border bg-navy-950 p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 ${
            validationError
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500'
              : 'border-navy-700 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />

        {(validationError || apiError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{validationError || apiError}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              Try sample:
            </span>
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleSampleClick(sample.text)}
                className="rounded-md border border-navy-700 bg-navy-800/80 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-blue-500/40 hover:text-white"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2.5">
            {messageInput && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-navy-700 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {loading ? 'Analyzing...' : 'Analyze Message'}
            </button>
          </div>
        </div>
      </form>

      {/* Analysis Result */}
      {scanResult && <AnalysisResultCard scan={scanResult} showSuccessBanner />}
    </div>
  );
};

export default MessageScanner;
