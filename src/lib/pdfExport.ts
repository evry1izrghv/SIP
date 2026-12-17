import {jsPDF} from 'jspdf';
import {
  BEGINNER_GUIDE_CATEGORIES,
  BEGINNER_GUIDE_META,
  BEGINNER_GUIDE_TOPICS,
} from './beginnerGuide';
import {PROJECT_REPORT_META, PROJECT_REPORT_SECTIONS} from './projectReport';

const PAGE_W = 210; // A4 width in mm
const PAGE_H = 297; // A4 height in mm
const MARGIN_X = 16;
const MARGIN_TOP = 18;
const MARGIN_BOTTOM = 18;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM_Y = PAGE_H - MARGIN_BOTTOM;

/**
 * Normalises Unicode punctuation/symbols so built-in jsPDF Helvetica fonts render every glyph cleanly.
 */
export function toPdfSafeText(input: string): string {
  return input
    .replace(/₹/g, 'Rs. ')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/—/g, '--')
    .replace(/–/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/×/g, 'x')
    .replace(/·/g, '|')
    .replace(/…/g, '...')
    .replace(/•/g, '*')
    .replace(/।/g, '.')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, '');
}

interface Cursor {
  y: number;
}

function ensureSpace(doc: jsPDF, cursor: Cursor, neededMm: number): void {
  if (cursor.y + neededMm > BOTTOM_Y) {
    doc.addPage();
    cursor.y = MARGIN_TOP;
  }
}

function writeWrappedParagraph(
  doc: jsPDF,
  cursor: Cursor,
  text: string,
  options: {
    x?: number;
    width?: number;
    fontSize?: number;
    lineHeight?: number;
    style?: 'normal' | 'bold' | 'italic';
    color?: [number, number, number];
    gapAfter?: number;
  } = {},
): void {
  const x = options.x ?? MARGIN_X;
  const width = options.width ?? CONTENT_W;
  const fontSize = options.fontSize ?? 10;
  const lineHeight = options.lineHeight ?? 4.8;
  const style = options.style ?? 'normal';
  const color = options.color ?? [30, 41, 59];
  const gapAfter = options.gapAfter ?? 2.5;

  doc.setFont('helvetica', style);
  doc.setFontSize(fontSize);
  doc.setTextColor(color[0], color[1], color[2]);

  const safe = toPdfSafeText(text);
  const lines = doc.splitTextToSize(safe, width) as string[];

  for (const line of lines) {
    ensureSpace(doc, cursor, lineHeight + 1);
    doc.text(line, x, cursor.y);
    cursor.y += lineHeight;
  }
  cursor.y += gapAfter;
}

function writeLabeledBlock(
  doc: jsPDF,
  cursor: Cursor,
  label: string,
  body: string,
  options: {
    x?: number;
    width?: number;
    labelColor?: [number, number, number];
    gapAfter?: number;
  } = {},
): void {
  const x = options.x ?? MARGIN_X;
  const width = options.width ?? CONTENT_W;
  const labelColor = options.labelColor ?? [29, 78, 216];
  const safeBody = toPdfSafeText(body);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const labelText = `${toPdfSafeText(label)}: `;
  const labelW = doc.getTextWidth(labelText);

  doc.setFont('helvetica', 'normal');
  const firstLineAvail = Math.max(30, width - labelW);
  const firstSplit = doc.splitTextToSize(safeBody, firstLineAvail) as string[];
  const firstLine = firstSplit[0] ?? '';
  const remainingText = safeBody.slice(firstLine.length).trimStart();
  const restLines = remainingText ? (doc.splitTextToSize(remainingText, width) as string[]) : [];

  ensureSpace(doc, cursor, 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(labelColor[0], labelColor[1], labelColor[2]);
  doc.text(labelText, x, cursor.y);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(firstLine, x + labelW, cursor.y);
  cursor.y += 4.6;

  for (const line of restLines) {
    ensureSpace(doc, cursor, 5.2);
    doc.text(line, x, cursor.y);
    cursor.y += 4.6;
  }
  cursor.y += options.gapAfter ?? 2.2;
}

function stampFooters(doc: jsPDF, footerTitle: string): void {
  const totalPages = doc.getNumberOfPages();
  const safeTitle = toPdfSafeText(footerTitle);
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_X, PAGE_H - 13, PAGE_W - MARGIN_X, PAGE_H - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(safeTitle, MARGIN_X, PAGE_H - 8.5);
    const pageLabel = `Page ${p} of ${totalPages}`;
    const labelW = doc.getTextWidth(pageLabel);
    doc.text(pageLabel, PAGE_W - MARGIN_X - labelW, PAGE_H - 8.5);
  }
}

