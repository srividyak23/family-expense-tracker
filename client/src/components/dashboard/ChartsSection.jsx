import IncomeExpenseBar from '../charts/IncomeExpenseBar';
import CategoryPie from '../charts/CategoryPie';
import MonthlyTrendLine from '../charts/MonthlyTrendLine';
import WeeklySpendingBar from '../charts/WeeklySpendingBar';
import NetBalanceLine from '../charts/NetBalanceLine';
import '../../styles/charts.css';

export default function ChartsSection({ filters, refreshKey }) {
  return (
    <div className="charts-section">
      <div className="charts-grid">
        <IncomeExpenseBar filters={filters} refreshKey={refreshKey} />
        <CategoryPie filters={filters} refreshKey={refreshKey} />
        <MonthlyTrendLine filters={filters} refreshKey={refreshKey} />
        <WeeklySpendingBar filters={filters} refreshKey={refreshKey} />
        <NetBalanceLine filters={filters} refreshKey={refreshKey} />
      </div>
    </div>
  );
}
