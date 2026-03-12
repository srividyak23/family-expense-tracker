const router = require('express').Router();
const auth = require('../middleware/auth');
const { getCategories, createCustomCategory, deleteCustomCategory } = require('../controllers/categoryController');

router.use(auth);
router.get('/', getCategories);
router.post('/custom', createCustomCategory);
router.delete('/custom/:id', deleteCustomCategory);

module.exports = router;
