import { format, subDays, startOfWeek, endOfWeek, isSameWeek, isWeekend, parseISO } from 'date-fns';

export const generateInsights = (expenses) => {
  if (!expenses || expenses.length === 0) return [];

  const insights = [];
  const now = new Date();
  
  // 1. Prediction for the month
  const totalThisMonth = expenses
    .filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const daysPassed = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dailyAverage = totalThisMonth / daysPassed;
  const predictedTotal = (dailyAverage * daysInMonth).toFixed(0);

  insights.push({
    type: 'prediction',
    text: `At this rate, you will spend $${predictedTotal} this month.`,
    priority: 1
  });

  // 2. Highest Category
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const highestCategory = Object.keys(categoryTotals).reduce((a, b) => categoryTotals[a] > categoryTotals[b] ? a : b);
  insights.push({
    type: 'category',
    text: `Your highest spending category is ${highestCategory}.`,
    priority: 2
  });

  // 3. Weekend Spending
  const weekendSpending = expenses
    .filter(e => isWeekend(new Date(e.date)))
    .reduce((sum, e) => sum + e.amount, 0);
  
  const weekdaySpending = expenses
    .filter(e => !isWeekend(new Date(e.date)))
    .reduce((sum, e) => sum + e.amount, 0);

  if (weekendSpending > weekdaySpending * 0.4) {
    insights.push({
      type: 'weekend',
      text: "You tend to spend significantly more on weekends.",
      priority: 3
    });
  }

  // 4. Unusual Spike Detection
  const sortedByDate = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentExps = sortedByDate.slice(0, 5);
  const avgAmt = expenses.reduce((s, e) => s + e.amount, 0) / expenses.length;
  
  const spikes = recentExps.filter(e => e.amount > avgAmt * 3);
  if (spikes.length > 0) {
    insights.push({
      type: 'spike',
      text: `Detected unusual spike of $${spikes[0].amount} on ${format(new Date(spikes[0].date), 'MMM dd')}.`,
      priority: 0
    });
  }

  // 5. Week over Week Comparison
  const currentWeekStart = startOfWeek(now);
  const lastWeekStart = subDays(currentWeekStart, 7);
  const lastWeekEnd = subDays(currentWeekStart, 1);

  const thisWeekTotal = expenses
    .filter(e => {
      const d = new Date(e.date);
      return d >= currentWeekStart;
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const lastWeekTotal = expenses
    .filter(e => {
      const d = new Date(e.date);
      return d >= lastWeekStart && d <= lastWeekEnd;
    })
    .reduce((sum, e) => sum + e.amount, 0);

  if (lastWeekTotal > 0) {
    const diff = ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100;
    if (Math.abs(diff) > 5) {
      insights.push({
        type: 'wow',
        text: `You spent ${Math.abs(diff).toFixed(0)}% ${diff > 0 ? 'more' : 'less'} this week compared to last week.`,
        priority: 4
      });
    }
  }

  return insights.sort((a, b) => a.priority - b.priority);
};

export const suggestCategory = (note) => {
  const lowercaseNote = note.toLowerCase();
  
  const rules = [
    { keywords: ['pizza', 'burger', 'food', 'restaurant', 'cafe', 'swiggy', 'zomato', 'dinner', 'lunch', 'breakfast', 'dominos', 'starbucks', 'grocery'], category: 'Food' },
    { keywords: ['uber', 'ola', 'rapido', 'train', 'flight', 'petrol', 'diesel', 'fuel', 'bus', 'taxi', 'travel', 'parking'], category: 'Travel' },
    { keywords: ['electricity', 'bill', 'water', 'rent', 'wifi', 'internet', 'subscription', 'netflix', 'mobile', 'recharge', 'gas'], category: 'Bills' },
    { keywords: ['amazon', 'flipkart', 'myntra', 'shoes', 'clothes', 'shopping', 'mall', 'walmart', 'store'], category: 'Shopping' }
  ];

  for (const rule of rules) {
    if (rule.keywords.some(k => lowercaseNote.includes(k))) {
      return rule.category;
    }
  }

  return null;
};
