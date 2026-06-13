import api from '../utils/api';

const getDocuments = async () => {
  const response = await api.get('/documents');
  return response.data;
};

const getDocumentDetails = async (id) => {
  const response = await api.get(`/documents/${id}`);
  return response.data;
};

const uploadDocument = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percentCompleted);
      }
    }
  });
  return response.data;
};

const deleteDocument = async (id) => {
  const response = await api.delete(`/documents/${id}`);
  return response.data;
};

const downloadReport = async (documentId, fileName) => {
  const response = await api.get(`/summary/${documentId}/report`, {
    responseType: 'blob' // Essential for downloading binary PDF data
  });
  
  // Create download link on the fly in the browser DOM
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', `Analysis_Report_${fileName.replace(/\s+/g, '_')}.pdf`);
  document.body.appendChild(link);
  link.click();
  
  // Clean up
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
};

export default {
  getDocuments,
  getDocumentDetails,
  uploadDocument,
  deleteDocument,
  downloadReport
};
