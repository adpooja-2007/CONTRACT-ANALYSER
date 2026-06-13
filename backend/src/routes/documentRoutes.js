const express = require('express');
const {
  uploadDocument,
  getDocuments,
  getDocumentDetails,
  deleteDocument,
  compareDocuments
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.post('/compare', compareDocuments);
router.get('/', getDocuments);
router.get('/:id', getDocumentDetails);
router.delete('/:id', deleteDocument);

module.exports = router;
