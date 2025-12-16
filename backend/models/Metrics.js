import mongoose from 'mongoose';

const MetricsSchema = new mongoose.Schema({
  totalMealsSaved: {
    type: Number,
    default: 0,
    min: 0
  },
  co2SavedKg: {
    type: Number,
    default: 0,
    min: 0
  },
  donationCount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Static method to increment metrics after delivery
MetricsSchema.statics.incrementMetrics = async function(mealsCount) {
  // Rough calculation: 1 meal = ~0.5 kg CO2 saved
  const co2Saved = mealsCount * 0.5;
  
  let metrics = await this.findOne();
  
  if (!metrics) {
    metrics = await this.create({
      totalMealsSaved: mealsCount,
      co2SavedKg: co2Saved,
      donationCount: 1
    });
  } else {
    metrics.totalMealsSaved += mealsCount;
    metrics.co2SavedKg += co2Saved;
    metrics.donationCount += 1;
    metrics.lastUpdated = Date.now();
    await metrics.save();
  }
  
  return metrics;
};

export default mongoose.model('Metrics', MetricsSchema);
