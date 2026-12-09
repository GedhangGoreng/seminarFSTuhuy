import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Captures the rendered certificate DOM node via html2canvas and exports a crisp landscape A4 PDF via jsPDF.
 * Note: Per specification, certificates do NOT include any QR Code.
 */
export async function downloadCertificatePdf(element, fileName = 'Sertifikat-FST.pdf') {
  if (!element) {
    throw new Error('Certificate element not found');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(fileName);
}
