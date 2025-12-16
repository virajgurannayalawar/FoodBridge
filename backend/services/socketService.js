import { getIO } from '../config/socket.js';
import { SOCKET_EVENTS } from '../utils/constants.js';

// Emit event to specific user
export const emitToUser = (userId, eventName, data) => {
  try {
    const io = getIO();
    io.to(userId.toString()).emit(eventName, data);
    console.log(`🔌 Emitted ${eventName} to user ${userId}`);
  } catch (error) {
    console.error('❌ Socket emit error:', error.message);
  }
};

// Emit NGO assignment notification
export const notifyNgoAssigned = (donorId, ngoDetails, donationId) => {
  emitToUser(donorId, SOCKET_EVENTS.NGO_ASSIGNED, {
    donationId,
    ngo: ngoDetails,
    timestamp: new Date()
  });
};

// Emit volunteer assignment notification
export const notifyVolunteerAssigned = (donorId, ngoId, volunteerDetails, donationId) => {
  emitToUser(donorId, SOCKET_EVENTS.VOLUNTEER_ASSIGNED, {
    donationId,
    volunteer: volunteerDetails,
    timestamp: new Date()
  });

  emitToUser(ngoId, SOCKET_EVENTS.VOLUNTEER_ASSIGNED, {
    donationId,
    volunteer: volunteerDetails,
    timestamp: new Date()
  });
};

// Emit pickup confirmation
export const notifyPickup = (donorId, ngoId, volunteerId, donationId) => {
  const eventData = {
    donationId,
    status: 'picked_up',
    timestamp: new Date()
  };

  emitToUser(donorId, SOCKET_EVENTS.PICKED_UP, eventData);
  emitToUser(ngoId, SOCKET_EVENTS.PICKED_UP, eventData);
  emitToUser(volunteerId, SOCKET_EVENTS.PICKED_UP, eventData);
};

// Emit delivery confirmation
export const notifyDelivery = (donorId, ngoId, volunteerId, donationId) => {
  const eventData = {
    donationId,
    status: 'delivered',
    timestamp: new Date()
  };

  emitToUser(donorId, SOCKET_EVENTS.DELIVERED, eventData);
  emitToUser(ngoId, SOCKET_EVENTS.DELIVERED, eventData);
  emitToUser(volunteerId, SOCKET_EVENTS.DELIVERED, eventData);
};

// Notify volunteers about new request
export const notifyNewRequest = (volunteerIds, requestDetails) => {
  volunteerIds.forEach(volunteerId => {
    emitToUser(volunteerId, SOCKET_EVENTS.NEW_REQUEST, requestDetails);
  });
};
