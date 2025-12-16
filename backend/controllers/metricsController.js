import Metrics from '../models/Metrics.js';

// @route   GET /api/metrics
// @desc    Get global metrics
// @access  Public
export const getMetrics = async (req, res, next) => {
  try {
    let metrics = await Metrics.findOne();

    if (!metrics) {
      metrics = await Metrics.create({
        totalMealsSaved: 0,
        co2SavedKg: 0,
        donationCount: 0
      });
    }

    res.json({
      totalMealsSaved: metrics.totalMealsSaved,
      co2SavedKg: metrics.co2SavedKg.toFixed(2),
      donationCount: metrics.donationCount,
      lastUpdated: metrics.lastUpdated
    });
  } catch (error) {
    next(error);
  }
};
