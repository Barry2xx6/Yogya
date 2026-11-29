/**
 * @file pdfGenerator.ts
 * Generates an offline application preparation kit PDF in the browser using jsPDF,
 * stamped with the official Yogya logo in the header and a centered monogram watermark on every page.
 */

import { jsPDF } from 'jspdf';
import { Scholarship, StudentProfile, DocumentChecklist } from '../types';
import { evaluateEligibility, getDocumentReadiness, MANDATORY_DISCLAIMER } from './matcher';
import { YOGYA_LOGO_SRC } from '../components/BrandLogo';

interface PdfLogoAssets {
  headerLogoDataUrl: string | null;
  watermarkLogoDataUrl: string | null;
}

let cachedLogoAssets: PdfLogoAssets | null = null;
let pendingLogoLoad: Promise<PdfLogoAssets> | null = null;

function buildPdfLogoAssets(): Promise<PdfLogoAssets> {
  if (cachedLogoAssets) return Promise.resolve(cachedLogoAssets);
  if (pendingLogoLoad) return pendingLogoLoad;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve({ headerLogoDataUrl: null, watermarkLogoDataUrl: null });
  }

  pendingLogoLoad = new Promise<PdfLogoAssets>((resolve) => {
    const timeout = window.setTimeout(() => {
      resolve({ headerLogoDataUrl: null, watermarkLogoDataUrl: null });
    }, 2500);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      window.clearTimeout(timeout);
      try {
        const size = 256;

        // 1. Header emblem (full square logo)
        const headerCanvas = document.createElement('canvas');
        headerCanvas.width = size;
        headerCanvas.height = size;
        const headerCtx = headerCanvas.getContext('2d');
        let headerLogoDataUrl: string | null = null;
        if (headerCtx) {
          headerCtx.drawImage(img, 0, 0, size, size);
          headerLogoDataUrl = headerCanvas.toDataURL('image/png');
        }

        // 2. Watermark emblem (transparent background + subtle slate YG monogram)
        const wmCanvas = document.createElement('canvas');
        wmCanvas.width = size;
        wmCanvas.height = size;
        const wmCtx = wmCanvas.getContext('2d');
        let watermarkLogoDataUrl: string | null = null;
        if (wmCtx) {
          wmCtx.drawImage(img, 0, 0, size, size);
          const imageData = wmCtx.getImageData(0, 0, size, size);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            const luminance = (data[i] + data[i + 1] + data[i + 2]) / 3;
            if (luminance > 110) {
              // Convert light monogram pixels into subtle slate-900 watermark ink (~7% opacity)
              const strength = Math.min(1, (luminance - 110) / 130);
              data[i] = 15;
              data[i + 1] = 23;
              data[i + 2] = 42;
              data[i + 3] = Math.round(strength * 18);
            } else {
              // Key out dark navy square background so watermark never shows a gray box
              data[i + 3] = 0;
            }
          }
          wmCtx.putImageData(imageData, 0, 0);
          watermarkLogoDataUrl = wmCanvas.toDataURL('image/png');
        }

        cachedLogoAssets = { headerLogoDataUrl, watermarkLogoDataUrl };
        resolve(cachedLogoAssets);
      } catch (err) {
        console.warn('Could not build PDF logo assets:', err);
        resolve({ headerLogoDataUrl: null, watermarkLogoDataUrl: null });
      }
    };
    img.onerror = () => {
      window.clearTimeout(timeout);
      resolve({ headerLogoDataUrl: null, watermarkLogoDataUrl: null });
    };
    img.src = YOGYA_LOGO_SRC;
  });

  return pendingLogoLoad;
}

// Preload logo in the background when module loads
if (typeof window !== 'undefined') {
  void buildPdfLogoAssets();
}

