const STATUS_STYLES = {
  SUBMITTED: 'bg-secondary',
  UNDER_REVIEW: 'bg-info text-dark',
  ASSIGNED: 'bg-primary',
  IN_PROGRESS: 'bg-warning text-dark',
  RESOLVED: 'bg-success',
  CLOSED: 'bg-dark',
  REOPENED: 'bg-danger',
  REJECTED: 'bg-danger-subtle text-danger border border-danger',
};

const PRIORITY_STYLES = {
  LOW: 'bg-light text-dark border',
  MEDIUM: 'bg-info-subtle text-info-emphasis',
  HIGH: 'bg-warning text-dark',
  CRITICAL: 'bg-danger',
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLES[status] || 'bg-secondary'}`}>{status?.replace('_', ' ')}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_STYLES[priority] || 'bg-secondary'}`}>{priority}</span>;
}
