import { useState, useEffect, useCallback } from 'react';
import client from '../../api/client';
import Modal from '../shared/Modal';
import ConfirmDialog from '../shared/ConfirmDialog';
import TransactionForm from '../forms/TransactionForm';
import '../../styles/transactions.css';

const { format } = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

function formatDate(dateStr) {
  try { return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { dateStyle: 'medium' }); }
  catch { return dateStr; }
}

function formatAmount(amount, type) {
  const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  return type === 'income' ? `+${formatted}` : `-${formatted}`;
}

export default function TransactionList({ filters, refreshKey, onChanged }) {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editTx, setEditTx] = useState(null);
  const [deleteTx, setDeleteTx] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const LIMIT = 15;

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        month: filters.month,
        year: filters.year,
        page,
        limit: LIMIT,
      };
      if (filters.type) params.type = filters.type;
      if (filters.category) params.category = filters.category;

      const res = await client.get('/transactions', { params });
      setTransactions(res.data.transactions);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, page, refreshKey]);

  useEffect(() => {
    setPage(1);
  }, [filters, refreshKey]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  async function handleDelete() {
    if (!deleteTx) return;
    setDeleteLoading(true);
    try {
      await client.delete(`/transactions/${deleteTx.id}`);
      setDeleteTx(null);
      onChanged();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  }

  function getCategoryLabel(tx) {
    if (tx.custom_category_name) return tx.custom_category_name;
    return tx.category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="transaction-list-card">
      <div className="list-header">
        <h2>Transactions</h2>
        <span className="total-count">{total} total</span>
      </div>

      {loading ? (
        <div className="loading-row">Loading...</div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">No transactions found for the selected filters.</div>
      ) : (
        <div className="table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(tx => (
                <tr key={tx.id}>
                  <td className="col-date">{formatDate(tx.date)}</td>
                  <td className="col-desc">{tx.description || <span className="no-desc">—</span>}</td>
                  <td className="col-cat">{getCategoryLabel(tx)}</td>
                  <td className="col-type">
                    <span className={`type-badge ${tx.type}`}>{tx.type}</span>
                  </td>
                  <td className={`col-amount ${tx.type}`}>{formatAmount(tx.amount, tx.type)}</td>
                  <td className="col-actions">
                    <button className="btn-edit" onClick={() => setEditTx(tx)}>Edit</button>
                    <button className="btn-del" onClick={() => setDeleteTx(tx)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
          <span>{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
        </div>
      )}

      {editTx && (
        <Modal title="Edit Transaction" onClose={() => setEditTx(null)}>
          <TransactionForm
            transaction={editTx}
            onSaved={() => { setEditTx(null); onChanged(); }}
            onCancel={() => setEditTx(null)}
          />
        </Modal>
      )}

      {deleteTx && (
        <ConfirmDialog
          message={`Delete this ${deleteTx.type} of ${formatAmount(deleteTx.amount, deleteTx.type)}?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTx(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}
