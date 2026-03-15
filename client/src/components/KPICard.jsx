const KPICard = ({ icon: Icon, label, value, iconBg = 'bg-accent-primary/15', iconColor = 'text-accent-primary' }) => {
  return (
    <div className="kpi-card">
      <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
        <Icon size={22} className={iconColor} />
      </div>
      <div>
        <p className="text-gray-400 text-xs font-medium">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
};

export default KPICard;
