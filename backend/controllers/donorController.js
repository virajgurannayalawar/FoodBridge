 // backend/controllers/donorController.js

import { createDonation, getDonationDetails } from '../services/donationService.js';

// POST /api/donor/donation
export const createDonationHandler = async (req, res, next) => {
  try {
    const { items, donorLocation, source } = req.body;
    const donation = await createDonation(req.user.id, { items, donorLocation, source });
    res.status(201).json({
      message: 'Donation created successfully',
      donationId: donation._id,
      status: donation.status,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/donor/donation/:id
export const getDonationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const donation = await getDonationDetails(id);

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    // Check if user is authorized (donor, assigned NGO, or assigned volunteer)
    const isAuthorized =
      donation.donorId._id.toString() === req.user.id.toString() ||
      (donation.ngoId && donation.ngoId._id && donation.ngoId._id.toString() === req.user.id.toString()) ||
      (donation.volunteerId && donation.volunteerId._id && donation.volunteerId._id.toString() === req.user.id.toString());

    if (!isAuthorized) {
      return res.status(403).json({ error: 'Access denied. You are not authorized to view this donation status.' });
    }

    res.json({
      donation: {
        id: donation._id,
        items: donation.items,
        status: donation.status,
        createdAt: donation.createdAt,
        ngo: donation.ngoId ? {
          name: donation.ngoId.name,
          email: donation.ngoId.email,
          phone: donation.ngoId.phone,
          managerName: donation.ngoId.ngoManagerName,
        } : null,
        volunteer: donation.volunteerId ? {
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
