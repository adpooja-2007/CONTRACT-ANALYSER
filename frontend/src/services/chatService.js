import api from '../utils/api';

const sendMessage = async (documentId, question) => {
  const response = await api.post('/chat', { documentId, question });
  return response.data;
};

const getChatHistory = async (documentId) => {
  const response = await api.get(`/chat/${documentId}`);
  return response.data;
};

const searchDocument = async (documentId, query) => {
  const response = await api.post('/chat/search', { documentId, query });
  return response.data;
};

export default {
  sendMessage,
  getChatHistory,
  searchDocument
};
