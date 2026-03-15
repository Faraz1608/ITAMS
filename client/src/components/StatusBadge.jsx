const StatusBadge = ({ status }) => {
  const styles = {
    Assigned: 'status-assigned',
    Available: 'status-available',
    Maintenance: 'status-maintenance',
    Pending: 'status-pending',
    Returned: 'status-pill bg-gray-500/15 text-gray-400',
    Active: 'status-assigned',
    Inactive: 'status-inactive',
    Employee: 'role-employee',
    Manager: 'role-manager',
    admin: 'role-manager',
    user: 'role-employee',
  };

  const dotColors = {
    Assigned: 'bg-accent-green',
    Available: 'bg-accent-blue',
    Maintenance: 'bg-accent-orange',
    Pending: 'bg-accent-orange',
    Active: 'bg-accent-green',
    Inactive: 'bg-accent-red',
    Employee: 'bg-accent-green',
    Manager: 'bg-accent-blue',
    admin: 'bg-accent-blue',
    user: 'bg-accent-green',
  };

  const displayText = {
    admin: 'Admin',
    user: 'Employee',
  };

  return (
    <span className={styles[status] || 'status-pill bg-gray-500/15 text-gray-400'}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status] || 'bg-gray-400'}`}></span>
      {displayText[status] || status}
    </span>
  );
};

export default StatusBadge;
