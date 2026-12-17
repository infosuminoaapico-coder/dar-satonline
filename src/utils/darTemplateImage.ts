import { DARForm, DARObjective, DocumentRow, DocumentType } from '../types/dar';

export interface DarTemplateImageInput {
  darNo?: string;
  createdDate?: string;
  department?: string;
  section?: string;
  status?: string;
  objective?: DARObjective;
  objectiveOtherDetails?: string;
  documentTypes?: DocumentType[];
  documentTypeOtherDetails?: string;
  documents?: DocumentRow[];
  hasHardCopy?: boolean;
  hardCopyQty?: number;
  hasSoftFile?: boolean;
  softFileLocation?: string;
  requestedByName?: string;
  requestedByDate?: string;
  requesterSignUrl?: string;
  checkedByName?: string;
  checkedByDate?: string;
  checkingSignUrl?: string;
  dccRemark?: string;
  dccEffectiveDate?: string;
  qmrStatus?: string;
  qmrDate?: string;
  qmrSignUrl?: string;
  docNo?: string;
  docName?: string;
  details?: string;
}

export function buildDarTemplateInputFromForm(dar: DARForm): DarTemplateImageInput {
  return {
    darNo: dar.darNo,
    createdDate: dar.createdDate,
    department: dar.department,
    section: dar.section,
    status: dar.status,
    objective: dar.objective,
    objectiveOtherDetails: dar.objectiveOtherDetails,
    documentTypes: dar.documentTypes,
    documentTypeOtherDetails: dar.documentTypeOtherDetails,
    documents: dar.documents,
    hasHardCopy: dar.hasHardCopy,
    hardCopyQty: dar.hardCopyQty,
    hasSoftFile: dar.hasSoftFile,
    softFileLocation: dar.softFileLocation,
    requestedByName: dar.requestedBy?.nameEng || dar.requestedBy?.name,
    requestedByDate: dar.requestedBy?.date,
    requesterSignUrl: dar.requestedBy?.signUrl,
    checkedByName: dar.checkedBy?.name,
    checkedByDate: dar.checkedBy?.date,
    checkingSignUrl: dar.checkedBy?.signUrl,
    dccRemark: dar.dccChecklist?.dccRemark,
    dccEffectiveDate: dar.dccChecklist?.effectiveDate,
    qmrStatus: dar.qmrApproval?.status,
    qmrDate: dar.qmrApproval?.date,
    qmrSignUrl: dar.qmrApproval?.signUrl,
    docNo: dar.documents?.[0]?.documentNo,
    docName: dar.documents?.[0]?.documentName,
    details: dar.documents?.[0]?.details
  };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = (text || '-').replace(/\s+/g, ' ').trim();
  if (!clean) return ['-'];
  const lines: string[] = [];
  let current = '';

  for (const ch of clean) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) {
        break;
      }
    } else {
      current = test;
    }
  }

  if (lines.length < maxLines && current) {
    lines.push(current);
  } else if (lines.length === maxLines && current) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 2 ? last.slice(0, -2) + '..' : last;
  }

  return lines.length > 0 ? lines : ['-'];
}

function loadSafeDataImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src || !src.startsWith('data:image/')) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCheckbox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  checked: boolean,
  label: string
) {
  ctx.save();
  ctx.strokeStyle = checked ? '#0369a1' : '#475569';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = checked ? '#e0f2fe' : '#ffffff';
  ctx.fillRect(x, y, 13, 13);
  ctx.strokeRect(x, y, 13, 13);

  if (checked) {
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + 2.5, y + 6.5);
    ctx.lineTo(x + 5.5, y + 10);
    ctx.lineTo(x + 10.5, y + 3);
    ctx.stroke();
  }

  ctx.fillStyle = checked ? '#0f172a' : '#334155';
  ctx.font = checked
    ? 'bold 11.5px "Tahoma", "Noto Sans Thai", "Segoe UI", sans-serif'
    : '11.5px "Tahoma", "Noto Sans Thai", "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 19, y + 6.8);
  ctx.restore();
}

