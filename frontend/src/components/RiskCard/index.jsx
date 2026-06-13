import React from 'react';
import { ShieldAlert, Info, Lightbulb, AlertOctagon, CheckCircle2 } from 'lucide-react';

const RiskCard = ({ riskReport }) => {
  if (!riskReport) return null;

  const { riskScore, risks = [] } = riskReport;

  // Determine risk category and colors
  let category = 'Low Risk';
  let scoreColor = 'text-[#15803D] border-[#CDEAC0] bg-[#F0FDF4]';
  let progressColor = 'bg-[#16A34A]';
  let riskAlertColor = 'bg-[#CDEAC0]';

  if (riskScore > 60) {
    category = 'High Risk';
    scoreColor = 'text-[#B91C1C] border-[#F8D7DA] bg-[#FEF2F2]';
    progressColor = 'bg-[#DC2626]';
    riskAlertColor = 'bg-[#F8D7DA]';
  } else if (riskScore > 30) {
    category = 'Medium Risk';
    scoreColor = 'text-[#D97706] border-[#FBE7C6] bg-[#FFFBEB]';
    progressColor = 'bg-[#D97706]';
    riskAlertColor = 'bg-[#FBE7C6]';
  }

  const getSeverityBadgeColor = (severity) => {
    const sev = (severity || 'low').toLowerCase();
    if (sev === 'high') {
      return 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]';
    } else if (sev === 'medium') {
      return 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]';
    }
    return 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Metric Gauge Panel on Left */}
      <div className={`premium-card p-6 flex flex-col items-center justify-center text-center h-full`}>
        <div className="p-3 bg-bg-primary border border-border-premium rounded-2xl text-text-secondary mb-4">
          <AlertOctagon className="h-6 w-6 text-accent-primary" />
        </div>
        <h3 className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">Overall Risk Score</h3>
        
        {/* Typographic circular meter */}
        <div className={`mt-6 h-36 w-36 rounded-full border-4 flex flex-col items-center justify-center shadow-sm ${scoreColor}`}>
          <span className="text-4xl font-extrabold font-mono tracking-tight">{riskScore}</span>
          <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 mt-1">out of 100</span>
        </div>

        {/* Rating Category and Progress Meter */}
        <div className="mt-6 space-y-3 w-full">
          <span className="text-sm font-extrabold uppercase tracking-wider block text-text-primary">{category}</span>
          <div className="w-full bg-border-premium rounded-full h-2 overflow-hidden">
            <div className={`h-full ${progressColor} transition-all duration-500`} style={{ width: `${riskScore}%` }}></div>
          </div>
          <div className="flex justify-between text-[9px] text-text-secondary font-bold uppercase pt-1">
            <span>Low (0-30)</span>
            <span>Med (31-60)</span>
            <span>High (61+)</span>
          </div>
        </div>
      </div>

      {/* Audit Findings on the Right */}
      <div className="lg:col-span-2 premium-card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg border border-rose-100">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-extrabold text-text-primary uppercase tracking-wider">Audit Risk & Mitigations</h3>
        </div>

        {risks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-text-secondary">
            <CheckCircle2 className="h-12 w-12 text-[#16A34A] mb-3" />
            <p className="font-bold text-text-primary text-base">Contract is fully compliant!</p>
            <p className="text-xs text-text-secondary mt-1">No potential risk items have been identified by Legiscribe AI.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {risks.map((risk, index) => (
              <div
                key={index}
                className="border border-border-premium bg-bg-primary/40 rounded-xl p-5 hover:bg-bg-primary/80 transition-colors space-y-3"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-text-primary tracking-tight">{risk.clause}</h4>
                  <span className={`text-[9px] uppercase font-bold px-2.5 py-1 rounded-full border ${getSeverityBadgeColor(risk.severity)}`}>
                    {risk.severity} Severity
                  </span>
                </div>

                {/* Explanation */}
                <div className="flex items-start space-x-2.5 text-xs text-text-primary">
                  <Info className="h-4.5 w-4.5 shrink-0 text-text-secondary mt-0.5" />
                  <p className="leading-relaxed"><strong className="text-text-primary">Risk Audit:</strong> {risk.riskExplanation}</p>
                </div>

                {/* Mitigation */}
                {risk.saferAlternative && (
                  <div className="flex items-start space-x-2.5 text-xs text-[#15803D] bg-[#F0FDF4] border border-[#CBD5E1] p-3.5 rounded-lg">
                    <Lightbulb className="h-4.5 w-4.5 shrink-0 text-[#16A34A] mt-0.5" />
                    <p className="leading-relaxed">
                      <strong className="text-[#15803D] font-extrabold block mb-1">Safer Mitigating Phrase Alternative:</strong>
                      {risk.saferAlternative}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskCard;
