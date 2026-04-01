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
    // Ticket statuses
    Open: 'status-maintenance',
    'In Progress': 'status-pill bg-accent-cyan/15 text-accent-cyan',
    Resolved: 'status-assigned',
    Closed: 'status-pill bg-gray-500/15 text-gray-400',
    // Lifecycle statuses
    Procurement: 'status-pill bg-accent-primary/15 text-accent-primary',
    'In Stock': 'status-available',
    Deployed: 'status-assigned',
    Retired: 'status-pill bg-gray-500/15 text-gray-400',
    Disposed: 'status-inactive',
    // Request statuses
    Approved: 'status-assigned',
    Rejected: 'status-inactive',
    Fulfilled: 'status-pill bg-accent-cyan/15 text-accent-cyan',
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
    Open: 'bg-accent-orange',
    'In Progress': 'bg-accent-cyan',
    Resolved: 'bg-accent-green',
    Closed: 'bg-gray-400',
    Procurement: 'bg-accent-primary',
    'In Stock': 'bg-accent-blue',
    Deployed: 'bg-accent-green',
    Retired: 'bg-gray-400',
    Disposed: 'bg-accent-red',
    Approved: 'bg-accent-green',
    Rejected: 'bg-accent-red',
    Fulfilled: 'bg-accent-cyan',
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
