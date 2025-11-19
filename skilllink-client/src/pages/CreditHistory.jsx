import React from 'react';
import { Coins } from 'lucide-react';

const mockCredits = [
  {
    type: 'Earned',
    amount: 10,
    description: 'Tutored JavaScript Basics',
    date: '2025-07-18',
  },
  {
    type: 'Spent',
    amount: 5,
    description: 'Learned Python from Jane Smith',
    date: '2025-07-17',
  },
  {
    type: 'Earned',
    amount: 15,
    description: 'Tutored React Hooks',
    date: '2025-07-16',
  },
];

function CreditHistory() {
  return (
    <div className="max-w-3xl mx-auto p-4 mt-8">
      <h2 className="text-2xl font-bold text-indigo-700 dark:text-white mb-4">
        <Coins className="inline mr-2" /> Credit History
      </h2>

      {mockCredits.map((entry, index) => (
        <div
          key={index}
          className={`p-4 mb-3 rounded-md shadow-md ${
            entry.type === 'Earned'
              ? 'bg-green-100 dark:bg-green-900'
              : 'bg-red-100 dark:bg-red-900'
          }`}
        >
          <div className="flex justify-between">
            <span className="font-semibold text-gray-800 dark:text-white">
              {entry.description}
            </span>
            <span
              className={`text-sm font-bold ${
                entry.type === 'Earned' ? 'text-green-700' : 'text-red-700'
              }`}
            >
              {entry.type === 'Earned' ? '+' : '-'} {entry.amount} 🪙
            </span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-300">{entry.date}</div>
        </div>
      ))}
    </div>
  );
}

export default CreditHistory;
