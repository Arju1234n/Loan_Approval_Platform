const LoanApplication = require('../../loan/model/LoanApplication');
const AppError = require('../../../utils/AppError');
const { getMlModelInfo } = require('../../../services/mlServiceClient');

const getModelInfo = async () => {
  try {
    return await getMlModelInfo();
  } catch (err) {
    throw new AppError(
      `ML model metadata unavailable: ${err.message}`,
      503,
      'ML_SERVICE_UNAVAILABLE',
    );
  }
};

const getAnalytics = async () => {
  const [
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    averages,
    monthlyTrends,
    approvalTrends,
    riskDistribution,
    loanAmountDistribution,
    creditScoreDistribution,
    recentApplications,
    modelPerformance,
  ] = await Promise.all([
    LoanApplication.countDocuments(),
    LoanApplication.countDocuments({
      status: { $in: ['pending', 'pending_review', 'under_review', 'info_requested'] },
    }),
    LoanApplication.countDocuments({ status: 'approved' }),
    LoanApplication.countDocuments({ status: 'rejected' }),
    LoanApplication.aggregate([
      {
        $group: {
          _id: null,
          averageLoanAmount: { $avg: '$loanAmount' },
          averageCreditScore: { $avg: '$creditScore' },
        },
      },
    ]),
    LoanApplication.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    LoanApplication.aggregate([
      {
        $group: {
          _id: { month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, status: '$status' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]),
    LoanApplication.aggregate([
      {
        $group: {
          _id: { $ifNull: ['$riskLevel', 'Pending Assessment'] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    LoanApplication.aggregate([
      {
        $bucket: {
          groupBy: '$loanAmount',
          boundaries: [0, 5000, 10000, 25000, 50000, 100000, 1000000],
          default: '100000+',
          output: { count: { $sum: 1 } },
        },
      },
    ]),
    LoanApplication.aggregate([
      {
        $bucket: {
          groupBy: '$creditScore',
          boundaries: [300, 500, 600, 700, 800, 901],
          default: 'unknown',
          output: { count: { $sum: 1 } },
        },
      },
    ]),
    LoanApplication.find()
      .populate('userId', 'name email')
      .select('userId loanAmount loanPurpose status riskLevel prediction confidence createdAt')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    getMlModelInfo().catch(() => null),
  ]);

  const approvalRate = totalApplications
    ? Number(((approvedApplications / totalApplications) * 100).toFixed(2))
    : 0;

  return {
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    approvalRate,
    averageLoanAmount: Math.round(averages[0]?.averageLoanAmount || 0),
    averageCreditScore: Math.round(averages[0]?.averageCreditScore || 0),
    monthlyTrends: monthlyTrends.map((item) => ({ month: item._id, applications: item.count })),
    approvalTrends: approvalTrends.map((item) => ({
      month: item._id.month,
      status: item._id.status,
      count: item.count,
    })),
    riskDistribution: riskDistribution.map((item) => ({
      riskLevel: String(item._id),
      count: item.count,
    })),
    loanAmountDistribution: loanAmountDistribution.map((item) => ({
      bucket: String(item._id),
      count: item.count,
    })),
    creditScoreDistribution: creditScoreDistribution.map((item) => ({
      bucket: String(item._id),
      count: item.count,
    })),
    recentApplications,
    modelPerformance,
  };
};

module.exports = { getAnalytics, getModelInfo };
