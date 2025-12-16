 // backend/controllers/ngoController.js

import { findNearbyDonations } from '../services/geoService.js';
import { updateDonationStatus, createServiceRequest, getDonationDetails } from '../services/donationService.js';
import { getAllVolunteers, notifyVolunteersAboutRequest } from '../services/volunteerService.js';
import { notifyNgoAssigned } from '../services/socketService.js';
import { sendEmail } from '../services/emailService.js';
import User from '../models/User.js';
import { DONATION_STATUS } from '../utils/constants.js';

// GET /api/ngo/donations
export const listDonations = async (req, res, next) => {
  try {
    const { nearLng, nearLat, maxDistance = 50000 } = req.query;
    const ngoCoordinates = [parseFloat(nearLng), parseFloat(nearLat)];

    const donations = await findNearbyDonations(
      ngoCoordinates,
      parseInt(maxDistance),
      DONATION_STATUS.WAITING_NGO
    );

    res.json({
      count: donations.length,
      donations: donations.map(d => ({
        id: d._id,
        items: d.items,
        source: d.source,
        distance: Math.round(d.distance),
        distanceKm: (d.distance / 1000).toFixed(2),
        donor: {
          name: d.donor.name,
          phone: d.donor.phone,
          email: d.donor.email,
          address: d.donor.address,
        },
        createdAt: d.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/ngo/confirm
export const confirmDonation = async (req, res, next) => {
  try {
    const { donationId, ngoLocation } = req.body;

    const donation = await updateDonationStatus(donationId, DONATION_STATUS.NGO_ASSIGNED, { ngoId: req.user.id });
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    const serviceRequest = await createServiceRequest(
      donationId,
      req.user.id,
      donation.donorLocation,
      ngoLocation
    );

    const donor = await User.findById(donation.donorId);

    // WebSocket notify donor
    notifyNgoAssigned(donor._id, { name: req.user.name, email: req.user.email, phone: req.user.phone }, donationId);

    // Email notify donor - FIX: Pass single object with donor, ngo, donation
    await sendEmail(donor.email, 'ngoConfirmed', { donor, ngo: req.user, donation })
      .catch(err => console.error('Email failed:', err.message));

    const volunteers = await getAllVolunteers();
    notifyVolunteersAboutRequest(volunteers, donor, req.user, donation);

    res.json({
      message: 'Donation confirmed successfully',
      donationId: donation._id,
      serviceRequestId: serviceRequest._id,
      volunteersNotified: volunteers.length,
    });
  } catch (error) {
    next(error);
  }
};

// NEW: GET /api/ngo/donation/:id - Get donation status for NGO
export const getDonationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const donation = await getDonationDetails(id);

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    // Check if user is the assigned NGO
    const isAuthorized = donation.ngoId && donation.ngoId._id && donation.ngoId._id.toString() === req.user.id.toString();

    if (!isAuthorized) {
      return res.status(403).json({ error: 'Access denied. You are not assigned to this donation.' });
    }

    res.json({
      donation: {
        id: donation._id,
        items: donation.items,
        status: donation.status,
        createdAt: donation.createdAt,
        donorId: donation.donorId ? {
          _id: donation.donorId._id,
          name: donation.donorId.name,
          email: donation.donorId.email,
          phone: donation.donorId.phone,
        } : null,
        volunteerId: donation.volunteerId ? {
          _id: donation.volunteerId._id,
          name: donation.volunteerId.name,
          email: donation.volunteerId.email,
          phone: donation.volunteerId.phone,
        } : null,
      },
    });
  } catch (error) {
    next(error);
  }
};
