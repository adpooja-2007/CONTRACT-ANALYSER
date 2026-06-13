const PDFDocument = require('pdfkit');

/**
 * Ensures there is sufficient vertical space on the current page.
 * If not, triggers a clean page break and resets layout margins.
 */
const ensureSpace = (doc, height) => {
  if (doc.y + height > 720) {
    doc.addPage();
    doc.x = 50; // Restore standard left margin
  }
};

/**
 * Draws a professional Deloitte/EY style section header with a colored vertical stripe
 */
const drawSectionHeader = (doc, title) => {
  ensureSpace(doc, 45);
  doc.moveDown(1);
  const startY = doc.y;
  
  // Left vertical accent stripe
  doc.rect(50, startY, 4, 18).fill('#2F5D62');
  
  // Header text
  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(title.toUpperCase(), 62, startY + 3);
    
  doc.moveDown(0.6);
  // Restore left margin cursor
  doc.x = 50;
};

/**
 * Generates a consulting-grade PDF report from Legiscribe AI Analysis
 */
const generatePDFReport = (document, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Pipe directly to express response stream
  doc.pipe(res);

  const { fileName, Summary: summary, RiskReport: riskReport } = document;
  const score = riskReport.riskScore;

  // 1. Cover/Header Branding Block
  doc
    .rect(50, 45, 495, 4).fill('#2F5D62'); // Thick branding header stripe
    
  doc.moveDown(1.5);
  
  doc
    .fillColor('#111827')
    .fontSize(20)
    .font('Helvetica-Bold')
    .text('CONTRACT AUDIT & RISK ANALYSIS REPORT', { tracking: 0.5 });
  
  doc
    .fontSize(8.5)
    .font('Helvetica')
    .fillColor('#6B7280')
    .text(`Legiscribe AI Legal Document Intelligence Platform  |  Date: ${new Date().toLocaleDateString()}`, { align: 'left' });

  doc.moveDown(1.5);

  // 2. Metadata Table Card
  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('AUDIT PROFILE INFORMATION');
  doc.moveDown(0.4);

  const metaY = doc.y;
  // Box Container
  doc
    .roundedRect(50, metaY, 495, 70, 6)
    .fill('#FAFBFC');
  doc
    .roundedRect(50, metaY, 495, 70, 6)
    .strokeColor('#E7ECF0')
    .stroke();

  // Print Details inside Container
  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text('Contract File Name:', 70, metaY + 15)
    .font('Helvetica')
    .text(fileName, 180, metaY + 15)
    
    .font('Helvetica-Bold')
    .text('Document File Type:', 70, metaY + 30)
    .font('Helvetica')
    .text(document.fileType.toUpperCase(), 180, metaY + 30)
    
    .font('Helvetica-Bold')
    .text('Audit Timestamp:', 70, metaY + 45)
    .font('Helvetica')
    .text(new Date(document.uploadedAt).toLocaleString(), 180, metaY + 45);

  doc.x = 50;
  doc.y = metaY + 85;

  // 3. Visual Risk Index Chart (Vector Progress Bar Gauge)
  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('OVERALL RISK INDEX RATING');
  doc.moveDown(0.4);

  let riskLevel = 'Low Compliance Risk';
  let bannerColor = '#CDEAC0'; // low risk background
  let indicatorColor = '#16A34A'; // green fill
  let textLabelColor = '#155724';

  if (score > 60) {
    riskLevel = 'High Compliance Risk';
    bannerColor = '#F8D7DA';
    indicatorColor = '#DC2626'; // red fill
    textLabelColor = '#721C24';
  } else if (score > 30) {
    riskLevel = 'Medium Compliance Risk';
    bannerColor = '#FBE7C6';
    indicatorColor = '#D97706'; // orange fill
    textLabelColor = '#856404';
  }

  const chartY = doc.y;

  // Draw Horizontal Progress Bar Track
  doc
    .roundedRect(50, chartY, 495, 12, 6)
    .fill('#F3F4F6');
    
  // Draw Filled Score Progress Indicator
  const fillWidth = Math.max(12, (score / 100) * 495);
  doc
    .roundedRect(50, chartY, fillWidth, 12, 6)
    .fill(indicatorColor);

  // Draw Segment Division Ticks
  const tick1 = 50 + (30 / 100) * 495;
  const tick2 = 50 + (60 / 100) * 495;
  
  doc.rect(tick1, chartY, 1, 12).fill('#FAFBFC');
  doc.rect(tick2, chartY, 1, 12).fill('#FAFBFC');

  // Draw Progress Tick Labels
  doc
    .fillColor('#6B7280')
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text('LOW (30)', 50, chartY + 18, { width: 100, align: 'left' })
    .text('MEDIUM (60)', tick1, chartY + 18, { width: 100, align: 'left' })
    .text('HIGH (100)', tick2, chartY + 18, { width: 100, align: 'left' });

  // Risk Score Badge Callout
  doc
    .roundedRect(400, chartY - 26, 145, 20, 4)
    .fill(bannerColor);
  doc
    .fillColor(textLabelColor)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(`SCORE: ${score}/100 - ${riskLevel.toUpperCase()}`, 405, chartY - 20, { width: 135, align: 'center' });

  doc.x = 50;
  doc.y = chartY + 40;

  // 4. Summaries Section
  drawSectionHeader(doc, 'Executive Contract Summary');
  
  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('Overview Statement:');
  doc
    .fillColor('#2F5D62')
    .font('Helvetica-Oblique')
    .fontSize(9)
    .text(`"${summary.shortSummary}"`, { indent: 10, lineGap: 3 });
  
  doc.moveDown(0.8);

  doc
    .fillColor('#111827')
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('Scope Provisions & Obligations:');
  doc
    .fillColor('#6B7280')
    .font('Helvetica')
    .fontSize(8.5)
    .text(summary.detailedSummary, { align: 'justify', lineGap: 3.5 });

  doc.moveDown(1);

  // 5. Key Highlights Section
  if (summary.keyHighlights && summary.keyHighlights.length > 0) {
    drawSectionHeader(doc, 'Key Audit Highlights');
    
    summary.keyHighlights.forEach((point, index) => {
      ensureSpace(doc, 25);
      doc
        .fillColor('#111827')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text(`${index + 1}. `, { continued: true })
        .fillColor('#6B7280')
        .font('Helvetica')
        .text(point, { lineGap: 2.5 });
    });
    doc.moveDown(1);
  }

  // 6. Identified Risks Section
  drawSectionHeader(doc, 'Identified Compliance Risks & Mitigations');

  const riskList = riskReport.risks || [];
  if (riskList.length === 0) {
    doc
      .fillColor('#6B7280')
      .font('Helvetica-Oblique')
      .fontSize(9)
      .text('No potential compliance risks flagged in this contract.');
  } else {
    riskList.forEach((r, idx) => {
      ensureSpace(doc, 90);
      const cardY = doc.y;
      
      let badgeBg = '#F3F4F6';
      let leftBorder = '#6B7280';
      let labelColor = '#111827';
      
      if (r.severity === 'High') {
        badgeBg = '#F8D7DA';
        leftBorder = '#DC2626';
        labelColor = '#721C24';
      } else if (r.severity === 'Medium') {
        badgeBg = '#FBE7C6';
        leftBorder = '#D97706';
        labelColor = '#856404';
      } else if (r.severity === 'Low') {
        badgeBg = '#CDEAC0';
        leftBorder = '#16A34A';
        labelColor = '#155724';
      }

      // Draw background card container
      doc
        .roundedRect(50, cardY, 495, 70, 6)
        .fill('#FAFBFC');
      doc
        .roundedRect(50, cardY, 495, 70, 6)
        .strokeColor('#E7ECF0')
        .stroke();
      
      // Left vertical indicator bar
      doc
        .rect(50, cardY, 4, 70)
        .fill(leftBorder);

      // Card texts
      doc
        .fillColor('#111827')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(`Risk Flag #${idx + 1}: ${r.clause || 'Clause Risk'}`, 65, cardY + 12);

      // Severity Badge
      doc
        .roundedRect(440, cardY + 10, 90, 14, 3)
        .fill(badgeBg);
      doc
        .fillColor(labelColor)
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .text(`${r.severity} Severity`, 440, cardY + 13, { width: 90, align: 'center' });

      doc
        .fillColor('#111827')
        .font('Helvetica-Bold')
        .fontSize(8)
        .text('Audit Finding: ', 65, cardY + 30, { continued: true })
        .fillColor('#6B7280')
        .font('Helvetica')
        .text(r.riskExplanation || '', { lineGap: 1.5, width: 460 });

      if (r.saferAlternative) {
        doc
          .fillColor('#137333')
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('Mitigation Choice: ', 65, cardY + 45, { continued: true })
          .font('Helvetica')
          .text(r.saferAlternative, { lineGap: 1.5, width: 460 });
      }

      doc.y = cardY + 78;
    });
  }
  doc.moveDown(1);

  // 7. Extracted Core Clauses Section
  const clauseList = riskReport.clauses || [];
  if (clauseList.length > 0) {
    drawSectionHeader(doc, 'Extracted Core Clauses Reference');

    clauseList.forEach((c, idx) => {
      ensureSpace(doc, 75);
      
      const clauseBlockY = doc.y;
      
      doc
        .fillColor('#111827')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(`• Reference ${idx + 1}: ${c.clause || 'Clause Segment'}`);
      
      doc.moveDown(0.3);

      doc
        .fillColor('#6B7280')
        .font('Helvetica')
        .fontSize(8)
        .text(c.content || 'No text extracted.', { align: 'justify', lineGap: 2.5, width: 475 });
      
      doc.moveDown(0.8);
    });
  }

  // 8. Footer Section
  ensureSpace(doc, 45);
  doc.moveDown(1.5);
  
  doc
    .fontSize(7)
    .font('Helvetica-Oblique')
    .fillColor('#9CA3AF')
    .text('Disclaimer: This report is compiled by automated legal intelligence tools and does not constitute official legal advice. Verify critical liability clauses with a legal representative.', { align: 'center', width: 495 });

  // Complete PDF generation
  doc.end();
};

module.exports = {
  generatePDFReport
};
