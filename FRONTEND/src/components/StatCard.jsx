const StatCard = ({ icon: Icon, label, value, color = 'primary-500', trend }) => {
  return (
    <div className="stat-card group">
      <div className={`w-12 h-12 rounded-xl bg-${color}/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
        {Icon && <Icon className={`w-6 h-6 text-${color}`} />}
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-muted text-sm mt-1">{label}</p>
      {trend !== undefined && (
        <p className={`text-xs mt-1 ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </p>
      )}
    </div>
  );
};

export default StatCard;
