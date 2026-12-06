const { getAnalytics, getModelInfo, exportAnalyticsReport } = require('../service/analyticsService');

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

const exportReport = async (req, res, next) => {
  try {
    const format = req.query.format === 'csv' ? 'csv' : 'json';
    const result = await exportAnalyticsReport({ admin: req.user, format });
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.body);
  } catch (err) {
    next(err);
  }
};

module.exports = { analytics, modelInfo, exportReport };
