import { useState } from 'react';
import client from '../../api/client';
import CategoryDropdown from './CategoryDropdown';
import '../../styles/forms.css';

const today = () => new Date().toISOString().split('T')[0];

export default function TransactionForm({ transaction, onSaved, onCancel }) {
  const isEdit = !!transaction;
  const [form, setForm] = useState({
    date: transaction?.date ? transaction.date.split('T')[0] : today(),
    amount: transaction?.amount || '',
    description: transaction?.description || '',
    type: transaction?.type || 'expense',
    category: transaction?.category || '',
    custom_category_id: transaction?.custom_category_id || null,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    // Reset category when type changes
    if (name === 'type') {
      setForm(f => ({ ...f, [name]: value, category: '', custom_category_id: null }));
    }
  }

  function handleCategoryChange(catValue, customId) {
    setForm(f => ({ ...f, category: catValue, custom_category_id: customId }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.category) { setError('Please select a category'); return; }
    if (!form.amount || parseFloat(form.amount) <= 0) { setError('Amount must be positive'); return; }

    setLoading(true);
    try {
      const payload = {
        date: form.date,
        amount: parseFloat(form.amount),
        description: form.description,
        type: form.type,
        category: form.category,
        custom_category_id: form.custom_category_id || null,
      };

      if (isEdit) {
        await client.put(`/transactions/${transaction.id}`, payload);
      } else {
        await client.post('/transactions', payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="transaction-form">
      {error && <div className="form-error">{error}</div>}

      <div className="form-row">
        <div className="form-group">
          <label>Type</label>
          <div className="type-toggle">
            <label className={`type-btn ${form.type === 'expense' ? 'active expense' : ''}`}>
              <input type="radio" name="type" value="expense" checked={form.type === 'expense'} onChange={handleChange} hidden />
              Expense
            </label>
            <label className={`type-btn ${form.type === 'income' ? 'active income' : ''}`}>
              <input type="radio" name="type" value="income" checked={form.type === 'income'} onChange={handleChange} hidden />
              Income
            </label>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" value={form.date} onChange={handleChange} required />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="amount">Amount</label>
        <input
          id="amount" name="amount" type="number" min="0.01" step="0.01"
          value={form.amount} onChange={handleChange}
          placeholder="0.00" required
        />
      </div>

      <div className="form-group">
        <label>Category</label>
        <CategoryDropdown
          value={form.category}
          onChange={handleCategoryChange}
          transactionType={form.type}
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description" name="description"
          value={form.description} onChange={handleChange}
          placeholder="Optional note..."
          rows={2}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className={`btn-primary ${form.type}`} disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}
