import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRightLeft, 
  Loader2, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  ShieldAlert,
  Layers
} from 'lucide-react';
import documentService from '../../services/documentService';
import api from '../../utils/api';

const CompareContracts = () => {
  const [documents, setDocuments] = useState([]);
  const [docA, setDocA] = useState('');
  const [docB, setDocB] = useState('');
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');
  const [comparisonResults, setComparisonResults] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const list = await documentService.getDocuments();
        setDocuments(list);
      } catch (err) {
        console.error(err);
        setError('Failed to load document list for comparison.');
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!docA || !docB) {
      alert('Please select two different documents to compare.');
      return;
    }
    if (docA === docB) {
      alert('Please select two different agreements (you cannot compare a document with itself).');
      return;
    }

    setComparing(true);
    setError('');
    setComparisonResults(null);

    try {
      const response = await api.post('/documents/compare', {
        documentIdA: docA,
        documentIdB: docB
      });
      setComparisonResults(response.data.comparison || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Comparison request failed. Ensure both documents have finished parsing.');
    } finally {
      setComparing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Unchanged':
        return <span className="bg-[#E6F4EA] text-[#137333] border border-[#137333]/15 px-2.5 py-1 rounded-full text-[9px] uppercase font-extrabold">Unchanged</span>;
      case 'Modified':
        return <span className="bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A] px-2.5 py-1 rounded-full text-[9px] uppercase font-extrabold">Modified</span>;
      case 'Added':
        return <span className="bg-accent-soft text-accent-primary border border-accent-primary/10 px-2.5 py-1 rounded-full text-[9px] uppercase font-extrabold">Added</span>;
      case 'Removed':
        return <span className="bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5] px-2.5 py-1 rounded-full text-[9px] uppercase font-extrabold">Removed</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-colors text-xs font-bold group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Selectors Dashboard Panel */}
      <div className="premium-card p-6 space-y-6 bg-white">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-accent-soft text-accent-primary rounded-xl border border-accent-primary/10">
            <ArrowRightLeft className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Compare Legal Contracts</h3>
            <p className="text-xs text-text-secondary mt-0.5 font-semibold">Perform side-by-side analysis of two contract agreements using Legal-BERT and conceptual similarity.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-8 w-8 text-accent-primary animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleCompare} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            {/* Baseline Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Baseline Contract (A)</label>
              <select
                value={docA}
                onChange={(e) => setDocA(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary focus:outline-none transition-colors"
                required
              >
                <option value="">-- Select baseline file --</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>{doc.fileName}</option>
                ))}
              </select>
            </div>

            {/* Target Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Proposed Contract (B)</label>
              <select
                value={docB}
                onChange={(e) => setDocB(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary focus:outline-none transition-colors"
                required
              >
                <option value="">-- Select proposed file --</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>{doc.fileName}</option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={comparing || !docA || !docB}
              className="w-full py-3 bg-accent-primary hover:bg-opacity-95 disabled:bg-[#D1D5DB] disabled:text-[#9CA3AF] active:scale-95 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-sm"
            >
              {comparing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Comparing Agreements...</span>
                </>
              ) : (
                <>
                  <ArrowRightLeft className="h-4 w-4" />
                  <span>Start Audit Comparison</span>
                </>
              )}
            </button>
          </form>
        )}

        {error && (
          <p className="text-xs text-rose-700 italic bg-rose-50 p-3 rounded-lg border border-rose-100 font-semibold">{error}</p>
        )}
      </div>

      {/* Comparison Results Details Panel */}
      {comparisonResults && (
        <div className="premium-card p-6 space-y-6 bg-white animate-slide-up">
          <div className="flex items-center justify-between border-b border-border-premium pb-4">
            <h4 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Audit Difference Log</h4>
            <span className="text-[9px] text-accent-primary font-bold uppercase bg-accent-soft border border-accent-primary/10 px-3 py-1 rounded-full">
              Legal-BERT Checked
            </span>
          </div>

          {comparisonResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-text-secondary">
              <CheckCircle2 className="h-12 w-12 text-[#137333] mb-3" />
              <p className="font-bold text-text-primary text-base">Contracts are identical!</p>
              <p className="text-xs text-text-secondary mt-1">No conceptual differences detected across clause structures.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comparisonResults.map((item, index) => (
                <div key={index} className="border border-border-premium bg-bg-primary/45 rounded-xl p-5 hover:bg-bg-primary/80 transition-all space-y-4">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-premium pb-3">
                    <div className="flex items-center space-x-2">
                      <Layers className="h-4.5 w-4.5 text-text-secondary" />
                      <h5 className="text-sm font-extrabold text-text-primary tracking-tight">{item.clause_type}</h5>
                    </div>
                    <div className="flex items-center space-x-3.5">
                      {item.status === 'Modified' && (
                        <span className="text-[10px] font-mono font-bold text-text-secondary">
                          Semantic Match: {Math.round(item.similarity * 100)}%
                        </span>
                      )}
                      {getStatusBadge(item.status)}
                    </div>
                  </div>

                  {/* Side-by-Side Panels */}
                  {(item.text_a || item.text_b) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: baseline file (text_a) */}
                      <div className="premium-card p-4 bg-white flex flex-col min-h-24">
                        <div className="text-[9px] text-text-secondary font-bold uppercase tracking-wider mb-2 pb-1 border-b border-border-premium flex items-center justify-between">
                          <span>Baseline Contract (A)</span>
                          {item.status === 'Removed' && <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded text-[8px]">Removed</span>}
                        </div>
                        {item.text_a ? (
                          <p className="text-xs leading-relaxed text-text-primary font-mono whitespace-pre-wrap flex-1 select-all bg-bg-primary/30 p-2.5 rounded-lg border border-border-premium">
                            {item.text_a}
                          </p>
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-center p-4 text-text-secondary italic text-xs bg-bg-primary/20 rounded-lg border border-dashed border-border-premium">
                            Clause not present in Baseline Contract (A)
                          </div>
                        )}
                      </div>

                      {/* Right: proposed file (text_b) */}
                      <div className="premium-card p-4 bg-white flex flex-col min-h-24">
                        <div className="text-[9px] text-text-secondary font-bold uppercase tracking-wider mb-2 pb-1 border-b border-border-premium flex items-center justify-between">
                          <span>Proposed Contract (B)</span>
                          {item.status === 'Added' && <span className="text-accent-primary bg-accent-soft px-1.5 py-0.5 rounded text-[8px]">Added</span>}
                        </div>
                        {item.text_b ? (
                          <p className="text-xs leading-relaxed text-text-primary font-mono whitespace-pre-wrap flex-1 select-all bg-bg-primary/30 p-2.5 rounded-lg border border-border-premium">
                            {item.text_b}
                          </p>
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-center p-4 text-text-secondary italic text-xs bg-bg-primary/20 rounded-lg border border-dashed border-border-premium">
                            Clause not present in Proposed Contract (B)
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Summary of Differences */}
                  <div className="flex items-start space-x-2.5 text-xs leading-relaxed text-text-primary bg-white p-4 rounded-xl border border-border-premium">
                    <Info className="h-4.5 w-4.5 shrink-0 text-text-secondary mt-0.5" />
                    <div>
                      <strong className="text-text-primary block mb-0.5">Audit Log Difference Summary:</strong>
                      {item.difference.split('\n').map((line, lIdx) => (
                        <p key={lIdx} className={line.trim().startsWith('-') || line.trim().startsWith('*') ? 'pl-2 mt-1 list-item list-inside' : 'mt-1'}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompareContracts;