export function buildBeginnerGuidePdfDoc(): jsPDF {
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const cursor: Cursor = {y: MARGIN_TOP};

  // Top banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(29, 78, 216);
  doc.text(
    toPdfSafeText(`${BEGINNER_GUIDE_META.institution} | ${BEGINNER_GUIDE_META.department}`),
    MARGIN_X,
    cursor.y,
  );
  cursor.y += 6.5;

  writeWrappedParagraph(doc, cursor, BEGINNER_GUIDE_META.title, {
    fontSize: 18,
    lineHeight: 7.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  writeWrappedParagraph(doc, cursor, BEGINNER_GUIDE_META.subtitle, {
    fontSize: 10.5,
    lineHeight: 4.8,
    color: [71, 85, 105],
    gapAfter: 3,
  });

  // Beginner Welcome Box
  const introBoxText = toPdfSafeText(
    `${BEGINNER_GUIDE_META.audienceNote} Author: ${BEGINNER_GUIDE_META.author}. Use this reference whenever you see an unfamiliar word or slider in Settings or Report & Lab.`,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  const introLines = doc.splitTextToSize(introBoxText, CONTENT_W - 8) as string[];
  const introBoxH = introLines.length * 4.4 + 6;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, introBoxH, 2, 2, 'FD');
  doc.setTextColor(30, 58, 138);
  let boxY = cursor.y + 5.2;
  for (const line of introLines) {
    doc.text(line, MARGIN_X + 4, boxY);
    boxY += 4.4;
  }
  cursor.y += introBoxH + 6;

  // Quick Index Overview
  writeWrappedParagraph(doc, cursor, 'Contents at a Glance (24 Terms & Parameters)', {
    fontSize: 11.5,
    lineHeight: 5.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  for (const cat of BEGINNER_GUIDE_CATEGORIES) {
    const items = BEGINNER_GUIDE_TOPICS.filter((t) => t.category === cat);
    const summaryLine = `${cat}: ${items.map((t) => `${t.number}. ${t.term.split('(')[0].trim()}`).join(' | ')}`;
    writeWrappedParagraph(doc, cursor, summaryLine, {
      fontSize: 8.5,
      lineHeight: 4.1,
      color: [51, 65, 85],
      gapAfter: 1.5,
    });
  }

  cursor.y += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
  cursor.y += 6;

  let activeCategory = '';

  for (const topic of BEGINNER_GUIDE_TOPICS) {
    if (topic.category !== activeCategory) {
      activeCategory = topic.category;
      ensureSpace(doc, cursor, 18);
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, 8.5, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(255, 255, 255);
      doc.text(toPdfSafeText(`SECTION: ${activeCategory.toUpperCase()}`), MARGIN_X + 3.5, cursor.y + 5.7);
      cursor.y += 12.5;
    }

    ensureSpace(doc, cursor, 32);

    // Topic heading + tag
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(29, 78, 216);
    doc.text(toPdfSafeText(`${topic.category.toUpperCase()} | ${topic.shortTag.toUpperCase()}`), MARGIN_X, cursor.y);
    cursor.y += 4.3;

    writeWrappedParagraph(doc, cursor, `${topic.number}. ${topic.term}`, {
      fontSize: 12,
      lineHeight: 5.4,
      style: 'bold',
      color: [15, 23, 42],
      gapAfter: 2,
    });

    writeLabeledBlock(doc, cursor, 'Plain Definition', topic.plainDefinition, {
      labelColor: [15, 23, 42],
    });
    writeLabeledBlock(doc, cursor, 'Simple Analogy', topic.analogy, {
      labelColor: [3, 105, 161],
    });
    writeLabeledBlock(doc, cursor, 'How SurakshaVoice Uses It', topic.howAppUsesIt, {
      labelColor: [29, 78, 216],
    });

    if (topic.parameters && topic.parameters.length > 0) {
      const paramLines: string[] = [];
      for (const p of topic.parameters) {
        const line = `* ${p.name} [${p.rangeAndDefault}]: ${p.whatItDoes}`;
        const split = doc.splitTextToSize(toPdfSafeText(line), CONTENT_W - 8) as string[];
        paramLines.push(...split);
      }
      const boxHeight = paramLines.length * 4.3 + 9;
      ensureSpace(doc, cursor, boxHeight + 2);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, boxHeight, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(15, 23, 42);
      doc.text('Parameters & Settings Inside This Feature:', MARGIN_X + 3.5, cursor.y + 4.8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(51, 65, 85);
      let py = cursor.y + 9.2;
      for (const pl of paramLines) {
        doc.text(pl, MARGIN_X + 4, py);
        py += 4.3;
      }
      cursor.y += boxHeight + 2.8;
    }

    // Concrete Example Box
    const exLines = doc.splitTextToSize(
      toPdfSafeText(`Example: ${topic.example}`),
      CONTENT_W - 9,
    ) as string[];
    const exHeight = exLines.length * 4.4 + 5;
    ensureSpace(doc, cursor, exHeight + 4);
    doc.setFillColor(239, 246, 255);
    doc.rect(MARGIN_X, cursor.y, CONTENT_W, exHeight, 'F');
    doc.setFillColor(29, 78, 216);
    doc.rect(MARGIN_X, cursor.y, 1.4, exHeight, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(15, 23, 42);
    let ey = cursor.y + 4.6;
    for (const el of exLines) {
      doc.text(el, MARGIN_X + 4.2, ey);
      ey += 4.4;
    }
    cursor.y += exHeight + 4.5;

    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
    cursor.y += 5;
  }

  stampFooters(doc, "SurakshaVoice -- Beginner's Complete Technical & Parameter Guide");
  return doc;
}

export function downloadBeginnerGuidePdf(): void {
  const doc = buildBeginnerGuidePdfDoc();
  doc.save('SurakshaVoice_Beginner_Explained_Guide.pdf');
}

function drawTable(
  doc: jsPDF,
  cursor: Cursor,
  headers: string[],
  rows: string[][],
): void {
  const colCount = Math.max(1, headers.length);
  const colW = CONTENT_W / colCount;

  const renderRow = (cells: string[], isHeader: boolean) => {
    doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
    doc.setFontSize(8.3);
    const wrappedCells = cells.map(
      (cell) => doc.splitTextToSize(toPdfSafeText(cell), colW - 4) as string[],
    );
    const maxLines = Math.max(1, ...wrappedCells.map((l) => l.length));
    const rowH = maxLines * 4.0 + 4.2;

    ensureSpace(doc, cursor, rowH + 2);

    if (isHeader) {
      doc.setFillColor(241, 245, 249);
      doc.rect(MARGIN_X, cursor.y, CONTENT_W, rowH, 'F');
    }

    doc.setDrawColor(203, 213, 225);
    for (let c = 0; c < colCount; c++) {
      const cx = MARGIN_X + c * colW;
      doc.rect(cx, cursor.y, colW, rowH, 'S');
      doc.setTextColor(isHeader ? 15 : 51, isHeader ? 23 : 65, isHeader ? 42 : 85);
      let ty = cursor.y + 4.3;
      for (const line of wrappedCells[c] || []) {
        doc.text(line, cx + 2, ty);
        ty += 4.0;
      }
    }
    cursor.y += rowH;
  };

  renderRow(headers, true);
  for (const row of rows) {
    renderRow(row, false);
  }
  cursor.y += 4;
}

export function buildFinalReportPdfDoc(): jsPDF {
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const cursor: Cursor = {y: MARGIN_TOP};

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(29, 78, 216);
  doc.text(
    toPdfSafeText(`${PROJECT_REPORT_META.institution} | ${PROJECT_REPORT_META.department}`),
    MARGIN_X,
    cursor.y,
  );
  cursor.y += 6.5;

  writeWrappedParagraph(doc, cursor, PROJECT_REPORT_META.title, {
    fontSize: 18,
    lineHeight: 7.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  writeWrappedParagraph(doc, cursor, PROJECT_REPORT_META.subtitle, {
    fontSize: 10.5,
    lineHeight: 4.8,
    color: [71, 85, 105],
    gapAfter: 3,
  });

  const metaLines = [
    `Programme: ${PROJECT_REPORT_META.programme}`,
    `Submitted By: ${PROJECT_REPORT_META.submittedBy} | Date: ${PROJECT_REPORT_META.dateLabel}`,
    `Faculty Mentor: ${PROJECT_REPORT_META.facultyMentor} | Student Mentors: ${PROJECT_REPORT_META.studentMentors}`,
  ];
  for (const m of metaLines) {
    writeWrappedParagraph(doc, cursor, m, {
      fontSize: 8.8,
      lineHeight: 4.2,
      color: [51, 65, 85],
      gapAfter: 1,
    });
  }

  cursor.y += 2;
  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
  doc.setLineWidth(0.2);
  cursor.y += 6;

  for (const sec of PROJECT_REPORT_SECTIONS) {
    ensureSpace(doc, cursor, 16);
    writeWrappedParagraph(doc, cursor, `${sec.number}. ${sec.title}`, {
      fontSize: 13,
      lineHeight: 5.8,
      style: 'bold',
      color: [15, 23, 42],
      gapAfter: 1.5,
    });

    for (const p of sec.paragraphs) {
      writeWrappedParagraph(doc, cursor, p, {
        fontSize: 9.6,
        lineHeight: 4.6,
        color: [30, 41, 59],
        gapAfter: 2.2,
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      for (const b of sec.bullets) {
        writeWrappedParagraph(doc, cursor, `* ${b}`, {
          x: MARGIN_X + 3,
          width: CONTENT_W - 3,
          fontSize: 9.3,
          lineHeight: 4.5,
          color: [30, 41, 59],
          gapAfter: 1.8,
        });
      }
      cursor.y += 1.5;
    }

    if (sec.table) {
      drawTable(doc, cursor, sec.table.headers, sec.table.rows);
    }

    cursor.y += 2;
  }

  stampFooters(doc, 'SurakshaVoice -- Final Project Report (MITS Gwalior | SIP 2026)');
  return doc;
}

export function downloadFinalReportPdf(): void {
  const doc = buildFinalReportPdfDoc();
  doc.save('SurakshaVoice_Final_Project_Report.pdf');
}
