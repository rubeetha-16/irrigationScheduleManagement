import React from 'react';

export const Badge = ({ status = 'scheduled', children }) => {
  const statusLower = status?.toLowerCase() || 'scheduled';
  const badgeClass =
    statusLower === 'completed' || statusLower === 'success'
      ? 'badge-completed'
      : statusLower === 'skipped' || statusLower === 'partial'
      ? 'badge-skipped'
      : statusLower === 'cancelled' || statusLower === 'failed'
      ? 'badge-cancelled'
      : 'badge-scheduled';

  return <span className={`badge ${badgeClass}`}>{children || status}</span>;
};
