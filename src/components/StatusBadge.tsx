interface StatusBadgeProps {
  status: 'active' | 'pending' | 'revoked' | 'expiring';
  label?: string;
}

const config = {
  active: { className: 'status-active', icon: '●', defaultLabel: 'Active' },
  pending: { className: 'status-pending', icon: '⏳', defaultLabel: 'Pending' },
  expiring: { className: 'status-expiring', icon: '⚠', defaultLabel: 'Expiring' },
  revoked: { className: 'status-revoked', icon: '✕', defaultLabel: 'Revoked' },
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${c.className}`}>
      <span>{c.icon}</span>
      {label || c.defaultLabel}
    </span>
  );
}
