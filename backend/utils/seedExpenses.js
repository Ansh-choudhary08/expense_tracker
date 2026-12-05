import { Expense } from '../models/Expense.js';

function toLocalISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDate(baseDate, deltaDays) {
  const dt = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + deltaDays);
  return toLocalISODate(dt);
}

export async function seedSampleExpensesForUser(userId) {
  const now = new Date();
  const samples = [
    {
      user: userId,
      title: 'Grocery & Fresh Produce',
      amount: 1240,
      category: 'Food',
      date: toLocalISODate(now),
      note: 'Weekly vegetables and dairy',
    },
    {
      user: userId,
      title: 'Metro & Cab Commute',
      amount: 320,
      category: 'Transport',
      date: shiftDate(now, -1),
      note: 'Office round trip',
    },
    {
      user: userId,
      title: 'Electricity & Fiber Bill',
      amount: 1850,
      category: 'Bills',
      date: shiftDate(now, -3),
      note: 'Monthly utility autopay',
    },
    {
      user: userId,
      title: 'Cinema Tickets',
      amount: 540,
      category: 'Entertainment',
      date: shiftDate(now, -6),
      note: 'Weekend evening show',
    },
  ];

  await Expense.insertMany(samples);
}
