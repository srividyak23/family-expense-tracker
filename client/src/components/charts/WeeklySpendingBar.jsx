import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import client from '../../api/client';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtY = (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`;

export default function WeeklySpendingBar({ filters, refreshKey }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client.get('/analytics/weekly-spending', { params: { month: filters.month, year: filters.year } })
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters.month, filters.year, refreshKey]);

  const monthLabel = MONTH_NAMES[(filters.month || 1) - 1];

  return (
    <div className="chart-card">
      <h3 className="chart-title">Weekly Spending — {monthLabel} {filters.year}</h3>
      {loading ? <div className="chart-loading">Loading...</div> :
       data.length === 0 ? <div className="chart-empty">No expense data for this period.</div> : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="week" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={fmtY} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
            <Bar dataKey="amount" name="Expense" radius={[4, 4, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={`hsl(${200 + i * 30}, 70%, 55%)`} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
