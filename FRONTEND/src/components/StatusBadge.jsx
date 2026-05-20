const statusConfig = {
  WAITING: { class: 'badge-waiting', label: 'Waiting' },
  CALLED: { class: 'badge-called', label: 'Called' },
  SERVING: { class: 'badge-serving', label: 'Serving' },
  PENDING: { class: 'badge-pending', label: 'Pending' },
  REFERRED: { class: 'badge-referred', label: 'Referred' },
  RESOLVED: { class: 'badge-resolved', label: 'Resolved' },
  CLOSED: { class: 'badge-closed', label: 'Closed' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { class: 'badge-closed', label: status };
  return (
    <span className={`badge ${config.class}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
