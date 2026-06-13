const express = require('express');
const {
  chatWithDoc,
  getChatHistory,
  searchDocument
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', chatWithDoc);
router.get('/:documentId', getChatHistory);
router.post('/search', searchDocument);

module.exports = router;
