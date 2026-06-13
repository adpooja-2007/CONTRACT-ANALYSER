import React from 'react';
import { FileText, Award, Layers, ShieldCheck, Briefcase, Calendar, Scale, DollarSign } from 'lucide-react';

const SummaryCard = ({ summary }) => {
  if (!summary) return null;

  const { shortSummary, detailedSummary, keyHighlights = [], entities } = summary;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Short Summary and Detailed Summary Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Brief Overview Panel */}
        <div className="premium-card p-6 border-l-4 border-l-accent-primary">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-accent-soft text-accent-primary rounded-lg">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Executive Overview</h3>
          </div>
          <p className="text-sm text-text-primary font-medium leading-relaxed font-sans italic pl-1">
            "{shortSummary}"
          </p>
        </div>

        {/* Detailed Summary Panel */}
        <div className="premium-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-accent-soft text-accent-primary rounded-lg">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Scope & Key Provisions</h3>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed text-justify whitespace-pre-line">
            {detailedSummary}
          </p>
        </div>

        {/* Legal NER Entity Metadata Panel */}
        {entities && (
          <div className="premium-card p-6 space-y-5">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-accent-soft text-accent-primary rounded-lg">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Extracted Legal Entities</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Parties */}
              <div className="bg-[#F3F4F6] p-4 border border-border-premium rounded-xl flex items-start space-x-3">
                <Briefcase className="h-5 w-5 text-accent-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Contracting Parties</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Array.isArray(entities.parties) ? (
                      entities.parties.map((party, i) => (
                        <span key={i} className="bg-accent-soft text-accent-primary border border-accent-primary/10 px-2 py-0.5 rounded text-xs font-semibold">
                          {party}
                        </span>
                      ))
                    ) : entities.parties ? (
                      <span className="bg-accent-soft text-accent-primary border border-accent-primary/10 px-2 py-0.5 rounded text-xs font-semibold">
                        {entities.parties}
                      </span>
                    ) : (
                      <span className="text-xs text-text-secondary font-medium italic">Not identified</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Effective Date */}
              <div className="bg-[#F3F4F6] p-4 border border-border-premium rounded-xl flex items-start space-x-3">
                <Calendar className="h-5 w-5 text-accent-secondary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Effective Date</span>
                  <div className="mt-1">
                    {entities.effective_date ? (
                      <span className="bg-[#E2E8F0] text-text-primary border border-[#CBD5E1] px-2 py-0.5 rounded text-xs font-semibold">
                        {entities.effective_date}
                      </span>
                    ) : (
                      <span className="text-xs text-text-secondary font-medium italic">Not identified</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Jurisdiction */}
              <div className="bg-[#F3F4F6] p-4 border border-border-premium rounded-xl flex items-start space-x-3">
                <Scale className="h-5 w-5 text-accent-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Governing Jurisdiction</span>
                  <div className="mt-1">
                    {entities.jurisdiction ? (
                      <span className="bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] px-2 py-0.5 rounded text-xs font-semibold">
                        {entities.jurisdiction}
                      </span>
                    ) : (
                      <span className="text-xs text-text-secondary font-medium italic">Not identified</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Contract Value */}
              <div className="bg-[#F3F4F6] p-4 border border-border-premium rounded-xl flex items-start space-x-3">
                <DollarSign className="h-5 w-5 text-[#B91C1C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block">Contract Value / Payments</span>
                  <div className="mt-1">
                    {entities.value ? (
                      <span className="bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] px-2 py-0.5 rounded text-xs font-semibold">
                        {entities.value}
                      </span>
                    ) : (
                      <span className="text-xs text-text-secondary font-medium italic">Not identified</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Highlights Column */}
      <div className="premium-card p-6 h-fit">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-accent-soft text-accent-primary rounded-lg">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Key Highlights</h3>
        </div>
        
        {keyHighlights.length === 0 ? (
          <p className="text-xs text-text-secondary italic">No key highlights identified.</p>
        ) : (
          <ul className="space-y-3.5">
            {keyHighlights.map((item, index) => (
              <li key={index} className="flex items-start space-x-3 text-sm">
                <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-primary font-extrabold text-xs border border-accent-primary/10">
                  {index + 1}
                </span>
                <span className="text-text-secondary leading-relaxed font-medium">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;
