const express = require('express');
const router = express.Router();
const {
  createBook,
  listBooks,
  getBookById,
  updateBook,
  markBookSold,
  deleteBook,
} = require('../controllers/bookController');

router.get('/', listBooks);
router.post('/', createBook);
router.get('/:id', getBookById);
router.patch('/:id', updateBook);
router.patch('/:id/sold', markBookSold);
router.delete('/:id', deleteBook);

module.exports = router;
