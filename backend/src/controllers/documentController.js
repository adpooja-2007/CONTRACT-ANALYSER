const { Document, Summary, RiskReport, ChatHistory } = require('../models');
const aiService = require('../services/aiService');
const fs = require('fs');
const path = require('path');

// Helper to construct a rollback of document records in case of pipeline failure
const rollbackUpload = async (docId, filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    if (docId) {
      await Document.deleteOne({ _id: docId });
      await Summary.deleteOne({ documentId: docId });
      await RiskReport.deleteOne({ documentId: docId });
    }
  } catch (err) {
    console.error('Rollback failed:', err);
  }
};

// @desc    Upload document and analyze it
// @route   POST /api/documents/upload
// @access  Private
const uploadDocument = async (req, res, next) => {
  let docId = null;
  let filePath = null;
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a file');
    }

    const { originalname, path: localPath, mimetype } = req.file;
    filePath = localPath;

    // Determine simplified file type
    let fileType = 'txt';
    if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
      fileType = 'pdf';
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || originalname.endsWith('.docx')) {
      fileType = 'docx';
    }

    // 1. Save Document record to MongoDB
    const document = await Document.create({
      userId: req.user.id,
      fileName: originalname,
      filePath: filePath,
      fileType: fileType
    });
    docId = document._id;

    // 2. Call AI Service to parse and analyze the file
    let aiResults;
    try {
      aiResults = await aiService.analyzeDocument(filePath, fileType, document._id.toString());
    } catch (aiError) {
      await rollbackUpload(docId, filePath);
      throw new Error(`AI Analysis failed: ${aiError.message}`);
    }

    // 3. Save Summary record to MongoDB
    const summaryData = aiResults.summary;
    const summary = await Summary.create({
      documentId: document._id,
      shortSummary: summaryData.shortSummary,
      detailedSummary: summaryData.detailedSummary,
      keyHighlights: summaryData.keyHighlights || [],
      entities: summaryData.entities || null
    });

    // 4. Save RiskReport record to MongoDB
    const riskData = aiResults.riskReport;
    const clauseData = aiResults.clauses;
    const riskReport = await RiskReport.create({
      documentId: document._id,
      riskScore: riskData.riskScore,
      risks: riskData.risks || [],
      clauses: clauseData || []
    });

    // Construct the fully structured object to return to client (maintaining .Summary and .RiskReport structure)
    const fullDocObj = document.toObject();
    fullDocObj.Summary = summary.toObject();
    fullDocObj.RiskReport = riskReport.toObject();

    res.status(201).json(fullDocObj);
  } catch (error) {
    if (docId) {
      await rollbackUpload(docId, filePath);
    } else if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Get user's uploaded documents
// @route   GET /api/documents
// @access  Private
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ userId: req.user.id }).sort({ uploadedAt: -1 });
    
    // Fetch associated summaries and risk reports sequentially for response payloads
    const populatedDocs = [];
    for (const doc of documents) {
      const summary = await Summary.findOne({ documentId: doc._id }, { shortSummary: 1 });
      const riskReport = await RiskReport.findOne({ documentId: doc._id }, { riskScore: 1, risks: 1 });
      
      const docObj = doc.toObject();
      docObj.Summary = summary ? summary.toObject() : null;
      docObj.RiskReport = riskReport ? riskReport.toObject() : null;
      populatedDocs.push(docObj);
    }

    res.json(populatedDocs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single document details
// @route   GET /api/documents/:id
// @access  Private
const getDocumentDetails = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user.id });

    if (!document) {
      res.status(404);
      throw new Error('Document not found or access denied');
    }

    const summary = await Summary.findOne({ documentId: req.params.id });
    const riskReport = await RiskReport.findOne({ documentId: req.params.id });

    const docObj = document.toObject();
    docObj.Summary = summary ? summary.toObject() : null;
    docObj.RiskReport = riskReport ? riskReport.toObject() : null;

    // Fetch raw text from AI Service
    try {
      const textData = await aiService.getDocumentText(req.params.id);
      docObj.fullText = textData.full_text;
      docObj.chunks = textData.chunks;
    } catch (textErr) {
      console.warn("Could not load document text:", textErr.message);
      docObj.fullText = "";
      docObj.chunks = [];
    }

    res.json(docObj);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user.id });

    if (!document) {
      res.status(404);
      throw new Error('Document not found or access denied');
    }

    // Delete the file from local disk
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    // Delete document and all associated summaries, risk reports, and chatbot logs
    await Summary.deleteOne({ documentId: req.params.id });
    await RiskReport.deleteOne({ documentId: req.params.id });
    await ChatHistory.deleteMany({ documentId: req.params.id });
    await Document.deleteOne({ _id: req.params.id });

    res.json({ message: 'Document and analysis deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare two documents
// @route   POST /api/documents/compare
// @access  Private
const compareDocuments = async (req, res, next) => {
  try {
    const { documentIdA, documentIdB } = req.body;
    if (!documentIdA || !documentIdB) {
      res.status(400);
      throw new Error('Please provide both documentIdA and documentIdB');
    }

    // Verify ownership for document A
    const docA = await Document.findOne({ _id: documentIdA, userId: req.user.id });

    // Verify ownership for document B
    const docB = await Document.findOne({ _id: documentIdB, userId: req.user.id });

    if (!docA || !docB) {
      res.status(404);
      throw new Error('One or both documents not found or access denied');
    }

    // Call AI service comparison
    const result = await aiService.compareDocuments(documentIdA, documentIdB);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentDetails,
  deleteDocument,
  compareDocuments
};
