import { Order } from '../models/Order.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

function buildDateFilter(from, to) {
  const match = {};
  if (from || to) {
    match.createdAt = {};
    if (from) match.createdAt.$gte = new Date(`${from}T00:00:00+05:30`);
    if (to) match.createdAt.$lte = new Date(`${to}T23:59:59+05:30`);
  }
  return match;
}

export const getSalesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const match = { status: { $ne: 'Cancelled' }, ...buildDateFilter(from, to) };

  const [summaryAgg, fulfillmentSplit, paymentSplit, topItems] = await Promise.all([
    Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          grossRevenue: { $sum: '$pricing.grandTotal' },
          totalDiscounts: { $sum: '$pricing.discountAmount' },
          totalTax: { $sum: '$pricing.taxAmount' },
          avgOrderValue: { $avg: '$pricing.grandTotal' },
        },
      },
    ]),
    Order.aggregate([
      { $match: match },
      { $group: { _id: '$fulfillmentType', count: { $sum: 1 }, revenue: { $sum: '$pricing.grandTotal' } } },
    ]),
    Order.aggregate([
      { $match: match },
      { $group: { _id: '$payment.method', count: { $sum: 1 }, revenue: { $sum: '$pricing.grandTotal' } } },
    ]),
    Order.aggregate([
      { $match: match },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          qtySold: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.lineTotal' },
        },
      },
      { $sort: { qtySold: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const s = summaryAgg[0] || {
    orders: 0,
    grossRevenue: 0,
    totalDiscounts: 0,
    totalTax: 0,
    avgOrderValue: 0,
  };

  return sendSuccess(res, 200, 'Sales report fetched', {
    summary: { ...s, avgOrderValue: Math.round(s.avgOrderValue || 0) },
    fulfillmentSplit,
    paymentSplit,
    topItems,
  });
});

export const exportSalesCsv = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const orders = await Order.find(buildDateFilter(from, to))
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .lean();

  const header = [
    'OrderNumber',
    'Date',
    'Customer',
    'Fulfillment',
    'PaymentMethod',
    'PaymentStatus',
    'OrderStatus',
    'Subtotal',
    'Discount',
    'Tax',
    'DeliveryFee',
    'GrandTotal',
  ].join(',');

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = orders.map((o) =>
    [
      o.orderNumber,
      new Date(o.createdAt).toISOString(),
      o.user?.name || '',
      o.fulfillmentType,
      o.payment.method,
      o.payment.status,
      o.status,
      o.pricing.subtotal,
      o.pricing.discountAmount,
      o.pricing.taxAmount,
      o.pricing.deliveryCharge,
      o.pricing.grandTotal,
    ]
      .map(escapeCsv)
      .join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dvera-sales-report.csv"');
  return res.status(200).send([header, ...rows].join('\n'));
});
