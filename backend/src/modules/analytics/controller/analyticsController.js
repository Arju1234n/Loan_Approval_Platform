const { getAnalytics, getModelInfo } = require('../service/analyticsService');

const analytics = async (_req, res, next) => {
  try {
    res.json({ success: true, data: await getAnalytics() });
  } catch (err) {
    next(err);
  }
};

const modelInfo = async (_req, res, next) => {
  try {
    res.json({ success: true, data: await getModelInfo() });
  } catch (err) {
    next(err);
  }
};

module.exports = { analytics, modelInfo };
