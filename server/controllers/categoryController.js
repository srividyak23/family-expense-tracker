const { query } = require('../db/pool');

const BUILTIN_CATEGORIES = [
  { slug: 'salary',        label: 'Salary',         type: 'income' },
  { slug: 'freelance',     label: 'Freelance',      type: 'income' },
  { slug: 'investments',   label: 'Investments',    type: 'income' },
  { slug: 'business',      label: 'Business',       type: 'income' },
  { slug: 'rental',        label: 'Rental Income',  type: 'income' },
  { slug: 'groceries',     label: 'Groceries',      type: 'expense' },
  { slug: 'food',          label: 'Food',           type: 'expense' },
  { slug: 'dining-out',    label: 'Dining Out',     type: 'expense' },
  { slug: 'travel',        label: 'Travel',         type: 'expense' },
  { slug: 'transportation',label: 'Transportation', type: 'expense' },
  { slug: 'utilities',     label: 'Utilities',      type: 'expense' },
  { slug: 'rent',          label: 'Rent / Mortgage',type: 'expense' },
  { slug: 'healthcare',    label: 'Healthcare',     type: 'expense' },
  { slug: 'education',     label: 'Education',      type: 'expense' },
  { slug: 'entertainment', label: 'Entertainment',  type: 'expense' },
  { slug: 'subscriptions', label: 'Subscriptions',  type: 'expense' },
  { slug: 'clothing',      label: 'Clothing',       type: 'expense' },
  { slug: 'personal-care', label: 'Personal Care',  type: 'expense' },
  { slug: 'gifts',         label: 'Gifts',          type: 'expense' },
  { slug: 'insurance',     label: 'Insurance',      type: 'expense' },
  { slug: 'taxes',         label: 'Taxes',          type: 'expense' },
  { slug: 'maintenance',   label: 'Maintenance',    type: 'expense' },
  { slug: 'savings',       label: 'Savings',        type: 'expense' },
  { slug: 'others',        label: 'Others',         type: 'both' },
];

async function getCategories(req, res) {
  try {
    const result = await query(
      'SELECT id, name FROM custom_categories WHERE user_id = $1 ORDER BY name',
      [req.userId]
    );
    res.json({ builtin: BUILTIN_CATEGORIES, custom: result.rows });
  } catch (err) {
    console.error('getCategories error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function createCustomCategory(req, res) {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  try {
    // Upsert: return existing if same name exists for this user
    const result = await query(
      `INSERT INTO custom_categories (user_id, name)
       VALUES ($1, $2)
       ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, name`,
      [req.userId, name.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('createCustomCategory error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function deleteCustomCategory(req, res) {
  const { id } = req.params;
  try {
    const result = await query(
      'DELETE FROM custom_categories WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('deleteCustomCategory error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { getCategories, createCustomCategory, deleteCustomCategory, BUILTIN_CATEGORIES };
