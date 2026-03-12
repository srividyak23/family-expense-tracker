const { query } = require('../db/pool');
const { BUILTIN_CATEGORIES } = require('./categoryController');

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

async function summaryCards(req, res) {
  const { month, year } = req.query;
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const targetYear = parseInt(year) || currentYear;
  const targetMonth = parseInt(month) || currentMonth;

  try {
    const result = await query(
      `SELECT
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END)  AS total_income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses
       FROM transactions
       WHERE user_id = $1
         AND DATE_TRUNC('month', date) = DATE_TRUNC('month', MAKE_DATE($2::int, $3::int, 1))`,
      [req.userId, targetYear, targetMonth]
    );

    const totalIncome = parseFloat(result.rows[0].total_income) || 0;
    const totalExpenses = parseFloat(result.rows[0].total_expenses) || 0;
    const netBalance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(1) : '0.0';

    res.json({ totalIncome, totalExpenses, netBalance, savingsRate: parseFloat(savingsRate) });
  } catch (err) {
    console.error('summaryCards error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function monthlySummary(req, res) {
  const { year } = req.query;
  const targetYear = parseInt(year) || new Date().getFullYear();

  try {
    const result = await query(
      `SELECT
         EXTRACT(MONTH FROM date)::int AS month_num,
         type,
         SUM(amount) AS total
       FROM transactions
       WHERE user_id = $1 AND EXTRACT(YEAR FROM date) = $2
       GROUP BY 1, 2
       ORDER BY 1`,
      [req.userId, targetYear]
    );

    // Build array of 12 months
    const months = MONTH_NAMES.map((name, i) => ({
      month: name,
      monthNum: i + 1,
      income: 0,
      expense: 0,
    }));

    for (const row of result.rows) {
      const idx = row.month_num - 1;
      if (row.type === 'income') months[idx].income = parseFloat(row.total);
      else months[idx].expense = parseFloat(row.total);
    }

    res.json(months);
  } catch (err) {
    console.error('monthlySummary error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function categoryBreakdown(req, res) {
  const { month, year } = req.query;
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const targetYear = parseInt(year) || currentYear;
  const targetMonth = parseInt(month) || currentMonth;

  try {
    const result = await query(
      `SELECT
         t.category,
         t.custom_category_id,
         cc.name AS custom_name,
         SUM(t.amount) AS total
       FROM transactions t
       LEFT JOIN custom_categories cc ON cc.id = t.custom_category_id
       WHERE t.user_id = $1
         AND t.type = 'expense'
         AND DATE_TRUNC('month', t.date) = DATE_TRUNC('month', MAKE_DATE($2::int, $3::int, 1))
       GROUP BY t.category, t.custom_category_id, cc.name
       ORDER BY total DESC`,
      [req.userId, targetYear, targetMonth]
    );

    // Resolve display labels
    const builtinMap = Object.fromEntries(BUILTIN_CATEGORIES.map(c => [c.slug, c.label]));

    const data = result.rows.map(row => ({
      category: row.custom_category_id ? `custom_${row.custom_category_id}` : row.category,
      label: row.custom_name || builtinMap[row.category] || row.category,
      total: parseFloat(row.total),
    }));

    res.json(data);
  } catch (err) {
    console.error('categoryBreakdown error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function weeklySpending(req, res) {
  const { month, year } = req.query;
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const targetYear = parseInt(year) || currentYear;
  const targetMonth = parseInt(month) || currentMonth;

  try {
    const result = await query(
      `SELECT
         CEIL(EXTRACT(DAY FROM date) / 7.0)::int AS week_num,
         SUM(amount) AS total
       FROM transactions
       WHERE user_id = $1
         AND type = 'expense'
         AND DATE_TRUNC('month', date) = DATE_TRUNC('month', MAKE_DATE($2::int, $3::int, 1))
       GROUP BY 1
       ORDER BY 1`,
      [req.userId, targetYear, targetMonth]
    );

    const data = result.rows.map(row => ({
      week: `Week ${row.week_num}`,
      amount: parseFloat(row.total),
    }));

    res.json(data);
  } catch (err) {
    console.error('weeklySpending error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function netBalance(req, res) {
  const { year } = req.query;
  const targetYear = parseInt(year) || new Date().getFullYear();

  try {
    const result = await query(
      `SELECT
         EXTRACT(MONTH FROM date)::int AS month_num,
         SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS net
       FROM transactions
       WHERE user_id = $1 AND EXTRACT(YEAR FROM date) = $2
       GROUP BY 1
       ORDER BY 1`,
      [req.userId, targetYear]
    );

    // Build running cumulative balance for all 12 months
    const monthlyNet = {};
    for (const row of result.rows) {
      monthlyNet[row.month_num] = parseFloat(row.net);
    }

    let running = 0;
    const data = MONTH_NAMES.map((name, i) => {
      running += monthlyNet[i + 1] || 0;
      return { month: name, balance: parseFloat(running.toFixed(2)) };
    });

    res.json(data);
  } catch (err) {
    console.error('netBalance error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { summaryCards, monthlySummary, categoryBreakdown, weeklySpending, netBalance };
