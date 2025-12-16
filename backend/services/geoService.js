import User from '../models/User.js';

// 🚨 ADDED THESE DIRECT IMPORTS 🚨
import Donation from '../models/Donation.js'; // Ensure Donation model is directly available
import ServiceRequest from '../models/ServiceRequest.js'; // (Optional, but good practice)

 

import { USER_ROLES } from '../utils/constants.js';

// Haversine formula - calculate distance between two coordinates (in meters)
export const haversineDistance = ([lng1, lat1], [lng2, lat2]) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371e3; // Earth's radius in meters

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lng2 - lng1);

  const a = 
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Find nearest volunteers using MongoDB 2dsphere index
export const findNearestVolunteers = async (coordinates, maxDistance = 50000) => {
  try {
    // MongoDB $nearSphere query (requires 2dsphere index)
    const volunteers = await User.find({
      role: USER_ROLES.VOLUNTEER,
      location: {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: coordinates // [lng, lat]
          },
          $maxDistance: maxDistance // in meters
        }
      }
    }).limit(10); // Limit to 10 nearest volunteers

    // Calculate precise distances using Haversine
    const volunteersWithDistance = volunteers.map(volunteer => ({
      ...volunteer.toObject(),
      distance: haversineDistance(coordinates, volunteer.location.coordinates)
    }));

    // Sort by distance (ascending)
    volunteersWithDistance.sort((a, b) => a.distance - b.distance);

    return volunteersWithDistance;
  } catch (error) {
    console.error('❌ Geo query error:', error);
    throw new Error('Failed to find volunteers');
  }
};

// Find donations near NGO location
export const findNearbyDonations = async (ngoCoordinates, maxDistance = 50000, status = 'waiting_ngo') => {
  try {
   // 🚨 DELETED THIS LINE: const Donation = (await import('../models/Donation.js')).default;

    const donations = await Donation.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: ngoCoordinates // [lng, lat]
          },
          distanceField: 'distance',
          maxDistance: maxDistance,
          spherical: true,
          query: { status: status }
          // 🚨 CRITICAL FIX: Explicitly name the field to resolve ambiguity 🚨
           , key : 'donorLocation' // <-- ADDED THIS LINE
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donor'
        }
      },
      {
        $unwind: '$donor'
      },
      {
        $project: {
          items: 1,
          donorLocation: 1,
          source: 1,
          status: 1,
          distance: 1,
          createdAt: 1,
          'donor.name': 1,
          'donor.phone': 1,
          'donor.email': 1,
          'donor.address': 1
        }
      },
      {
        $sort: { distance: 1 }
      }
    ]);

    return donations;
  } catch (error) {
    console.error('❌ Donation geo query error:', error);
    throw new Error('Failed to find nearby donations');
  }
};
