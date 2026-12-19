// src/utils/pdfExport.js — export PDF réutilisable (logo, titre, année scolaire, niveau, tableau).
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const LOGO = '/img/logo-eni.png';

const loadLogo = () =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = LOGO;
  });

/**
 * Génère et télécharge un PDF (paysage) contenant un tableau.
 * @param {{title:string, columns:string[], rows:Array<Array<string|number>>, filename:string, niveau?:string}} opts
 */
export const exportTablePdf = async ({ title, columns, rows, filename, niveau }) => {
  const doc = new jsPDF('landscape');
  const logo = await loadLogo();
  if (logo) {
    try {
      doc.addImage(logo, 'PNG', 15, 12, 35, 35);
    } catch {
      /* logo ignoré */
    }
  }
  const year = new Date().getFullYear();
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 55, 22);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Année scolaire : ${year}-${year + 1}`, 55, 32);
  if (niveau) doc.text(`Niveau : ${niveau}`, 55, 40);
  doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, 55, niveau ? 48 : 40);

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 56,
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    alternateRowStyles: { fillColor: [240, 240, 240] },
  });
  doc.save(filename);
};
