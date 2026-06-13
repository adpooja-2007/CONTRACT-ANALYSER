const { ChatHistory, Document } = require('../models');
const aiService = require('../services/aiService');

// @desc    Ask a question about a document (RAG Chatbot)
// @route   POST /api/chat
// @access  Private
const chatWithDoc = async (req, res, next) => {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
      res.status(400);
      throw new Error('Please provide documentId and question');
    }

    const document = await Document.findOne({
      _id: documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found or access denied');
    }

    // Call Python RAG Chatbot Service
    const aiResponse = await aiService.queryChatbot(documentId, question);

    // Save Chat History
    const chatLog = await ChatHistory.create({
      userId: req.user.id,
      documentId: documentId,
      question: question,
      answer: aiResponse.answer,
      sources: aiResponse.sources || []
    });

    res.status(201).json(chatLog);
  } catch (error) {
    next(error);
  }
};

// @desc    Get chat history for a document
// @route   GET /api/chat/:documentId
// @access  Private
const getChatHistory = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findOne({
      _id: documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found or access denied');
    }

    const history = await ChatHistory.find({
      documentId, userId: req.user.id
    }).sort({ timestamp: 1 });

    res.json(history);
  } catch (error) {
    next(error);
  }
};

// @desc    Perform Semantic Search on document
// @route   POST /api/chat/search
// @access  Private
const searchDocument = async (req, res, next) => {
  try {
    const { documentId, query } = req.body;

    if (!documentId || !query) {
      res.status(400);
      throw new Error('Please provide documentId and query');
    }

    const document = await Document.findOne({
      _id: documentId, userId: req.user.id
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found or access denied');
    }

    const searchResults = await aiService.semanticSearch(documentId, query);
    res.json(searchResults);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chatWithDoc,
  getChatHistory,
  searchDocument
};
