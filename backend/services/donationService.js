import Donation from '../models/Donation.js';
import ServiceRequest from '../models/ServiceRequest.js';
import User from '../models/User.js';
import { DONATION_STATUS, SERVICE_REQUEST_STATUS } from '../utils/constants.js';

// Create new donation
export const createDonation = async (donorId, donationData) => {
  try {
    const donation = await Donation.create({
      donorId,
      ...donationData
    });

    return donation;
  } catch (error) {
    console.error('❌ Create donation error:', error);
    throw error;
  }
};

// Get donation with populated references
export const getDonationDetails = async (donationId) => {
  try {
    const donation = await Donation.findById(donationId)
      .populate('donorId', 'name email phone address')
      .populate('ngoId', 'name email phone address ngoManagerName')
      .populate('volunteerId', 'name email phone');

    return donation;
  } catch (error) {
    console.error('❌ Get donation error:', error);
    throw error;
  }
};

// Update donation status
export const updateDonationStatus = async (donationId, status, updateData = {}) => {
  try {
    const donation = await Donation.findByIdAndUpdate(
      donationId,
      { status, ...updateData },
      { new: true, runValidators: true }
    );

    return donation;
  } catch (error) {
    console.error('❌ Update donation status error:', error);
    throw error;
  }
};

// Create service request when NGO confirms
export const createServiceRequest = async (donationId, ngoId, pickupLocation, deliveryLocation) => {
  try {
    const serviceRequest = await ServiceRequest.create({
      donationId,
      ngoId,
      pickupLocation,
      deliveryLocation,
      status: SERVICE_REQUEST_STATUS.OPEN
    });

    return serviceRequest;
  } catch (error) {
    console.error('❌ Create service request error:', error);
    throw error;
  }
};

// Get open service requests
export const getOpenServiceRequests = async () => {
  try {
    const requests = await ServiceRequest.find({ 
      status: SERVICE_REQUEST_STATUS.OPEN 
    })
      .populate({ // 🚨 CHANGED THIS POPULATE BLOCK 🚨
            path: 'donationId',
            model: 'Donation',
            populate: {
                path: 'donorId',    // Nested path inside Donation
                model: 'User',      // Target model
                select: 'name email address' // Fields needed by frontend
            }
        })
      .populate('ngoId', 'name email phone address')
      .sort({ createdAt: -1 });

    return requests;
  } catch (error) {
    console.error('❌ Get service requests error:', error);
    throw error;
  }
};

// Accept service request (volunteer)
export const acceptServiceRequest = async (requestId, volunteerId) => {
  try {
    const request = await ServiceRequest.findByIdAndUpdate(
      requestId,
      { 
        volunteerId, 
        status: SERVICE_REQUEST_STATUS.ACCEPTED 
      },
      { new: true }
    ).populate('donationId ngoId volunteerId');

    // Update associated donation
    await Donation.findByIdAndUpdate(request.donationId._id, {
      volunteerId,
      status: DONATION_STATUS.VOLUNTEER_ASSIGNED
    });

    return request;
  } catch (error) {
    console.error('❌ Accept service request error:', error);
    throw error;
  }
};
