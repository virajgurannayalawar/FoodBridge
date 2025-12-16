export const USER_ROLES = {
  DONOR: 'donor',
  NGO: 'ngo',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin'
};

export const DONATION_STATUS = {
  WAITING_NGO: 'waiting_ngo',
  NGO_ASSIGNED: 'ngo_assigned',
  WAITING_VOLUNTEER: 'waiting_volunteer',
  VOLUNTEER_ASSIGNED: 'volunteer_assigned',
  PICKED_UP: 'picked_up',
  DELIVERED: 'delivered'
};

export const SERVICE_REQUEST_STATUS = {
  OPEN: 'open',
  ACCEPTED: 'accepted',
  PICKED_UP: 'picked_up',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

export const FOOD_UNITS = {
  GRAMS: 'g',
  KILOGRAMS: 'kg',
  LITERS: 'l',
  PIECES: 'pcs'
};

export const SOCKET_EVENTS = {
  // Donation lifecycle events
  NGO_ASSIGNED: 'donation:ngo_assigned',
  VOLUNTEER_ASSIGNED: 'donation:volunteer_assigned',
  PICKED_UP: 'donation:picked_up',
  DELIVERED: 'donation:delivered',
  
  // Request events
  NEW_REQUEST: 'request:new',
  REQUEST_ACCEPTED: 'request:accepted'
};
