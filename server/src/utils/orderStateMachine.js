export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const DELIVERY_TRANSITIONS = {
  Pending: ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Out for Delivery', 'Cancelled'],
  'Out for Delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const PICKUP_TRANSITIONS = {
  Pending: ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Delivered', 'Cancelled'], // Delivered represents Picked Up
  'Out for Delivery': [],
  Delivered: [],
  Cancelled: [],
};

export function canTransitionOrder(currentStatus, nextStatus, fulfillmentType) {
  const table = fulfillmentType === 'PICKUP' ? PICKUP_TRANSITIONS : DELIVERY_TRANSITIONS;
  return (table[currentStatus] || []).includes(nextStatus);
}
