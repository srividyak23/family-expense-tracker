import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Dot
} from 'recharts';
import client from '../../api/client';

const fmtY = (v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v >= -1000 ? v : (v / 1000).toFixed(0) + 'k'}`;

function CustomDot({ cx, cy, payload }) {
  const fill = payload.balance >= 0 ? '#2ecc71' : '#e74c3c';
  return <circle cx={cx} cy={cy} r={4} fill={fill} stroke="white" strokeWidth={2} />;
}

export default function NetBalanceLine({ filters, refreshKey }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client.get('/analytics/net-balance', { params: { year: filters.year } })
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters.year, refreshKey]);

  return (
    <div className="chart-card">
      <h3 className="chart-title">Running Net Balance — {filters.year}</h3>
      {loading ? <div className="chart-loading">Loading...</div> : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={fmtY} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
            <ReferenceLine y={0} stroke="#aaa" strokeDasharray="4 4" label={{ value: 'Break-even', position: 'insideTopRight', fontSize: 11, fill: '#aaa' }} />
            <Line
              type="monotone"
              dataKey="balance"
              name="Net Balance"
              stroke="#3498db"
              strokeWidth={2}
              dot={<CustomDot />}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
