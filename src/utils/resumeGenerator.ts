import { DEFAULT_PORTFOLIO_CONTENT, type PortfolioContent } from '../data/portfolioData';

/**
 * Generates a clean, standards-compliant single-page PDF resume with Helvetica typography
 * containing only strictly verified career details from the portfolio brief.
 * Zero external dependencies.
 */
function pdfEscape(text: string): string {
  return text
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2019|\u2018/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length <= maxChars) {
      line = (line + ' ' + word).trim();
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function buildResumePdfBlob(content: PortfolioContent = DEFAULT_PORTFOLIO_CONTENT): Blob {
  const { profile, experiences, education, capabilityGroups } = content;
  const commands: string[] = [];
  const left = 48;
  const pageWidth = 595.28; // A4 pt
  const right = pageWidth - 48;
  let y = 790;

  const setFill = (r: number, g: number, b: number) => {
    commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  };
  const setStroke = (r: number, g: number, b: number) => {
    commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  };
  const drawText = (
    text: string,
    x: number,
    yPos: number,
    font: 'F1' | 'F2' | 'F3',
    size: number
  ) => {
    commands.push(`BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${pdfEscape(text)}) Tj ET`);
  };
  const drawRule = (yPos: number, r = 0.77, g = 0.64, b = 0.43, width = 0.7) => {
    setStroke(r, g, b);
    commands.push(`${width} w ${left} ${yPos.toFixed(2)} m ${right} ${yPos.toFixed(2)} l S`);
  };

  // Header band accent
  setFill(0.282, 0.11, 0.169); // #481C2B
  commands.push(`0 735 ${pageWidth} 107 re f`);

  setFill(0.969, 0.945, 0.914); // #F7F1E9
  drawText(profile.name, left, 792, 'F3', 26);
  setFill(0.875, 0.784, 0.616); // Champagne light
  drawText(profile.role.toUpperCase(), left, 772, 'F2', 8.5);
  setFill(0.9, 0.86, 0.82);
  drawText(
    `${profile.location}  |  ${profile.email}  |  ${profile.phone}`,
    left,
    752,
    'F1',
    8.5
  );
  const linkedinShort = profile.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const websiteShort = profile.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  drawText(
    `${linkedinShort}  |  ${websiteShort}`,
    left,
    741,
    'F1',
    8
  );

  y = 710;

  // Profile Summary
  setFill(0.282, 0.11, 0.169);
  drawText('PROFESSIONAL SUMMARY', left, y, 'F2', 8.5);
  y -= 5;
  drawRule(y);
  y -= 14;
  setFill(0.18, 0.14, 0.16);
  const summaryLines = wrapText(
    'Technology management professional with a foundation in Computer Engineering and an MBA in Data Science & Operations (in progress). Experience spans software engineering, enterprise systems, IT operations, product enhancements and technology delivery — connecting business requirements with practical execution.',
    102
  );
  summaryLines.forEach((line) => {
    drawText(line, left, y, 'F1', 8.8);
    y -= 12.2;
  });

  y -= 8;

  // Experience
  setFill(0.282, 0.11, 0.169);
  drawText('PROFESSIONAL EXPERIENCE', left, y, 'F2', 8.5);
  y -= 5;
  drawRule(y);
  y -= 14;

  experiences.forEach((exp) => {
    setFill(0.16, 0.1, 0.13);
    drawText(exp.role, left, y, 'F2', 9.8);
    setFill(0.45, 0.35, 0.3);
    drawText(exp.period, right - exp.period.length * 4.35, y, 'F1', 8.2);
    y -= 11.5;

    setFill(0.48, 0.32, 0.2);
    drawText(exp.company, left, y, 'F1', 8.8);
    y -= 12;

    setFill(0.2, 0.16, 0.18);
    exp.highlights.forEach((h) => {
      const wrapped = wrapText(`- ${h}`, 98);
      wrapped.forEach((wLine, idx) => {
        drawText(idx === 0 ? wLine : `  ${wLine}`, left + 4, y, 'F1', 8.3);
        y -= 10.8;
      });
    });

    if (exp.technologies && exp.technologies.length > 0) {
      setFill(0.42, 0.36, 0.34);
      drawText(`Technologies: ${exp.technologies.join(', ')}`, left + 4, y, 'F1', 7.9);
      y -= 11;
    }

    y -= 7;
  });

  y -= 4;

  // Education
  setFill(0.282, 0.11, 0.169);
  drawText('EDUCATION', left, y, 'F2', 8.5);
  y -= 5;
  drawRule(y);
  y -= 14;

  education.forEach((edu) => {
    setFill(0.16, 0.1, 0.13);
    drawText(`${edu.degree} - ${edu.specialization}`, left, y, 'F2', 9.4);
    setFill(0.45, 0.35, 0.3);
    drawText(edu.period, right - edu.period.length * 4.2, y, 'F1', 8.1);
    y -= 11.5;

    setFill(0.25, 0.2, 0.22);
    const instLine = edu.detail ? `${edu.institution}  |  ${edu.detail}` : edu.institution;
    drawText(instLine, left, y, 'F1', 8.4);
    y -= 15;
  });

  y -= 4;

  // Capabilities
  setFill(0.282, 0.11, 0.169);
  drawText('CORE CAPABILITIES', left, y, 'F2', 8.5);
  y -= 5;
  drawRule(y);
  y -= 13;

  capabilityGroups.forEach((grp) => {
    if (y < 42) return;
    setFill(0.16, 0.1, 0.13);
    drawText(`${grp.title}:`, left, y, 'F2', 8.2);
    setFill(0.22, 0.18, 0.2);
    const joined = grp.items.join(' | ');
    const lines = wrapText(joined, 78);
    lines.forEach((ln, idx) => {
      drawText(ln, left + 132, y, 'F1', 8.0);
      if (idx < lines.length - 1) y -= 10.5;
    });
    y -= 12.2;
  });

  const contentStream = commands.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>\nendobj\n',
    `7 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadResume(content: PortfolioContent = DEFAULT_PORTFOLIO_CONTENT): void {
  const blob = buildResumePdfBlob(content);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeName = content.profile.name.trim().replace(/\s+/g, '_') || 'Vaishnavi_Salunkhe';
  link.download = `${safeName}_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
