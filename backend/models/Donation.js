import mongoose from 'mongoose';
import { DONATION_STATUS, FOOD_UNITS } from '../utils/constants.js';

const DonationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor ID is required']
  },
  items: [{
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be greater than 0']
    },
    unit: {
      type: String,
      enum: Object.values(FOOD_UNITS),
      default: FOOD_UNITS.PIECES
    },
    expiryHours: {
      type: Number,
      required: [true, 'Expiry hours required'],
      min: [1, 'Expiry must be at least 1 hour']
    },
    imageUrl: {
      type: String,
      trim: true
    }
  }],
  // GeoJSON Point for donor location
  donorLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Donor coordinates required'],
      validate: {
        validator: function(coords) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 &&
                 coords[1] >= -90 && coords[1] <= 90;
        },
        message: 'Invalid donor coordinates'
      }
    }
  },
  source: {
    type: String,
    trim: true,
    default: 'individual'
  },
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  volunteerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: Object.values(DONATION_STATUS),
    default: DONATION_STATUS.WAITING_NGO
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create 2dsphere index on donorLocation
DonationSchema.index({ donorLocation: '2dsphere' });

// Compound index for status + location queries (performance optimization)
DonationSchema.index({ status: 1, donorLocation: '2dsphere' });

export default mongoose.model('Donation', DonationSchema);
