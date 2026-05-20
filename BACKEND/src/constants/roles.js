const ROLES = {
  ADMIN: 'admin',
  RECEPTIONIST: 'receptionist',
  SUPPORT_AGENT: 'support_agent',
  MODERATOR: 'moderator',
  SUPERVISOR: 'supervisor',
};

const ROLE_PREFIXES = {
  admin: 'AD',
  receptionist: 'RC',
  support_agent: 'SA',
  moderator: 'MD',
  supervisor: 'SP',
};

const PREFIX_TO_ROLE = {
  AD: 'admin',
  RC: 'receptionist',
  SA: 'support_agent',
  MD: 'moderator',
  SP: 'supervisor',
};

const TICKET_STATUSES = {
  WAITING: 'WAITING',
  CALLED: 'CALLED',
  SERVING: 'SERVING',
  PENDING: 'PENDING',
  REFERRED: 'REFERRED',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
};

const USER_STATUSES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  AVAILABLE: 'available',
  BUSY: 'busy',
};

const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

module.exports = {
  ROLES,
  ROLE_PREFIXES,
  PREFIX_TO_ROLE,
  TICKET_STATUSES,
  USER_STATUSES,
  PRIORITIES,
};
