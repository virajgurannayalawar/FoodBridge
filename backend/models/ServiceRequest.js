import mongoose from 'mongoose';
import { SERVICE_REQUEST_STATUS } from '../utils/constants.js';

const ServiceRequestSchema = new mongoose.Schema({
  donationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: [true, 'Donation ID is required']
  },
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'NGO ID is required']
  },
  volunteerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Pickup location (donor's location)
  pickupLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Pickup coordinates required']
    }
  },
  // Delivery location (NGO's location)
  deliveryLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Delivery coordinates required']
    }
  },
  status: {
    type: String,
    enum: Object.values(SERVICE_REQUEST_STATUS),
    default: SERVICE_REQUEST_STATUS.OPEN
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create 2dsphere indexes for geospatial queries
ServiceRequestSchema.index({ pickupLocation: '2dsphere' });
ServiceRequestSchema.index({ deliveryLocation: '2dsphere' });

// Index for finding open requests efficiently
ServiceRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('ServiceRequest', ServiceRequestSchema);