export async function generateApplicationKitPdf(
  scholarship: Scholarship,
  profile: StudentProfile | null,
  checklist: DocumentChecklist
): Promise<void> {
  const { headerLogoDataUrl, watermarkLogoDataUrl } = await buildPdfLogoAssets();

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 15;

  // Header Bar
  doc.setFillColor(15, 23, 42); // Navy slate-900
  doc.rect(0, 0, pageWidth, 28, 'F');

  let titleX = 14;
  if (headerLogoDataUrl) {
    doc.addImage(headerLogoDataUrl, 'PNG', 14, 5, 18, 18);
    doc.setDrawColor(51, 65, 85);
    doc.roundedRect(14, 5, 18, 18, 1.5, 1.5, 'S');
    titleX = 36;
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('YOGYA — SCHOLARSHIPS', titleX, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(217, 119, 6); // Warm amber
  doc.text('OFFICIAL APPLICATION PREPARATION DOSSIER', titleX, 18);

  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  const genDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  doc.text(`Generated: ${genDate} | Reference: SMI-${scholarship.id.toUpperCase().slice(0, 8)}`, pageWidth - 14, 23, { align: 'right' });

  y = 36;

  // 1. Scholarship Details Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, pageWidth - 28, 44, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);

  // Wrap scholarship title
  const titleLines = doc.splitTextToSize(scholarship.name, pageWidth - 36);
  doc.text(titleLines, 18, y + 7);

  const titleHeight = titleLines.length * 5;
  let subY = y + 7 + titleHeight;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Provider: ${scholarship.provider}  |  Level: ${scholarship.level.map(l => l.toUpperCase()).join(', ')}  |  Status: ${scholarship.status}`, 18, subY);

  subY += 5;
  if (scholarship.deadline) {
    doc.text(`Application Deadline: ${scholarship.deadline}`, 18, subY);
  } else {
    doc.text('Application Deadline: Check official portal for active cycle', 18, subY);
  }

  if (scholarship.amount) {
    subY += 5;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138); // Blue
    const amountLines = doc.splitTextToSize(`Financial Benefit: ${scholarship.amount}`, pageWidth - 36);
    doc.text(amountLines[0], 18, subY);
  }

  if (scholarship.portalUrl) {
    subY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(37, 99, 235);
    doc.text(`Official Portal: ${scholarship.portalUrl}`, 18, subY);
  }

  y += 50;

  // 2. Student Profile Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. APPLICANT PROFILE SUMMARY', 14, y);
  y += 5;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, pageWidth - 28, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  if (profile && profile.personal.name) {
    doc.text(`Name: ${profile.personal.name}`, 18, y + 6);
    doc.text(`Gender: ${profile.personal.gender || 'Not specified'}`, 110, y + 6);

    doc.text(`Education Level: ${(profile.education.level || 'Not set').toUpperCase()}`, 18, y + 12);
    doc.text(`Course / Year: ${profile.education.course || 'N/A'} (${profile.education.yearOfStudy || 'N/A'})`, 110, y + 12);

    doc.text(`Class 10 Score: ${profile.education.percentageClass10 ? profile.education.percentageClass10 + '%' : 'N/A'}`, 18, y + 18);
    doc.text(`Class 12 Score: ${profile.education.percentageClass12 ? profile.education.percentageClass12 + '%' : 'N/A'}`, 110, y + 18);

    doc.text(`Domicile: ${profile.domicile.isWestBengalResident ? 'West Bengal Resident' : (profile.domicile.state || 'Outside WB')}`, 18, y + 24);
    doc.text(`Social Category: ${profile.category || 'General'}`, 110, y + 24);

    const incomeStr = profile.family.annualIncome !== null && profile.family.annualIncome !== undefined
      ? `₹${profile.family.annualIncome.toLocaleString('en-IN')}/year`
      : 'Not stated';
    doc.text(`Annual Family Income: ${incomeStr}`, 18, y + 30);

    const specialTags = [];
    if (profile.special.hasDisability === 'yes') specialTags.push('Differently-Abled (PwD)');
    if (profile.special.isSingleGirlChild === 'yes') specialTags.push('Single Girl Child');
    if (profile.special.isKanyashreeBeneficiary === 'yes') specialTags.push('Kanyashree Registered');
    if (profile.special.isOrphan === 'yes') specialTags.push('Orphan');
    if (profile.special.isDefenceWard === 'yes' || profile.special.isArmedForcesOrPoliceWard) specialTags.push('Defence / Police Ward');
    if (profile.special.isFreedomFighterWard === 'yes') specialTags.push('Freedom Fighter Ward');
    if (profile.special.isFirstGenLearner === 'yes') specialTags.push('First-Gen Learner');
    if (profile.special.isCoveredOccupationWard === 'yes') specialTags.push(`Parent Occupation: ${profile.special.parentOccupation || 'Covered'}`);
    if (profile.special.isBplOrRation === 'yes') specialTags.push('BPL / Ration');
    if (profile.special.isHosteller === 'yes') specialTags.push('Hosteller');
    if (profile.special.isSportsperson === 'yes') specialTags.push('Sportsperson');

    doc.text(`Special Attributes: ${specialTags.length > 0 ? specialTags.join(', ') : 'None selected'}`, 18, y + 35);
  } else {
    doc.setTextColor(156, 163, 175);
    doc.text('Profile has not been completed on Yogya. Enter your details on the My Profile page.', 18, y + 12);
  }

  y += 44;

  // 3. Eligibility Match Result (always evaluate in English for standard PDF Helvetica glyph safety)
  const evaluation = evaluateEligibility(scholarship, profile, 'en');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. ELIGIBILITY MATCH ANALYSIS', 14, y);
  y += 5;

  if (evaluation.status === 'Likely eligible') {
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(34, 197, 94);
  } else if (evaluation.status === 'Possibly eligible (check conditions)') {
    doc.setFillColor(254, 252, 232);
    doc.setDrawColor(234, 179, 8);
  } else {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
  }

  doc.roundedRect(14, y, pageWidth - 28, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  if (evaluation.status === 'Likely eligible') {
    doc.setTextColor(22, 101, 52);
  } else if (evaluation.status === 'Possibly eligible (check conditions)') {
    doc.setTextColor(133, 77, 14);
  } else {
    doc.setTextColor(51, 65, 85);
  }
  doc.text(`Match Result: ${evaluation.status.toUpperCase()}`, 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const reasonsText = evaluation.reasons.length > 0
    ? evaluation.reasons.join(' | ')
    : (evaluation.disqualifications[0] || 'Refer to the official directory notification for fine-grained rules.');
  const reasonsLines = doc.splitTextToSize(reasonsText, pageWidth - 36);
  doc.text(reasonsLines, 18, y + 13);

  y += 28;

  // 4. Required Documents Checklist Table
  const docReadiness = getDocumentReadiness(scholarship, checklist);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`3. REQUIRED DOCUMENTS CHECKLIST (${docReadiness.readinessPercentage}% READY)`, 14, y);
  y += 6;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('STATUS', 18, y + 5);
  doc.text('DOCUMENT NAME', 50, y + 5);
  doc.text('PREPARATION STATUS / NOTES', 125, y + 5);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  const allReqDocs = scholarship.documentsRequired || [];
  if (allReqDocs.length === 0) {
    doc.text('No specific documents listed in seed data. Verify at official portal.', 18, y + 5);
    y += 8;
  } else {
    allReqDocs.forEach(item => {
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 18;
      }

      const isReady = docReadiness.readyDocuments.includes(item);

      doc.setFillColor(isReady ? 250 : 255, 255, 255);
      doc.rect(14, y, pageWidth - 28, 7, 'F');
      doc.setDrawColor(241, 245, 249);
      doc.line(14, y + 7, pageWidth - 14, y + 7);

      if (isReady) {
        doc.setTextColor(22, 101, 52);
        doc.setFont('helvetica', 'bold');
        doc.text('[ READY ]', 18, y + 5);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');
        doc.text(item, 50, y + 5);
        doc.setTextColor(71, 85, 105);
        doc.text('Marked ready in your checklist', 125, y + 5);
      } else {
        doc.setTextColor(220, 38, 38);
        doc.setFont('helvetica', 'bold');
        doc.text('[ PENDING ]', 18, y + 5);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');
        doc.text(item, 50, y + 5);
        doc.setTextColor(156, 163, 175);
        doc.text('Keep original & digital copy ready', 125, y + 5);
      }

      y += 7;
    });
  }

  y += 6;
  if (y > pageHeight - 46) {
    doc.addPage();
    y = 18;
  }

  // 5. Pre-Application Verification Tips
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(14, y, pageWidth - 28, 22, 1, 1, 'FD');

  doc.setTextColor(153, 27, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('IMPORTANT REMINDERS BEFORE SUBMITTING APPLICATION:', 18, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(69, 10, 10);
  doc.text('1. Aadhaar Seeding: Your bank account MUST be linked and active with DBT (Direct Benefit Transfer) NPCI mapper.', 18, y + 10);
  doc.text('2. Income Certificate: Must be issued by authorized competent authority (SDO/BDO) usually within last 6 months.', 18, y + 14);
  doc.text('3. Single Application Rule: Applying to multiple government schemes for the same course year may lead to rejection.', 18, y + 18);

  y += 28;

  // Footer Disclaimer
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  const discLines = doc.splitTextToSize(MANDATORY_DISCLAIMER, pageWidth - 28);
  doc.text(discLines, 14, y);

  // Stamp centered watermark and page numbers across every page of the kit
  const totalPages = doc.getNumberOfPages();
  const wmSize = 104;
  const wmX = (pageWidth - wmSize) / 2;
  const wmY = (pageHeight - wmSize) / 2;

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    if (watermarkLogoDataUrl) {
      doc.addImage(watermarkLogoDataUrl, 'PNG', wmX, wmY, wmSize, wmSize);
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text('Yogya — Find every scholarship you deserve.', 14, 288);
    doc.text(`Page ${page} of ${totalPages}`, pageWidth - 14, 288, { align: 'right' });
  }

  // Trigger browser download
  const safeName = scholarship.name.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30);
  doc.save(`Yogya_${safeName}_Kit.pdf`);
}
