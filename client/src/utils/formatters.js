export const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const ORDER_STATUS_META = {
  Pending: {
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    step: 0,
  },
  Accepted: {
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    step: 1,
  },
  Preparing: {
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    dot: 'bg-terracotta',
    step: 2,
  },
  Ready: {
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    dot: 'bg-teal-500',
    step: 3,
  },
  'Out for Delivery': {
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-500',
    step: 4,
  },
  Delivered: {
    color: 'bg-herb-soft text-herb border-emerald-200',
    dot: 'bg-herb',
    step: 5,
  },
  Cancelled: {
    color: 'bg-red-100 text-red-700 border-red-200',
    dot: 'bg-red-500',
    step: -1,
  },
};

export const RESERVATION_STATUS_META = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-herb-soft text-herb border-emerald-200',
  Completed: 'bg-stone-200 text-espresso border-stone-300',
  Cancelled: 'bg-red-100 text-red-700 border-red-200',
};
