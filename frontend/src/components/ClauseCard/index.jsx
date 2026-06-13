import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Check, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ClauseCard = ({ clauses = [], onLocateClause }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [filterType, setFilterType] = useState('All');

  if (!clauses || clauses.length === 0) {
    return (
      <div className="premium-card p-10 text-center text-text-secondary italic text-sm">
        No specific legal clauses extracted from this contract.
      </div>
    );
  }

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const clauseTypes = ['All', ...new Set(clauses.map(c => c.clause))];

  const filteredClauses = filterType === 'All'
    ? clauses
    : clauses.filter(c => c.clause === filterType);

  return (
    <div className="space-y-6">
      {/* Filtering Header */}
      <div className="premium-card px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5 text-accent-primary">
          <Filter className="h-4.5 w-4.5" />
          <span className="text-xs font-extrabold text-text-primary uppercase tracking-wider">Filter Clauses</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {clauseTypes.map((type) => (
            <button
              key={type}
              onClick={() => {
                setFilterType(type);
                setActiveIndex(null);
              }}
              className={`
                px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-wide border transition-all active:scale-95
                ${filterType === type
                  ? 'bg-accent-primary border-accent-primary text-white shadow-sm'
                  : 'bg-bg-primary border-border-premium text-text-secondary hover:border-[#CBD5E1] hover:text-text-primary'
                }
              `}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredClauses.map((c, index) => {
          const isOpen = activeIndex === index;
          return (
            <div
              key={index}
              className={`
                border rounded-2xl overflow-hidden transition-all duration-200 bg-white
                ${isOpen ? 'border-accent-primary ring-1 ring-accent-primary/20' : 'border-border-premium hover:border-[#CBD5E1]'}
              `}
            >
              {/* Accordion Toggle Header */}
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none hover:bg-bg-primary/50 transition-colors"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="p-2 bg-accent-soft text-accent-primary rounded-lg border border-accent-primary/10">
                    <BookOpen className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-text-primary tracking-tight">{c.clause}</h4>
                    <p className="text-[9px] text-text-secondary font-bold uppercase tracking-wider mt-0.5">Contract Segment Block</p>
                  </div>
                </div>
                <div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-accent-primary" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-text-secondary" />
                  )}
                </div>
              </button>

              {/* Accordion Expand Body */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                  >
                    <div className="px-6 pb-6 pt-2 border-t border-border-premium bg-bg-primary/20">
                      <div className="bg-white border border-border-premium rounded-xl p-4 font-mono text-xs leading-relaxed text-text-primary select-all whitespace-pre-wrap shadow-inner">
                        {c.content || 'No text extracted for this clause.'}
                      </div>
                      <div className="flex items-center justify-between mt-3.5 pl-1">
                        <div className="flex items-center space-x-1.5 text-[9px] text-accent-primary font-bold uppercase tracking-wider">
                          <Check className="h-3.5 w-3.5" />
                          <span>Clause Segment Verified by Legiscribe Audit Engine</span>
                        </div>
                        {onLocateClause && c.content && (
                          <button
                            onClick={() => onLocateClause(c.content)}
                            className="text-[10px] font-bold text-accent-primary hover:underline bg-accent-soft border border-accent-primary/10 px-2 py-1 rounded transition-colors active:scale-95 cursor-pointer"
                          >
                            Locate in Document
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClauseCard;
