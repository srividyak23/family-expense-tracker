import { useState, useEffect } from 'react';
import client from '../../api/client';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function SummaryCards({ filters, refreshKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client.get('/analytics/summary-cards', {
      params: { month: filters.month, year: filters.year }
    }).then(res => {
      setData(res.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [filters.month, filters.year, refreshKey]);

  const cards = data ? [
    { label: 'Total Income', value: fmt(data.totalIncome), cls: 'income', icon: '↑' },
    { label: 'Total Expenses', value: fmt(data.totalExpenses), cls: 'expense', icon: '↓' },
    { label: 'Net Balance', value: fmt(data.netBalance), cls: data.netBalance >= 0 ? 'income' : 'expense', icon: data.netBalance >= 0 ? '✓' : '!' },
    { label: 'Savings Rate', value: `${data.savingsRate}%`, cls: data.savingsRate >= 0 ? 'savings' : 'expense', icon: '◎' },
  ] : [];

  return (
    <div className="summary-cards">
      {loading ? (
        Array.from({ length: 4 }).map((_, i) => <div key={i} className="summary-card skeleton" />)
      ) : (
        cards.map(card => (
          <div key={card.label} className={`summary-card ${card.cls}`}>
            <div className="card-icon">{card.icon}</div>
            <div className="card-body">
              <div className="card-label">{card.label}</div>
              <div className="card-value">{card.value}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
