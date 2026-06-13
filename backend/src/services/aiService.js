const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const analyzeDocument = async (filePath, fileType, documentId) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/analyze`, {
      file_path: filePath,
      file_type: fileType,
      document_id: documentId
    });
    return response.data;
  } catch (error) {
    console.error('Error calling AI Service /analyze:', error.message);
    throw new Error('AI analysis failed. Please make sure the AI service is running.');
  }
};

const queryChatbot = async (documentId, question) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/chat`, {
      document_id: documentId,
      question: question
    });
    return response.data;
  } catch (error) {
    console.error('Error calling AI Service /chat:', error.message);
    throw new Error('Chatbot query failed. Please make sure the AI service is running.');
  }
};

const semanticSearch = async (documentId, query) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/search`, {
      document_id: documentId,
      query: query
    });
    return response.data;
  } catch (error) {
    console.error('Error calling AI Service /search:', error.message);
    throw new Error('Semantic search failed. Please make sure the AI service is running.');
  }
};

const compareDocuments = async (documentIdA, documentIdB) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/compare`, {
      document_id_a: documentIdA,
      document_id_b: documentIdB
    });
    return response.data;
  } catch (error) {
    console.error('Error calling AI Service /compare:', error.message);
    throw new Error('Contract comparison failed. Please make sure the AI service is running.');
  }
};

const getDocumentText = async (documentId) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/document/${documentId}/text`);
    return response.data;
  } catch (error) {
    console.error('Error calling AI Service /document/:id/text:', error.message);
    throw new Error('Failed to retrieve parsed document text.');
  }
};

module.exports = {
  analyzeDocument,
  queryChatbot,
  semanticSearch,
  compareDocuments,
  getDocumentText
};
