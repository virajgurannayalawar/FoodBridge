import User from '../models/User.js';
import { USER_ROLES } from '../utils/constants.js';
import { sendBulkEmail } from './emailService.js';

// Get all volunteers
export const getAllVolunteers = async () => {
  try {
    const volunteers = await User.find({ role: USER_ROLES.VOLUNTEER });
    return volunteers;
  } catch (error) {
    console.error('❌ Get volunteers error:', error);
    throw error;
  }
};

// Notify volunteers about new request
export const notifyVolunteersAboutRequest = async (volunteers, donor, ngo, donationDetails) => {
  try {
    const emails = volunteers.map(v => v.email);
    const dataArray = volunteers.map(v => [
      v,
      donor,
      ngo,
      donor.address,
      ngo.address,
      donationDetails.items
    ]);

    await sendBulkEmail(emails, 'volunteerRequest', dataArray);
    console.log(`✅ Notified ${volunteers.length} volunteers`);
  } catch (error) {
    console.error('❌ Volunteer notification error:', error);
    // Don't throw - email failure shouldn't break flow
  }
};
