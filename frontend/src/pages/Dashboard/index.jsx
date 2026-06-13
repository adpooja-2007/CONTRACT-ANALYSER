import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FileText, 
  Trash2, 
  Download, 
  Eye, 
  Upload, 
  AlertTriangle, 
  ShieldCheck, 
  Database,
  Loader2,
  ArrowRightLeft
} from 'lucide-react';
import documentService from '../../services/documentService';

const Dashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const list = await documentService.getDocuments();
      setDocuments(list);
    } catch (err) {
      console.error(err);
      setError('Failed to load contract list. Verify connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this contract and its analyses? This action cannot be undone.')) {
      return;
    }

    setActionLoading(id);
    try {
      await documentService.deleteDocument(id);
      setDocuments(documents.filter((doc) => doc.id !== id));
    } catch (err) {
      alert(err || 'Failed to delete document');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = async (doc, e) => {
    e.stopPropagation();
    setActionLoading(doc.id);
    try {
      await documentService.downloadReport(doc.id, doc.fileName);
    } catch (err) {
      alert(err || 'Failed to download report');
    } finally {
      setActionLoading(null);
    }
  };

  const totalContracts = documents.length;
  const avgRisk = totalContracts > 0
    ? Math.round(documents.reduce((acc, doc) => acc + (doc.RiskReport?.riskScore || 0), 0) / totalContracts)
    : 0;
  
  const highRiskCount = documents.filter(doc => (doc.RiskReport?.riskScore || 0) > 60).length;

  const getRiskBadge = (score) => {
    if (score > 60) {
      return (
        <span className="bg-[#F8D7DA] text-[#721C24] border border-[#F5C6CB] px-2.5 py-1 rounded-full text-[10px] uppercase font-extrabold">
          High ({score})
        </span>
      );
    } else if (score > 30) {
      return (
        <span className="bg-[#FBE7C6] text-[#856404] border border-[#FFEBAA] px-2.5 py-1 rounded-full text-[10px] uppercase font-extrabold">
          Med ({score})
        </span>
      );
    }
    return (
      <span className="bg-[#CDEAC0] text-[#155724] border border-[#C3E6CB] px-2.5 py-1 rounded-full text-[10px] uppercase font-extrabold">
        Low ({score})
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Stats Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Documents Card */}
        <div className="premium-card p-6 flex items-center space-x-4 h-24">
          <div className="p-3.5 bg-accent-soft border border-accent-primary/10 rounded-xl text-accent-primary">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Total Audits</span>
            <p className="text-2xl font-black text-text-primary mt-1 leading-none">{totalContracts}</p>
          </div>
        </div>

        {/* Avg Risk Card */}
        <div className="premium-card p-6 flex items-center space-x-4 h-24">
          <div className="p-3.5 bg-[#E6F4EA] border border-[#137333]/10 rounded-xl text-[#137333]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Average Risk Index</span>
            <p className="text-2xl font-black text-text-primary mt-1 leading-none">{avgRisk}/100</p>
          </div>
        </div>

        {/* High Risk Flags Card */}
        <div className="premium-card p-6 flex items-center space-x-4 h-24">
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">High Risk Alerts</span>
            <p className="text-2xl font-black text-text-primary mt-1 leading-none">{highRiskCount}</p>
          </div>
        </div>
      </div>

      {/* History Table and List */}
      <div className="premium-card overflow-hidden bg-white">
        <div className="px-6 py-5 border-b border-border-premium flex flex-col sm:flex-row items-center justify-between gap-4 bg-bg-primary/40">
          <div>
            <h3 className="text-sm font-extrabold text-text-primary tracking-wide uppercase">Historical Agreement Audits</h3>
            <p className="text-xs text-text-secondary mt-0.5 font-semibold">Select a contract row to open details workspaces and co-pilot assistants</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/compare"
              className="flex items-center space-x-2 px-4 py-2.5 border border-border-premium bg-white hover:bg-bg-primary active:scale-95 text-text-primary font-bold rounded-xl text-xs tracking-wide transition-all shadow-sm"
            >
              <ArrowRightLeft className="h-4 w-4 text-accent-primary" />
              <span>Compare Agreements</span>
            </Link>
            <Link
              to="/upload"
              className="flex items-center space-x-2 px-4 py-2.5 bg-accent-primary hover:bg-opacity-95 active:scale-95 text-white font-bold rounded-xl text-xs tracking-wide transition-all shadow-sm"
            >
              <Upload className="h-4 w-4" />
              <span>Audit New Contract</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="h-10 w-10 text-accent-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-650 text-sm font-semibold italic py-16">{error}</div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-6">
            <Database className="h-12 w-12 text-text-secondary mb-4" />
            <h4 className="text-sm font-bold text-text-primary uppercase">No documents analyzed yet</h4>
            <p className="text-xs text-text-secondary max-w-sm leading-relaxed mt-1.5 font-medium">
              Upload employee contracts, non-disclosures, or services agreements to generate intelligence assessments.
            </p>
            <Link
              to="/upload"
              className="mt-5 px-6 py-2.5 bg-accent-primary hover:bg-opacity-95 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
            >
              Upload First File
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-premium bg-bg-primary/20 text-[10px] text-text-secondary font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Contract Name</th>
                  <th className="px-6 py-4">Audited Date</th>
                  <th className="px-6 py-4">Risk score</th>
                  <th className="px-6 py-4">Summary Preview</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-premium text-text-secondary">
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => navigate(`/document/${doc.id}`)}
                    className="hover:bg-bg-primary/50 cursor-pointer transition-colors group"
                  >
                    <td className="px-6 py-4 font-bold text-text-primary max-w-xs truncate group-hover:text-accent-primary transition-colors">
                      {doc.fileName}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-text-secondary">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {getRiskBadge(doc.RiskReport?.riskScore || 0)}
                    </td>
                    <td className="px-6 py-4 text-xs text-text-secondary max-w-sm truncate leading-relaxed font-medium">
                      {doc.Summary?.shortSummary || 'No summary compiled.'}
                    </td>
                    <td className="px-6 py-4 text-right flex items-center justify-end space-x-2.5" onClick={(e) => e.stopPropagation()}>
                      {actionLoading === doc.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-text-secondary" />
                      ) : (
                        <>
                          <button
                            onClick={() => navigate(`/document/${doc.id}`)}
                            className="p-2 bg-white border border-border-premium hover:border-accent-primary hover:text-accent-primary rounded-lg text-text-secondary transition-all active:scale-90"
                            title="View Analysis"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => handleDownload(doc, e)}
                            className="p-2 bg-white border border-border-premium hover:border-[#137333] hover:text-[#137333] rounded-lg text-text-secondary transition-all active:scale-90"
                            title="Download Report"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(doc.id, e)}
                            className="p-2 bg-white border border-border-premium hover:border-rose-600 hover:text-rose-600 rounded-lg text-text-secondary transition-all active:scale-90"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
