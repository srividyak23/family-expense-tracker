const { query } = require('../db/pool');

async function getTransactions(req, res) {
  const { month, year, type, category, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions = ['t.user_id = $1'];
  const params = [req.userId];
  let idx = 2;

  if (month && year) {
    conditions.push(`DATE_TRUNC('month', t.date) = DATE_TRUNC('month', MAKE_DATE($${idx}::int, $${idx+1}::int, 1))`);
    params.push(parseInt(year), parseInt(month));
    idx += 2;
  } else if (year) {
    conditions.push(`EXTRACT(YEAR FROM t.date) = $${idx}`);
    params.push(parseInt(year));
    idx++;
  }

  if (type && (type === 'income' || type === 'expense')) {
    conditions.push(`t.type = $${idx}`);
    params.push(type);
    idx++;
  }

  if (category) {
    conditions.push(`t.category = $${idx}`);
    params.push(category);
    idx++;
  }

  const where = conditions.join(' AND ');

  try {
    const countResult = await query(
      `SELECT COUNT(*) FROM transactions t WHERE ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT t.id, t.date, t.amount, t.description, t.type, t.category,
              t.custom_category_id, cc.name AS custom_category_name,
              t.created_at, t.updated_at
       FROM transactions t
       LEFT JOIN custom_categories cc ON cc.id = t.custom_category_id
       WHERE ${where}
       ORDER BY t.date DESC, t.created_at DESC
       LIMIT $${idx} OFFSET $${idx+1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({ transactions: result.rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error('getTransactions error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function createTransaction(req, res) {
  const { date, amount, description, type, category, custom_category_id } = req.body;

  if (!amount || !type || !category) {
    return res.status(400).json({ error: 'amount, type, and category are required' });
  }
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'type must be income or expense' });
  }
  if (parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'amount must be positive' });
  }

  const txDate = date || new Date().toISOString().split('T')[0];

  try {
    const result = await query(
      `INSERT INTO transactions (user_id, date, amount, description, type, category, custom_category_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.userId, txDate, parseFloat(amount), description || null, type, category, custom_category_id || null]
    );
    const tx = result.rows[0];

    // Fetch custom category name if applicable
    if (tx.custom_category_id) {
      const catResult = await query('SELECT name FROM custom_categories WHERE id = $1', [tx.custom_category_id]);
      tx.custom_category_name = catResult.rows[0]?.name || null;
    }

    res.status(201).json(tx);
  } catch (err) {
    console.error('createTransaction error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function updateTransaction(req, res) {
  const { id } = req.params;
  const { date, amount, description, type, category, custom_category_id } = req.body;

  if (type && !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'type must be income or expense' });
  }
  if (amount && parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'amount must be positive' });
  }

  try {
    // Verify ownership
    const check = await query('SELECT id FROM transactions WHERE id = $1 AND user_id = $2', [id, req.userId]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const result = await query(
      `UPDATE transactions SET
         date = COALESCE($1, date),
         amount = COALESCE($2, amount),
         description = COALESCE($3, description),
         type = COALESCE($4, type),
         category = COALESCE($5, category),
         custom_category_id = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [date || null, amount ? parseFloat(amount) : null, description !== undefined ? description : null,
       type || null, category || null, custom_category_id || null, id, req.userId]
    );

    const tx = result.rows[0];
    if (tx.custom_category_id) {
      const catResult = await query('SELECT name FROM custom_categories WHERE id = $1', [tx.custom_category_id]);
      tx.custom_category_name = catResult.rows[0]?.name || null;
    }

    res.json(tx);
  } catch (err) {
    console.error('updateTransaction error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function deleteTransaction(req, res) {
  const { id } = req.params;
  try {
    const result = await query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('deleteTransaction error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { getTransactions, createTransaction, updateTransaction, deleteTransaction };
