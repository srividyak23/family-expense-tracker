import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import FilterBar from '../components/shared/FilterBar';
import SummaryCards from '../components/dashboard/SummaryCards';
import ChartsSection from '../components/dashboard/ChartsSection';
import TransactionList from '../components/dashboard/TransactionList';
import Modal from '../components/shared/Modal';
import TransactionForm from '../components/forms/TransactionForm';
import '../styles/dashboard.css';

const now = new Date();

export default function DashboardPage() {
  const [filters, setFilters] = useState({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    type: '',
    category: '',
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  function handleTransactionSaved() {
    setShowAddModal(false);
    setRefreshKey(k => k + 1);
  }

  return (
    <div className="dashboard-wrapper">
      <Navbar onAddTransaction={() => setShowAddModal(true)} />
      <main className="dashboard-main">
        <FilterBar filters={filters} onChange={setFilters} />
        <SummaryCards filters={filters} refreshKey={refreshKey} />
        <ChartsSection filters={filters} refreshKey={refreshKey} />
        <TransactionList filters={filters} refreshKey={refreshKey} onChanged={() => setRefreshKey(k => k + 1)} />
      </main>

      {showAddModal && (
        <Modal title="Add Transaction" onClose={() => setShowAddModal(false)}>
          <TransactionForm onSaved={handleTransactionSaved} onCancel={() => setShowAddModal(false)} />
        </Modal>
      )}
    </div>
  );
}
