const { Document, Summary, RiskReport } = require('../models');
const reportService = require('../services/reportService');

// @desc    Get Summary by Document ID
// @route   GET /api/summary/:documentId
// @access  Private
const getSummaryByDocId = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const summary = await Summary.findOne({
      documentId: req.params.documentId
    });

    if (!summary) {
      res.status(404);
      throw new Error('Summary not found for this document');
    }

    res.json(summary);
  } catch (error) {
    next(error);
  }
};

// @desc    Get Risk Report by Document ID
// @route   GET /api/summary/:documentId/risks
// @access  Private
const getRisksByDocId = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const riskReport = await RiskReport.findOne({
      documentId: req.params.documentId
    });

    if (!riskReport) {
      res.status(404);
      throw new Error('Risk report not found for this document');
    }

    res.json(riskReport);
  } catch (error) {
    next(error);
  }
};

// @desc    Download PDF Analysis Report
// @route   GET /api/summary/:documentId/report
// @access  Private
const downloadPdfReport = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const summary = await Summary.findOne({ documentId: req.params.documentId });
    const riskReport = await RiskReport.findOne({ documentId: req.params.documentId });

    if (!summary || !riskReport) {
      res.status(400);
      throw new Error('Analysis report not ready for this document');
    }

    // Convert document to plain object and attach summary and riskReport (capitalized) to match client/pdf format
    const docObj = document.toObject();
    docObj.Summary = summary.toObject();
    docObj.RiskReport = riskReport.toObject();

    // Set the headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Analysis_Report_${document.fileName.replace(/\s+/g, '_')}.pdf`
    );

    // Generate PDF report and pipe it directly to response stream
    reportService.generatePDFReport(docObj, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummaryByDocId,
  getRisksByDocId,
  downloadPdfReport
};
