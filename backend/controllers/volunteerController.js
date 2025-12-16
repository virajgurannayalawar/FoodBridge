 // backend/controllers/volunteerController.js

import {
  getOpenServiceRequests,
  acceptServiceRequest,
  updateDonationStatus,
} from '../services/donationService.js';

import ServiceRequest from '../models/ServiceRequest.js';
import Donation from '../models/Donation.js';
import Metrics from '../models/Metrics.js';
import User from '../models/User.js';
import { notifyVolunteerAssigned, notifyPickup, notifyDelivery } from '../services/socketService.js';
import { sendEmail } from '../services/emailService.js';
import { DONATION_STATUS, SERVICE_REQUEST_STATUS } from '../utils/constants.js';

// GET /api/volunteer/requests/:id - Get single request details
export const getSingleRequest = async (req, res, next) => {
  try {
    const request = await ServiceRequest.findById(req.params.id)
      .populate({
        path: 'donationId',
        model: 'Donation',
        populate: {
          path: 'donorId',
          model: 'User',
          select: 'name email address',
        },
      })
      .populate('ngoId', 'name address')
      .populate('volunteerId', 'name');

    if (!request) {
      return res.status(404).json({ error: 'Service Request not found' });
    }

    // Authorization check: Must be the assigned volunteer or unassigned
    if (request.volunteerId && request.volunteerId._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Access denied. Not your assigned request.' });
    }

    // Return flattened data matching frontend expectation
    res.json({
      request: {
        id: request._id,
        donationId: request.donationId._id,
        items: request.donationId.items,
        status: request.status,
        pickupLocation: request.pickupLocation,
        deliveryLocation: request.deliveryLocation,
        donor: {
          name: request.donationId.donorId ? request.donationId.donorId.name : 'N/A',
          address: request.donationId.donorId ? request.donationId.donorId.address : 'N/A',
        },
        ngo: {
          name: request.ngoId ? request.ngoId.name : 'N/A',
          address: request.ngoId ? request.ngoId.address : 'N/A',
        },
        volunteer: request.volunteerId ? { name: request.volunteerId.name } : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/volunteer/requests - List all open requests
export const listRequests = async (req, res, next) => {
  try {
    const requests = await getOpenServiceRequests();
    res.json({
      count: requests.length,
      requests: requests.map(r => ({
        id: r._id,
        donationId: r.donationId._id,
        items: r.donationId.items,
        pickupLocation: r.pickupLocation,
        deliveryLocation: r.deliveryLocation,
        ngo: {
          name: r.ngoId.name,
          email: r.ngoId.email,
          phone: r.ngoId.phone,
          address: r.ngoId.address,
        },
        donor: {
          name: r.donationId.donorId.name,
          address: r.donationId.donorId.address,
        },
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/volunteer/accept
export const acceptRequest = async (req, res, next) => {
  try {
    const { requestId } = req.body;

    const request = await acceptServiceRequest(requestId, req.user.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const donation = request.donationId;
    const ngo = request.ngoId;

    // WebSocket notify donor + NGO
    notifyVolunteerAssigned(
      donation.donorId,
      ngo._id,
      { name: req.user.name, email: req.user.email, phone: req.user.phone },
      donation._id
    );

    // Email notify donor + NGO
    const donorUser = await User.findById(donation.donorId);
    if (donorUser) {
      await sendEmail(donorUser.email, 'volunteerAssigned', { donor: donorUser, ngo, volunteer: req.user, donation })
        .catch(err => console.error('Email failed', err.message));
    }
    await sendEmail(ngo.email, 'volunteerAssigned', { donor: donorUser, ngo, volunteer: req.user, donation })
      .catch(err => console.error('Email failed', err.message));

    res.json({
      message: 'Request accepted successfully',
      requestId: request._id,
      donationId: donation._id,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/volunteer/pickup
export const confirmPickup = async (req, res, next) => {
  try {
    const { donationId } = req.body;
    const donation = await updateDonationStatus(donationId, DONATION_STATUS.PICKED_UP);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    await ServiceRequest.findOneAndUpdate(
      { donationId: donation._id },
      { status: SERVICE_REQUEST_STATUS.PICKED_UP }
    );

    notifyPickup(donation.donorId, donation.ngoId, req.user.id, donationId);

    const donor = await User.findById(donation.donorId);
    const ngo = await User.findById(donation.ngoId);
    if (donor) {
      await sendEmail(donor.email, 'pickupConfirmed', { donor, ngo, volunteer: req.user })
        .catch(err => console.error('Email failed', err.message));
    }
    if (ngo) {
      await sendEmail(ngo.email, 'pickupConfirmed', { donor, ngo, volunteer: req.user })
        .catch(err => console.error('Email failed', err.message));
    }

    res.json({ message: 'Pickup confirmed', donationId: donation._id, status: donation.status });
  } catch (error) {
    next(error);
  }
};

// POST /api/volunteer/deliver
export const confirmDelivery = async (req, res, next) => {
  try {
    const { donationId } = req.body;
    const donation = await updateDonationStatus(donationId, DONATION_STATUS.DELIVERED);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    await ServiceRequest.findOneAndUpdate(
      { donationId: donation._id },
      { status: SERVICE_REQUEST_STATUS.DELIVERED }
    );

    const totalKg = donation.items.reduce((sum, item) => {
      const kg = item.unit === 'kg'
        ? item.quantity
        : item.unit === 'g'
          ? item.quantity / 1000
          : 1;
      return sum + kg;
    }, 0);
    const mealsCount = Math.round(totalKg * 4);

    await Metrics.incrementMetrics(mealsCount);

    notifyDelivery(donation.donorId, donation.ngoId, req.user.id, donationId);

    const donor = await User.findById(donation.donorId);
    const ngo = await User.findById(donation.ngoId);
    if (donor) {
      await sendEmail(donor.email, 'deliveryComplete', { donor, ngo, volunteer: req.user })
        .catch(err => console.error('Email failed', err.message));
    }
    if (ngo) {
      await sendEmail(ngo.email, 'deliveryComplete', { donor, ngo, volunteer: req.user })
        .catch(err => console.error('Email failed', err.message));
    }
    await sendEmail(req.user.email, 'deliveryComplete', { donor, ngo, volunteer: req.user })
      .catch(err => console.error('Email failed', err.message));

    res.json({
      message: 'Delivery confirmed successfully',
      donationId: donation._id,
      mealsImpact: mealsCount,
      status: donation.status,
    });
  } catch (error) {
    next(error);
  }
};
