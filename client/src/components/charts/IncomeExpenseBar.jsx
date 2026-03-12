import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import client from '../../api/client';

const fmtY = (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`;

export default function IncomeExpenseBar({ filters, refreshKey }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client.get('/analytics/monthly-summary', { params: { year: filters.year } })
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters.year, refreshKey]);

  return (
    <div className="chart-card">
      <h3 className="chart-title">Income vs Expenses — {filters.year}</h3>
      {loading ? <div className="chart-loading">Loading...</div> : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={fmtY} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
            <Legend />
            <Bar dataKey="income" name="Income" fill="#2ecc71" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill="#e74c3c" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
