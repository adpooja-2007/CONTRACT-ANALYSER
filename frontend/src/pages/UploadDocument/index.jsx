import React from 'react';
import { useNavigate } from 'react-router-dom';
import UploadBox from '../../components/UploadBox';
import { FileUp, HelpCircle } from 'lucide-react';

const UploadDocument = () => {
  const navigate = useNavigate();

  const handleUploadSuccess = (document) => {
    navigate(`/document/${document.id}`);
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-xl font-extrabold text-text-primary tracking-tight uppercase flex items-center gap-2">
          <FileUp className="h-5.5 w-5.5 text-accent-primary" />
          Audit Legal Agreement
        </h2>
        <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-semibold">
          Upload employment agreements, non-compete forms, vendor terms, or commercial contracts. The Legiscribe AI engine will analyze risk parameters, flag non-compliant clauses, extract legal entities, and open an interactive chatbot.
        </p>
      </div>

      {/* Upload Zone */}
      <div className="premium-card p-6">
        <UploadBox onSuccess={handleUploadSuccess} />
      </div>

      {/* Instructions card */}
      <div className="premium-card p-6 flex items-start space-x-4 bg-white">
        <div className="p-2.5 bg-accent-soft text-accent-primary rounded-xl shrink-0">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div className="text-xs leading-relaxed space-y-2.5">
          <h4 className="font-extrabold text-text-primary uppercase tracking-wider">Instructions & Guidelines</h4>
          <ol className="list-decimal pl-4 space-y-2 text-text-secondary font-medium">
            <li>Select a document in **PDF**, **DOCX**, or **TXT** format.</li>
            <li>Click **"Analyze with Legiscribe AI"** to start the parsing and risk valuation pipeline.</li>
            <li>Once analyzed, you will be automatically redirected to the document details workspace containing risk analysis matrices, extracted core clauses, entity tags, and the persistent legal chatbot.</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default UploadDocument;