export async function generateDarTemplateImage(
  input: DarTemplateImageInput
): Promise<string> {
  const width = 900;
  const height = 1180;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const fontStack = '"Tahoma", "Noto Sans Thai", "Segoe UI", Arial, sans-serif';

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Subtle light-blue outer header accent strip
  ctx.fillStyle = '#f0f9ff';
  ctx.fillRect(24, 24, width - 48, height - 48);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(28, 28, width - 56, height - 56);

  // Outer double border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  // Watermark
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-0.35);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.045)';
  ctx.font = `900 72px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText('SUMINO AAPICO QMS', 0, -30);
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText('DOCUMENT ACTION REQUEST', 0, 30);
  ctx.restore();

  // Header Grid (y: 42 -> 144)
  const margin = 42;
  const innerW = width - margin * 2;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(margin, 42, innerW, 96);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(margin, 42, innerW, 96);

  // Vertical header dividers
  ctx.beginPath();
  ctx.moveTo(margin + 200, 42);
  ctx.lineTo(margin + 200, 138);
  ctx.moveTo(margin + 580, 42);
  ctx.lineTo(margin + 580, 138);
  ctx.stroke();

  // Left: Company Brand
  ctx.fillStyle = '#0369a1';
  ctx.font = `900 20px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText('SUMINO AAPICO', margin + 100, 78);
  ctx.fillStyle = '#475569';
  ctx.font = `bold 10.5px ${fontStack}`;
  ctx.fillText('(Thailand) CO., LTD.', margin + 100, 98);
  ctx.fillStyle = '#0284c7';
  ctx.font = `bold 10px ${fontStack}`;
  ctx.fillText('QA / QMS Document Control', margin + 100, 118);

  // Center: Document Title
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 18px ${fontStack}`;
  ctx.fillText('ใบคำร้องขอดำเนินการด้านเอกสาร', margin + 390, 72);
  ctx.font = `bold 14px ${fontStack}`;
  ctx.fillStyle = '#0369a1';
  ctx.fillText('DOCUMENT ACTION REQUEST (DAR)', margin + 390, 96);
  ctx.fillStyle = '#64748b';
  ctx.font = `10.5px ${fontStack}`;
  ctx.fillText('ISO 9001 / IATF 16949 Quality Management System', margin + 390, 118);

  // Right: ORIGINAL badge + DAR No + Date
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(margin + 592, 50, 212, 22);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1;
  ctx.strokeRect(margin + 592, 50, 212, 22);
  ctx.fillStyle = '#0369a1';
  ctx.font = `bold 11px ${fontStack}`;
  ctx.fillText('ORIGINAL / CONTROLLED FORM', margin + 698, 65);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold 12px ${fontStack}`;
  ctx.fillText(`DAR No.: ${input.darNo || 'DAR-PENDING'}`, margin + 592, 92);
  ctx.font = `11.5px ${fontStack}`;
  ctx.fillText(`Date: ${input.createdDate || new Date().toISOString().substring(0, 10)}`, margin + 592, 111);
  ctx.fillStyle = '#0369a1';
  ctx.font = `bold 11px ${fontStack}`;
  ctx.fillText(`Status: ${(input.status || 'pending_approval').toUpperCase()}`, margin + 592, 129);

  // Metadata Strip: Department / Section / Requester (y: 150 -> 190)
  ctx.fillStyle = '#f0f9ff';
  ctx.fillRect(margin, 150, innerW, 40);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(margin, 150, innerW, 40);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold 12px ${fontStack}`;
  ctx.fillText(`Department / ฝ่าย: ${input.department || '-'}`, margin + 12, 174);
  ctx.fillText(`Section / แผนก: ${input.section || '-'}`, margin + 300, 174);
  ctx.fillText(`Requester / ผู้ขอ: ${input.requestedByName || '-'}`, margin + 550, 174);

  // Objective Block (y: 202 -> 282)
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(margin, 202, innerW, 80);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(margin, 202, innerW, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 11.5px ${fontStack}`;
  ctx.fillText('1. วัตถุประสงค์ของการขอดำเนินการ (Objective of Request)', margin + 10, 218);

  const obj = input.objective || 'new_register';
  const objOptions: { key: DARObjective; label: string }[] = [
    { key: 'new_register', label: 'จัดทำใหม่ (New Register)' },
    { key: 'revised', label: 'แก้ไขปรับปรุง (Revised)' },
    { key: 'cancelled', label: 'ยกเลิกใช้งาน (Cancelled)' },
    { key: 'copy', label: 'ขอสำเนาเพิ่ม (Copy)' },
    { key: 'uncontrolled', label: 'สำเนาไม่ควบคุม (Uncontrolled)' },
    { key: 'shredding', label: 'ขอทำลาย (Shredding)' },
    { key: 'other', label: `อื่นๆ (Other)${input.objectiveOtherDetails ? `: ${input.objectiveOtherDetails}` : ''}` }
  ];

  objOptions.forEach((opt, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    drawCheckbox(ctx, margin + 14 + col * 200, 236 + row * 22, obj === opt.key, opt.label);
  });

  // Document Type Block (y: 294 -> 374)
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(margin, 294, innerW, 80);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(margin, 294, innerW, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 11.5px ${fontStack}`;
  ctx.fillText('2. ประเภทเอกสาร (Document Type)', margin + 10, 310);

  const docTypes = input.documentTypes || ['work_instruction'];
  const typeOptions: { key: DocumentType; label: string }[] = [
    { key: 'manual', label: 'Manual (QM)' },
    { key: 'procedure', label: 'Procedure (QP)' },
    { key: 'work_instruction', label: 'Work Instruction (WI)' },
    { key: 'support_document', label: 'Support Doc (SD)' },
    { key: 'format', label: 'Form / Record (FM)' },
    { key: 'external_document', label: 'External Doc' },
    { key: 'pfmea', label: 'PFMEA' },
    { key: 'control_plan', label: 'Control Plan' }
  ];

  typeOptions.forEach((opt, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    drawCheckbox(ctx, margin + 14 + col * 200, 328 + row * 22, docTypes.includes(opt.key), opt.label);
  });

  // Section 3: Documents Table (y: 386 -> 740)
  const tableTop = 386;
  const tableH = 340;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(margin, tableTop, innerW, tableH);

  // Table header row
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(margin, tableTop, innerW, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 11.5px ${fontStack}`;

  const cols = [
    { label: 'No.', x: margin, w: 42 },
    { label: 'Document No. / รหัสเอกสาร', x: margin + 42, w: 170 },
    { label: 'Document Name / ชื่อเอกสาร', x: margin + 212, w: 230 },
    { label: 'Rev.', x: margin + 442, w: 54 },
    { label: 'Details of Change / รายละเอียดการขอขึ้นเอกสาร', x: margin + 496, w: innerW - 496 }
  ];

  cols.forEach((c, i) => {
    ctx.fillText(c.label, c.x + 8, tableTop + 19);
    if (i > 0) {
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(c.x, tableTop);
      ctx.lineTo(c.x, tableTop + tableH);
      ctx.stroke();
    }
  });

  const rows: DocumentRow[] =
    input.documents && input.documents.length > 0
      ? input.documents.slice(0, 5)
      : [
          {
            id: 'row_fallback',
            no: 1,
            documentNo: input.docNo || '-',
            documentName: input.docName || '-',
            revision: '00',
            details: input.details || '-',
            remark: ''
          }
        ];

  let curY = tableTop + 30;
  const rowH = 62;
  for (let i = 0; i < 5; i++) {
    const r = rows[i];
    if (i % 2 === 1) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(margin + 1, curY, innerW - 2, rowH);
    }
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(margin, curY + rowH);
    ctx.lineTo(margin + innerW, curY + rowH);
    ctx.stroke();

    if (r) {
      ctx.fillStyle = '#0f172a';
      ctx.font = `bold 11px ${fontStack}`;
      ctx.fillText(String(r.no || i + 1), cols[0].x + 14, curY + 22);

      const noLines = wrapTextLines(ctx, r.documentNo || '-', cols[1].w - 16, 2);
      noLines.forEach((ln, li) => ctx.fillText(ln, cols[1].x + 8, curY + 20 + li * 16));

      ctx.font = `11px ${fontStack}`;
      const nameLines = wrapTextLines(ctx, r.documentName || '-', cols[2].w - 16, 3);
      nameLines.forEach((ln, li) => ctx.fillText(ln, cols[2].x + 8, curY + 18 + li * 15));

      ctx.font = `bold 11px ${fontStack}`;
      ctx.fillText(r.revision || '00', cols[3].x + 14, curY + 22);

      ctx.font = `11px ${fontStack}`;
      const detailText = [r.details, r.remark ? `(Remark: ${r.remark})` : ''].filter(Boolean).join(' ');
      const detLines = wrapTextLines(ctx, detailText || '-', cols[4].w - 16, 3);
      detLines.forEach((ln, li) => ctx.fillText(ln, cols[4].x + 8, curY + 18 + li * 15));
    }
    curY += rowH;
  }

  // Section 4: Attachment & Soft File Path (y: 740 -> 810)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(margin, 740, innerW, 64);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(margin, 740, innerW, 64);

  drawCheckbox(
    ctx,
    margin + 12,
    752,
    Boolean(input.hasHardCopy),
    `Hard Copy (${input.hardCopyQty || 0} sets)`
  );
  drawCheckbox(
    ctx,
    margin + 220,
    752,
    input.hasSoftFile !== false,
    'Soft File Attached / Server Path:'
  );
  ctx.fillStyle = '#334155';
  ctx.font = `10.5px ${fontStack}`;
  const pathLines = wrapTextLines(
    ctx,
    input.softFileLocation || '\\\\SAT-100\\Sumino-aapico\\QMS\\01. DCC\\00. Doc Requested\\',
    innerW - 24,
    1
  );
  ctx.fillText(pathLines[0], margin + 12, 786);

  // Section 5: Approval & Signature Matrix (y: 818 -> 1040)
  const sigTop = 818;
  const sigH = 220;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(margin, sigTop, innerW, sigH);

  const [reqImg, chkImg, qmrImg] = await Promise.all([
    loadSafeDataImage(input.requesterSignUrl),
    loadSafeDataImage(input.checkingSignUrl),
    loadSafeDataImage(input.qmrSignUrl)
  ]);

  const sigCols = [
    {
      title: '1. Requested By',
      subtitle: 'ผู้จัดทำ / ผู้ร้องขอ',
      name: input.requestedByName || '-',
      date: input.requestedByDate || input.createdDate || '-',
      extra: input.department || '',
      img: reqImg
    },
    {
      title: '2. Checked By',
      subtitle: 'หัวหน้าแผนก / ผู้ตรวจ',
      name: input.checkedByName || 'Pending Review',
      date: input.checkedByDate || '-',
      extra: '',
      img: chkImg
    },
    {
      title: '3. DCC Verification',
      subtitle: 'ศูนย์ควบคุมเอกสาร (DCC)',
      name: input.dccEffectiveDate ? `Effective: ${input.dccEffectiveDate}` : 'Checklist Queue',
      date: input.dccRemark ? input.dccRemark.slice(0, 24) : '-',
      extra: '',
      img: null
    },
    {
      title: '4. Approval by QMR',
      subtitle: 'ตัวแทนฝ่ายบริหาร (QMR)',
      name: input.qmrStatus || 'Pending Approval',
      date: input.qmrDate || '-',
      extra: '',
      img: qmrImg
    }
  ];

  const colW = innerW / 4;
  sigCols.forEach((sc, idx) => {
    const sx = margin + idx * colW;
    if (idx > 0) {
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(sx, sigTop);
      ctx.lineTo(sx, sigTop + sigH);
      ctx.stroke();
    }

    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(sx + 1, sigTop + 1, colW - 2, 40);
    ctx.fillStyle = '#0369a1';
    ctx.font = `bold 11.5px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillText(sc.title, sx + colW / 2, sigTop + 17);
    ctx.fillStyle = '#334155';
    ctx.font = `10px ${fontStack}`;
    ctx.fillText(sc.subtitle, sx + colW / 2, sigTop + 32);

    // Signature box
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(sx + 16, sigTop + 56, colW - 32, 74);
    ctx.setLineDash([]);

    if (sc.img) {
      const ratio = Math.min((colW - 44) / sc.img.width, 62 / sc.img.height);
      const dw = sc.img.width * ratio;
      const dh = sc.img.height * ratio;
      ctx.drawImage(sc.img, sx + (colW - dw) / 2, sigTop + 56 + (74 - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = `italic 10.5px ${fontStack}`;
      ctx.fillText(sc.name === 'Pending Review' || sc.name === 'Pending Approval' ? 'Awaiting Sign' : 'Digital Verified', sx + colW / 2, sigTop + 96);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = `bold 10.5px ${fontStack}`;
    const nameLn = wrapTextLines(ctx, sc.name, colW - 24, 2);
    nameLn.forEach((ln, li) => ctx.fillText(ln, sx + 12, sigTop + 152 + li * 15));

    ctx.fillStyle = '#475569';
    ctx.font = `10px ${fontStack}`;
    ctx.fillText(`Date: ${sc.date}`, sx + 12, sigTop + 195);
  });

  // Footer Bar (y: 1054 -> 1136)
  ctx.fillStyle = '#f0f9ff';
  ctx.fillRect(margin, 1054, innerW, 78);
  ctx.strokeStyle = '#bae6fd';
  ctx.strokeRect(margin, 1054, innerW, 78);

  ctx.fillStyle = '#0369a1';
  ctx.font = `bold 11.5px ${fontStack}`;
  ctx.fillText('SUMINO AAPICO (Thailand) CO., LTD. — Form: F-QMS-001 Rev.05 (DAR Online System)', margin + 12, 1076);
  ctx.fillStyle = '#0f172a';
  ctx.font = `11px ${fontStack}`;
  ctx.fillText('Portal Link: https://dar-sat-online.netlify.app/', margin + 12, 1098);
  ctx.fillStyle = '#0284c7';
  ctx.fillText(
    `Approval Direct Link: https://dar-sat-online.netlify.app/?tab=approval&darNo=${encodeURIComponent(input.darNo || '')}`,
    margin + 12,
    1118
  );

  return canvas.toDataURL('image/png');
}
