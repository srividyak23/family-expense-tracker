import { useEffect, useState } from 'react';
import client from '../../api/client';

const MONTHS = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' },   { value: 4, label: 'April' },
  { value: 5, label: 'May' },     { value: 6, label: 'June' },
  { value: 7, label: 'July' },    { value: 8, label: 'August' },
  { value: 9, label: 'September'},{ value: 10, label: 'October' },
  { value: 11, label: 'November'},{ value: 12, label: 'December' },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => currentYear - i);

export default function FilterBar({ filters, onChange }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    client.get('/categories').then(res => {
      const all = [
        ...res.data.builtin.map(c => ({ value: c.slug, label: c.label })),
        ...res.data.custom.map(c => ({ value: `custom_${c.id}`, label: c.name })),
      ];
      setCategories(all);
    }).catch(() => {});
  }, []);

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label>Month</label>
        <select value={filters.month} onChange={e => onChange({ ...filters, month: parseInt(e.target.value) })}>
          {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>
      <div className="filter-group">
        <label>Year</label>
        <select value={filters.year} onChange={e => onChange({ ...filters, year: parseInt(e.target.value) })}>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="filter-group">
        <label>Type</label>
        <select value={filters.type} onChange={e => onChange({ ...filters, type: e.target.value })}>
          <option value="">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>
      <div className="filter-group">
        <label>Category</label>
        <select value={filters.category} onChange={e => onChange({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
    </div>
  );
}
