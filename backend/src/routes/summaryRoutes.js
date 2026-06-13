const express = require('express');
const {
  getSummaryByDocId,
  getRisksByDocId,
  downloadPdfReport
} = require('../controllers/summaryController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:documentId', getSummaryByDocId);
router.get('/:documentId/risks', getRisksByDocId);
router.get('/:documentId/report', downloadPdfReport);

module.exports = router;
