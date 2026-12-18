import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

const BADGE_STYLES = {
  'Low Risk': {
    container: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    Icon: ShieldCheck,
  },
  Suspicious: {
    container: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    Icon: AlertTriangle,
  },
  'High Risk': {
    container: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    Icon: ShieldAlert,
  },
};

const RiskBadge = ({ classification }) => {
  const config = BADGE_STYLES[classification] || BADGE_STYLES['Low Risk'];
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.container}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {classification}
    </span>
  );
};

export default RiskBadge;
