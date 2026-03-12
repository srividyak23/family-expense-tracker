const router = require('express').Router();
const auth = require('../middleware/auth');
const {
  summaryCards, monthlySummary, categoryBreakdown, weeklySpending, netBalance
} = require('../controllers/analyticsController');

router.use(auth);
router.get('/summary-cards', summaryCards);
router.get('/monthly-summary', monthlySummary);
router.get('/category-breakdown', categoryBreakdown);
router.get('/weekly-spending', weeklySpending);
router.get('/net-balance', netBalance);

module.exports = router;
