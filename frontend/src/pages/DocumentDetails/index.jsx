import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  ShieldAlert, 
  BookOpen, 
  Search, 
  Download, 
  ArrowLeft,
  Calendar,
  Layers,
  Loader2,
  AlertTriangle
} from 'lucide-react';

import documentService from '../../services/documentService';
import chatService from '../../services/chatService';
import SummaryCard from '../../components/SummaryCard';
import RiskCard from '../../components/RiskCard';
import ClauseCard from '../../components/ClauseCard';
import ChatBox from '../../components/ChatBox';

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('summary');
  const [downloading, setDownloading] = useState(false);
  const [highlightText, setHighlightText] = useState('');

  // Semantic Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const data = await documentService.getDocumentDetails(id);
      setDocument(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load contract details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'viewer' && highlightText) {
      const timer = setTimeout(() => {
        const markElement = document.querySelector('mark');
        if (markElement) {
          markElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [activeTab, highlightText]);

  const handleDownload = async () => {
    if (!document) return;
    setDownloading(true);
    try {
      await documentService.downloadReport(document.id, document.fileName);
    } catch (err) {
      alert(err || 'Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  const handleSemanticSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchLoading) return;

    setSearchLoading(true);
    setSearchError('');
    setSearchResults([]);

    try {
      const data = await chatService.searchDocument(id, searchQuery);
      setSearchResults(data.results || []);
    } catch (err) {
      console.error(err);
      setSearchError(err || 'Semantic search request failed.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleLocateClause = (content) => {
    setHighlightText(content);
    setActiveTab('viewer');
  };

  const highlightPhrase = (text, phrase) => {
    if (!phrase || !phrase.trim()) return text;
    
    // Normalize helper: converts all whitespace sequences to a single space
    const normalize = (str) => str.replace(/\s+/g, ' ').trim();
    
    const cleanPhrase = phrase.trim();
    
    // Try to find a match by gradually shortening the search phrase if it's not found
    let searchStr = cleanPhrase;
    if (searchStr.length > 120) {
      searchStr = searchStr.substring(0, 120);
    }
    
    const normText = normalize(text);
    const normSearchStr = normalize(searchStr);
    
    let matchFound = false;
    let matchIndexNorm = -1;
    let matchedLengthNorm = 0;
    
    // We try progressive shortening matching options
    const searchOptions = [
      normSearchStr,
      normSearchStr.length > 80 ? normSearchStr.substring(0, 80) : null,
      normSearchStr.length > 40 ? normSearchStr.substring(0, 40) : null,
      normSearchStr.length > 20 ? normSearchStr.substring(0, 20) : null,
    ].filter(Boolean);
    
    for (const opt of searchOptions) {
      const idx = normText.toLowerCase().indexOf(opt.toLowerCase());
      if (idx !== -1) {
        matchIndexNorm = idx;
        matchedLengthNorm = opt.length;
        matchFound = true;
        break;
      }
    }
    
    if (!matchFound) {
      // Fallback: search for any 4 consecutive words overlap
      const words = normSearchStr.split(' ');
      if (words.length >= 4) {
        for (let i = 0; i <= words.length - 4; i++) {
          const subPhrase = words.slice(i, i + 4).join(' ');
          const idx = normText.toLowerCase().indexOf(subPhrase.toLowerCase());
          if (idx !== -1) {
            matchIndexNorm = idx;
            matchedLengthNorm = subPhrase.length;
            matchFound = true;
            break;
          }
        }
      }
    }
    
    if (!matchFound) {
      return text;
    }
    
    // Map the normalized position back to original text offsets
    let origIndex = -1;
    let origEndIndex = -1;
    
    let normPos = 0;
    let origPos = 0;
    
    // Find the start offset in original text
    while (normPos < matchIndexNorm && origPos < text.length) {
      const cNorm = normText[normPos];
      if (cNorm === ' ') {
        while (origPos < text.length && /\s/.test(text[origPos])) {
          origPos++;
        }
        normPos++;
      } else {
        while (origPos < text.length && text[origPos] !== cNorm) {
          origPos++;
        }
        if (origPos < text.length) {
          origPos++;
          normPos++;
        }
      }
    }
    
    origIndex = origPos;
    
    // Find the end offset in original text
    const matchEndNorm = matchIndexNorm + matchedLengthNorm;
    while (normPos < matchEndNorm && origPos < text.length) {
      const cNorm = normText[normPos];
      if (cNorm === ' ') {
        while (origPos < text.length && /\s/.test(text[origPos])) {
          origPos++;
        }
        normPos++;
      } else {
        while (origPos < text.length && text[origPos] !== cNorm) {
          origPos++;
        }
        if (origPos < text.length) {
          origPos++;
          normPos++;
        }
      }
    }
    
    origEndIndex = origPos;
    
    if (origIndex === -1 || origEndIndex === -1 || origIndex >= origEndIndex) {
      return text;
    }
    
    const before = text.substring(0, origIndex);
    const matched = text.substring(origIndex, origEndIndex);
    const after = text.substring(origEndIndex);
    
    return (
      <>
        {before}
        <mark className="bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5 rounded border border-[#FDE68A] font-semibold">{matched}</mark>
        {after}
      </>
    );
  };

  if (loading) {
    return (
      <div className="flex h-[450px] items-center justify-center">
        <Loader2 className="h-10 w-10 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="premium-card p-10 text-center space-y-4 max-w-xl mx-auto">
        <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
        <h3 className="text-sm font-extrabold text-text-primary uppercase">Error Loading Document</h3>
        <p className="text-xs text-text-secondary font-medium">{error || 'Document not found or access denied.'}</p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2.5 bg-accent-primary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold shadow-sm"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const tabItems = [
    { id: 'summary', name: 'AI Summary', icon: FileText },
    { id: 'risks', name: 'Risk Assessment', icon: ShieldAlert },
    { id: 'clauses', name: 'Core Clauses', icon: BookOpen },
    { id: 'viewer', name: 'Original Document', icon: FileText },
    { id: 'search', name: 'Semantic Search', icon: Search }
  ];

  return (
    <div className="space-y-6">
      {/* Page Navigation and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-colors text-xs font-bold group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Dashboard</span>
        </button>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#137333] hover:bg-opacity-95 disabled:bg-[#D1D5DB] text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Contract File Banner Card */}
      <div className="premium-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-accent-soft text-accent-primary rounded-xl shrink-0 border border-accent-primary/10">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-text-primary leading-snug tracking-tight max-w-xl truncate">
              {document.fileName}
            </h2>
            <div className="flex items-center space-x-4 mt-1.5 text-xs text-text-secondary font-semibold">
              <span className="bg-bg-primary px-2.5 py-0.5 rounded text-[10px] uppercase font-bold text-text-secondary border border-border-premium">
                {document.fileType.toUpperCase()}
              </span>
              <span className="flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5 text-text-secondary" />
                <span>Audited: {new Date(document.uploadedAt).toLocaleDateString()}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Aggregate Risk Score Badge */}
        <div className="flex items-center space-x-3 bg-bg-primary px-4 py-2.5 rounded-xl border border-border-premium self-start md:self-center">
          <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Risk score:</span>
          <span className={`text-base font-mono font-black ${
            document.RiskReport?.riskScore > 60 ? 'text-[#B91C1C]' : document.RiskReport?.riskScore > 30 ? 'text-[#D97706]' : 'text-[#15803D]'
          }`}>
            {document.RiskReport?.riskScore}/100
          </span>
        </div>
      </div>

      {/* Two-Panel Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Panel - Analysis Results Tabs */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs Navigation Menu */}
          <div className="border-b border-border-premium bg-bg-primary/50 flex overflow-x-auto select-none rounded-2xl p-1.5 border border-border-premium bg-white">
            {tabItems.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap
                    ${active
                      ? 'bg-accent-soft text-accent-primary border border-accent-primary/10 shadow-sm'
                      : 'text-text-secondary hover:text-text-primary'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel Content */}
          <div className="animate-slide-up">
            {activeTab === 'summary' && (
              <SummaryCard summary={document.Summary} />
            )}

            {activeTab === 'risks' && (
              <RiskCard riskReport={document.RiskReport} />
            )}

            {activeTab === 'clauses' && (
              <ClauseCard clauses={document.RiskReport?.clauses} onLocateClause={handleLocateClause} />
            )}

            {activeTab === 'viewer' && (
              <div className="premium-card p-6 bg-white space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-premium pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Original Document Text</h3>
                    <p className="text-xs text-text-secondary mt-0.5 font-semibold">Review the raw extracted contract text. Active highlights are styled below.</p>
                  </div>
                  {highlightText && (
                    <button
                      onClick={() => setHighlightText('')}
                      className="text-[10px] bg-rose-50 text-rose-650 border border-rose-100 hover:bg-rose-100 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer"
                    >
                      Clear Highlight
                    </button>
                  )}
                </div>

                {document.fullText ? (
                  <div className="bg-bg-primary border border-border-premium rounded-xl p-5 font-mono text-xs leading-relaxed text-text-primary max-h-[600px] overflow-y-auto whitespace-pre-wrap select-all">
                    {highlightText ? (
                      highlightPhrase(document.fullText, highlightText)
                    ) : (
                      document.fullText
                    )}
                  </div>
                ) : (
                  <div className="text-center py-16 text-text-secondary italic text-xs font-semibold space-y-2">
                    <p className="text-text-primary font-bold">No text chunks found for this document ID.</p>
                    <p className="text-[11px] text-text-secondary max-w-md mx-auto leading-relaxed">
                      If this document was uploaded while the Python AI Service was offline, please upload a fresh copy of this contract on the dashboard to enable full text viewing, clause highlights, and semantic search.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'search' && (
              <div className="premium-card p-6 space-y-6 bg-white">
                <div>
                  <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Semantic Similarity Search</h3>
                  <p className="text-xs text-text-secondary mt-1 font-semibold">
                    Query contract clauses conceptually. Legiscribe uses vector embeddings to retrieve matches even if exact keywords differ.
                  </p>
                </div>

                {/* Query Form */}
                <form onSubmit={handleSemanticSearch} className="flex gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search concepts (e.g. intellectual property details, employee responsibilities, notice period)..."
                    className="flex-1 px-4 py-3 bg-white border border-border-premium focus:border-accent-primary focus:ring-1 focus:ring-accent-primary rounded-xl text-xs text-text-primary placeholder-text-secondary focus:outline-none transition-colors"
                    disabled={searchLoading}
                  />
                  <button
                    type="submit"
                    disabled={!searchQuery.trim() || searchLoading}
                    className="px-5 py-3 bg-accent-primary hover:bg-opacity-95 disabled:bg-[#D1D5DB] disabled:text-[#9CA3AF] active:scale-95 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center space-x-2 shrink-0 shadow-sm"
                  >
                    {searchLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span>Search</span>
                  </button>
                </form>

                {searchError && (
                  <p className="text-xs text-rose-700 italic bg-rose-50 p-3 rounded-lg border border-rose-100 font-semibold">{searchError}</p>
                )}

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">Matched Passages ({searchResults.length})</h4>
                    <div className="space-y-3">
                      {searchResults.map((res, index) => (
                        <div key={index} className="bg-bg-primary border border-border-premium rounded-xl p-4 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Passage Match #{index + 1}</span>
                            <span className="text-[10px] text-accent-primary font-mono font-bold uppercase tracking-wider">
                              Relevance: {Math.round(res.score * 100)}%
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-text-primary bg-white p-3 rounded-lg border border-border-premium select-all font-mono whitespace-pre-wrap">
                            {res.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {!searchLoading && searchResults.length === 0 && !searchError && (
                  <div className="text-center py-16 text-text-secondary text-xs font-semibold italic">
                    Submit a query above to scan similarity segments.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Persistent Legal Assistant Chatbot */}
        <div className="lg:col-span-4 sticky top-6">
          <ChatBox documentId={id} />
        </div>
      </div>
    </div>
  );
};

export default DocumentDetails;
