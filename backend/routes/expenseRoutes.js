const express = require('express');
const router = express.Router();
const {
  getExpenses,
  addExpense,
  deleteExpense,
  getSummary,
} = require('../controllers/expenseController');

router.route('/')
  .get(getExpenses)
  .post(addExpense);

router.route('/summary')
  .get(getSummary);

router.route('/:id')
  .delete(deleteExpense);

module.exports = router;
