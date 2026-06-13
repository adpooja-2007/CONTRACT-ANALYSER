import React, { useState, useRef } from 'react';
import { Upload, File, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import documentService from '../../services/documentService';

const UploadBox = ({ onSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [statusText, setStatusText] = useState('');
  const fileInputRef = useRef(null);

  const allowedExtensions = ['.pdf', '.docx', '.txt'];

  const validateFile = (file) => {
    setError('');
    if (!file) return false;

    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      setError('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum size allowed is 10MB.');
      return false;
    }

    return true;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');
    setProgress(5);
    setStatusText('Uploading contract to analysis server...');

    try {
      // Step 1: Upload and analyze
      const response = await documentService.uploadDocument(file, (percent) => {
        const displayProgress = Math.round(percent / 2);
        setProgress(displayProgress);
        if (percent === 100) {
          setStatusText('Auditing provisions & executing Legal NER extraction...');
        }
      });

      let currentProgress = 50;
      const interval = setInterval(() => {
        currentProgress += 5;
        if (currentProgress < 95) {
          setProgress(currentProgress);
          if (currentProgress === 65) {
            setStatusText('Analyzing document risks & compiling mitigation suggestions...');
          } else if (currentProgress === 80) {
            setStatusText('Indexing vector embedding nodes for AI chatbot co-pilot...');
          }
        }
      }, 500);

      setTimeout(() => {
        clearInterval(interval);
        setProgress(100);
        setStatusText('Audit finished! Preparing workspace...');
        setTimeout(() => {
          if (onSuccess) {
            onSuccess(response);
          }
        }, 800);
      }, 4000);

    } catch (err) {
      console.error(err);
      setError(err || 'Failed to upload and analyze document. Ensure the AI service is online.');
      setUploading(false);
      setProgress(0);
      setStatusText('');
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      {/* Drag & Drop Wrapper */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={!uploading ? triggerFileSelect : undefined}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300
          ${dragActive ? 'border-accent-primary bg-accent-soft/20 scale-[1.01]' : 'border-border-premium bg-white hover:border-accent-primary hover:bg-bg-primary/50'}
          ${uploading ? 'pointer-events-none border-[#D1D5DB] bg-bg-primary/30' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleChange}
          accept=".pdf,.docx,.txt"
          disabled={uploading}
        />

        {uploading ? (
          <div className="flex flex-col items-center py-6 space-y-4 w-full max-w-md">
            <Loader2 className="h-10 w-10 text-accent-primary animate-spin" />
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-text-primary">{statusText}</p>
              <p className="text-xs text-text-secondary">Please do not navigate away during this analysis.</p>
            </div>
            <div className="w-full bg-border-premium rounded-full h-2 overflow-hidden border border-border-premium">
              <div
                className="bg-accent-primary h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-text-primary font-mono font-bold">{progress}%</span>
          </div>
        ) : file ? (
          <div className="flex flex-col items-center py-4 space-y-4">
            <div className="p-4 bg-accent-soft text-accent-primary rounded-2xl border border-accent-primary/10">
              <File className="h-10 w-10" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-text-primary max-w-md truncate">{file.name}</p>
              <p className="text-xs text-text-secondary mt-0.5">{formatBytes(file.size)}</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpload();
                }}
                className="px-6 py-2.5 bg-accent-primary hover:bg-opacity-95 active:scale-95 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                Analyze with Legiscribe AI
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="px-6 py-2.5 bg-white hover:bg-bg-primary text-text-secondary border border-border-premium font-semibold rounded-xl text-xs transition-all"
              >
                Cancel & Change File
              </button>
            </div>
          </div>
        ) : (
          <div className="py-8 space-y-4">
            <div className="mx-auto w-12 h-12 bg-accent-soft rounded-2xl border border-accent-primary/10 flex items-center justify-center text-accent-primary transition-colors">
              <Upload className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">
                Drag & drop your agreement here, or <span className="text-accent-primary hover:underline">browse files</span>
              </p>
              <p className="text-xs text-text-secondary mt-1">Supports PDF, DOCX, and TXT formats (Max 10MB)</p>
            </div>
          </div>
        )}
      </div>

      {/* Error Message Box */}
      {error && (
        <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-3 text-rose-700 text-xs">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-rose-500" />
          <div className="flex-1">
            <p className="font-bold">Failed to process contract</p>
            <p className="mt-1 leading-relaxed text-rose-700/80 font-medium">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadBox;
