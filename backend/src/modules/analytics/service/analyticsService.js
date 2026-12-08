const LoanApplication = require('../../loan/model/LoanApplication');
const AppError = require('../../../utils/AppError');
const { getMlModelInfo } = require('../../../services/mlServiceClient');
const { createAdminLog } = require('../../admin/repository/adminRepository');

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
    dtiDistribution,
    fairnessByPropertyArea,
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
          averageDtiRatio: { $avg: '$dtiRatio' },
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
    LoanApplication.aggregate([
      {
        $bucket: {
          groupBy: '$dtiRatio',
          boundaries: [0, 0.2, 0.35, 0.5, 1.01],
          default: '0.50+',
          output: { count: { $sum: 1 } },
        },
      },
    ]),
    LoanApplication.aggregate([
      {
        $group: {
          _id: { $ifNull: ['$propertyArea', 'Unknown'] },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          mlRecommendedApprove: { $sum: { $cond: [{ $eq: ['$prediction', 'Approved'] }, 1, 0] } },
        },
      },
    ]),
    LoanApplication.find()
      .populate('userId', 'name email')
      .select('userId loanAmount loanPurpose status riskLevel prediction confidence dtiRatio createdAt')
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
    averageDtiRatio: Number((averages[0]?.averageDtiRatio || 0).toFixed(3)),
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
    dtiDistribution: dtiDistribution.map((item) => ({
      bucket: String(item._id),
      count: item.count,
    })),
    fairnessMonitoring: {
      modelFairnessAudit: modelPerformance?.fairness_audit || null,
      propertyAreaRates: fairnessByPropertyArea.map((g) => ({
        group: String(g._id),
        total: g.total,
        approvedRate: g.total ? Number((g.approved / g.total).toFixed(3)) : 0,
        mlRecommendRate: g.total ? Number((g.mlRecommendedApprove / g.total).toFixed(3)) : 0,
      })),
    },
    recentApplications,
    modelPerformance,
  };
};

const exportAnalyticsReport = async ({ admin, format = 'json' }) => {
  const analyticsData = await getAnalytics();

  await createAdminLog({
    adminId: admin._id,
    action: 'ANALYTICS_EXPORTED',
    target: 'AnalyticsReport',
    details: {
      adminNote: `Exported analytics report in ${String(format).toUpperCase()} format.`,
      format,
    },
  });

  if (format === 'csv') {
    const lines = [
      'metric,value',
      `totalApplications,${analyticsData.totalApplications}`,
      `pendingApplications,${analyticsData.pendingApplications}`,
      `approvedApplications,${analyticsData.approvedApplications}`,
      `rejectedApplications,${analyticsData.rejectedApplications}`,
      `approvalRate,${analyticsData.approvalRate}`,
      `averageLoanAmount,${analyticsData.averageLoanAmount}`,
      `averageCreditScore,${analyticsData.averageCreditScore}`,
      `averageDtiRatio,${analyticsData.averageDtiRatio}`,
    ];
    return { contentType: 'text/csv', filename: 'creditwise-analytics.csv', body: lines.join('\n') };
  }

  return {
    contentType: 'application/json',
    filename: 'creditwise-analytics.json',
    body: JSON.stringify(analyticsData, null, 2),
  };
};

module.exports = { getAnalytics, getModelInfo, exportAnalyticsReport };
