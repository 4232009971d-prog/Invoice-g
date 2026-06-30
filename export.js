/* ============================================================
   Export Engine — Excel, PDF, Word, CSV, JSON
   ============================================================ */

'use strict';

const Exporter = {

  // ── Excel via SheetJS ────────────────────────────────────────
  excel(docs) {
    if (!docs.length) { Toast.warning('Nothing to export'); return; }
    try {
      const XLSX = window.XLSX;
      if (!XLSX) { Toast.error('SheetJS not loaded','Refresh and try again.'); return; }

      const wb = XLSX.utils.book_new();
      const settings = Store.get('settings') || {};
      const company = settings.companyName || 'Company';

      // Summary sheet
      const sumRows = [
        ['Smart Invoice Extractor Pro — Export Report'],
        [`Generated: ${new Date().toLocaleString()}`],
        [`Company: ${company}`],
        [],
        ['Metric', 'Value'],
        ['Total Documents', docs.length],
        ['Total Invoices', docs.filter(d=>d.type==='Invoice').length],
        ['Total Purchase Orders', docs.filter(d=>d.type==='Purchase Order').length],
        ['Total Delivery Orders', docs.filter(d=>d.type==='Delivery Order').length],
        ['Total Receipts', docs.filter(d=>d.type==='Receipt').length],
        ['Total Amount', docs.reduce((s,d)=>s+(d.total||0),0).toFixed(2)],
        ['Approved', docs.filter(d=>d.status==='Approved').length],
        ['Pending Review', docs.filter(d=>['Draft','Extracted','Under Review'].includes(d.status)).length]
      ];
      const wsSum = XLSX.utils.aoa_to_sheet(sumRows);
      wsSum['!cols'] = [{wch:30},{wch:30}];
      XLSX.utils.book_append_sheet(wb, wsSum, 'Summary');

      // Invoice data sheet
      const invHeaders = ['ID','Type','Status','Invoice No','PO No','Invoice Date','Due Date',
        'Supplier','Customer','Currency','Payment Terms','Subtotal','Tax','Discount','Shipping','Total','Confidence','File Name'];
      const invRows = docs.map(d => [d.id,d.type,d.status,d.invoiceNo,d.poNo||'',d.date,d.dueDate||'',
        d.supplier,d.customer,d.currency||'USD',d.paymentTerms||'',
        d.subtotal||0,d.tax||0,d.discount||0,d.shipping||0,d.total||0,
        (d.confidence||0)+'%',d.fileName||'']);
      const wsInv = XLSX.utils.aoa_to_sheet([invHeaders,...invRows]);
      wsInv['!cols'] = invHeaders.map((_,i) => ({wch: i===7||i===8 ? 28 : 16}));
      XLSX.utils.book_append_sheet(wb, wsInv, 'Invoice Data');

      // Line items sheet
      const liHeaders = ['Document ID','Type','Supplier','Item Code','Description','Quantity','Unit Price','Line Total'];
      const liRows = [];
      docs.forEach(d => {
        (d.lineItems||[]).forEach(li => {
          liRows.push([d.id,d.type,d.supplier,li.code||'',li.desc||'',li.qty||0,li.unitPrice||0,li.total||0]);
        });
      });
      const wsLI = XLSX.utils.aoa_to_sheet([liHeaders,...liRows]);
      wsLI['!cols'] = liHeaders.map((_,i)=>({wch:i===4?30:16}));
      XLSX.utils.book_append_sheet(wb, wsLI, 'Line Items');

      XLSX.writeFile(wb, `invoice_export_${Date.now()}.xlsx`);
      Toast.success('Excel exported', `${docs.length} documents exported to XLSX.`);
    } catch(e) {
      console.error(e);
      Toast.error('Export failed', e.message);
    }
  },

  // ── PDF via jsPDF ─────────────────────────────────────────────
  pdf(doc) {
    try {
      const { jsPDF } = window.jspdf;
      if (!jsPDF) { Toast.error('jsPDF not loaded'); return; }
      const settings = Store.get('settings') || {};
      const company = settings.companyName || 'Company';

      const pdf = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
      const PW = 210, ML = 15, MR = 195;
      let y = 15;

      const line = () => { pdf.setDrawColor(220,220,220); pdf.line(ML,y,MR,y); y+=5; };

      // Header bar
      pdf.setFillColor(79,70,229);
      pdf.rect(0,0,PW,28,'F');
      pdf.setTextColor(255,255,255);
      pdf.setFontSize(18); pdf.setFont('helvetica','bold');
      pdf.text(company, ML, 12);
      pdf.setFontSize(9); pdf.setFont('helvetica','normal');
      pdf.text('INVOICE DOCUMENT REPORT — Smart Invoice Extractor Pro', ML, 20);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, MR, 20, {align:'right'});
      y = 38;

      // Status ribbon
      const statusColors = { Approved:[16,185,129], Rejected:[244,63,94], 'Under Review':[245,158,11], Extracted:[14,165,233], Draft:[148,163,184] };
      const sc = statusColors[doc.status] || [148,163,184];
      pdf.setFillColor(...sc);
      pdf.roundedRect(MR-40, y-6, 42, 8, 2, 2, 'F');
      pdf.setTextColor(255,255,255); pdf.setFontSize(9); pdf.setFont('helvetica','bold');
      pdf.text(doc.status, MR-19, y, {align:'center'});

      // Document info
      pdf.setTextColor(30,41,59); pdf.setFontSize(13); pdf.setFont('helvetica','bold');
      pdf.text(`${doc.type} — ${doc.invoiceNo}`, ML, y);
      y+=10;

      // Two-column header info
      const col1 = ML, col2 = 115;
      const addRow = (label, value, cx) => {
        pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.setTextColor(100,116,139);
        pdf.text(label.toUpperCase(), cx, y);
        pdf.setFontSize(10); pdf.setFont('helvetica','bold'); pdf.setTextColor(30,41,59);
        pdf.text(String(value||'—'), cx, y+5);
        return y+12;
      };

      const rows = [
        ['Invoice No', doc.invoiceNo, 'PO Number', doc.poNo||'—'],
        ['Invoice Date', doc.date||'—', 'Due Date', doc.dueDate||'—'],
        ['Currency', doc.currency||'USD', 'Payment Terms', doc.paymentTerms||'—'],
        ['Tax Reg No', doc.taxRegNo||'—', 'Confidence', (doc.confidence||0)+'%'],
      ];
      for (const [l1,v1,l2,v2] of rows) {
        pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.setTextColor(100,116,139);
        pdf.text(l1.toUpperCase(), col1, y); pdf.text(l2.toUpperCase(), col2, y);
        pdf.setFontSize(10); pdf.setFont('helvetica','bold'); pdf.setTextColor(30,41,59);
        pdf.text(String(v1||'—'), col1, y+5); pdf.text(String(v2||'—'), col2, y+5);
        y+=13;
      }
      y+=2; line();

      // Supplier / Customer
      pdf.setFillColor(248,250,252); pdf.rect(ML,y,82,26,'F');
      pdf.setFillColor(248,250,252); pdf.rect(col2-8,y,82,26,'F');
      pdf.setFontSize(8); pdf.setFont('helvetica','bold'); pdf.setTextColor(100,116,139);
      pdf.text('SUPPLIER', col1+2, y+5); pdf.text('CUSTOMER', col2-6, y+5);
      pdf.setFontSize(10); pdf.setFont('helvetica','bold'); pdf.setTextColor(30,41,59);
      pdf.text(doc.supplier||'—', col1+2, y+11);
      pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.setTextColor(100,116,139);
      pdf.text(pdf.splitTextToSize(doc.supplierAddress||'', 78), col1+2, y+17);
      pdf.setFontSize(10); pdf.setFont('helvetica','bold'); pdf.setTextColor(30,41,59);
      pdf.text(doc.customer||'—', col2-6, y+11);
      pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.setTextColor(100,116,139);
      pdf.text(pdf.splitTextToSize(doc.customerAddress||'', 78), col2-6, y+17);
      y+=32; line();

      // Line items table header
      if (doc.lineItems?.length) {
        pdf.setFillColor(79,70,229);
        pdf.rect(ML,y,MR-ML,7,'F');
        pdf.setTextColor(255,255,255); pdf.setFontSize(8); pdf.setFont('helvetica','bold');
        pdf.text('CODE', ML+2, y+5);
        pdf.text('DESCRIPTION', ML+22, y+5);
        pdf.text('QTY', ML+110, y+5);
        pdf.text('UNIT PRICE', ML+125, y+5);
        pdf.text('TOTAL', ML+155, y+5);
        y+=10;

        doc.lineItems.forEach((li,i) => {
          if (i%2===0) { pdf.setFillColor(248,250,252); pdf.rect(ML,y-2,MR-ML,9,'F'); }
          pdf.setTextColor(30,41,59); pdf.setFontSize(9); pdf.setFont('helvetica','normal');
          pdf.text(String(li.code||''), ML+2, y+4);
          pdf.text(String(li.desc||'').slice(0,40), ML+22, y+4);
          pdf.text(String(li.qty||0), ML+113, y+4);
          pdf.text(fmt(li.unitPrice), ML+140, y+4, {align:'right'});
          pdf.text(fmt(li.total), ML+168, y+4, {align:'right'});
          y+=9;
        });
        y+=5; line();
      }

      // Totals
      const totRow = (label, value, bold=false) => {
        if (bold) {
          pdf.setFillColor(79,70,229);
          pdf.rect(ML+90,y-2,MR-ML-90,9,'F');
          pdf.setTextColor(255,255,255); pdf.setFontSize(10); pdf.setFont('helvetica','bold');
        } else {
          pdf.setTextColor(30,41,59); pdf.setFontSize(9); pdf.setFont('helvetica','normal');
        }
        pdf.text(label, ML+92, y+4);
        pdf.text(fmt(value), MR, y+4, {align:'right'});
        y+=9;
      };
      totRow('Subtotal', doc.subtotal||0);
      totRow('Tax', doc.tax||0);
      if (doc.discount) totRow('Discount', -(doc.discount), false);
      if (doc.shipping) totRow('Shipping', doc.shipping||0);
      y+=2;
      totRow('TOTAL AMOUNT', doc.total||0, true);

      y+=12;
      // Audit trail
      if (doc.auditTrail?.length) {
        pdf.setFontSize(11); pdf.setFont('helvetica','bold'); pdf.setTextColor(30,41,59);
        pdf.text('Audit Trail', ML, y); y+=7;
        doc.auditTrail.forEach(a => {
          pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.setTextColor(100,116,139);
          pdf.text(`• ${a.date}  |  ${a.user}  |  ${a.action}`, ML+2, y); y+=6;
        });
      }

      // Footer
      pdf.setFontSize(8); pdf.setTextColor(148,163,184);
      pdf.text(`Smart Invoice Extractor Pro — ${company} — Confidential`, PW/2, 292, {align:'center'});

      pdf.save(`${doc.invoiceNo}_report.pdf`);
      Toast.success('PDF exported', `Report saved as ${doc.invoiceNo}_report.pdf`);
    } catch(e) {
      console.error(e);
      Toast.error('PDF export failed', e.message);
    }
  },

  // ── Word via docx.js ─────────────────────────────────────────
  word(doc) {
    try {
      const docx = window.docx;
      if (!docx) { Toast.error('docx.js not loaded'); return; }
      const settings = Store.get('settings') || {};
      const company = settings.companyName || 'Company';

      const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, HeadingLevel, AlignmentType, WidthType, BorderStyle } = docx;

      const heading = (text, level=1) => new Paragraph({
        text, heading: level===1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
        spacing:{after:160}
      });

      const row = (label, value) => new Paragraph({
        children:[
          new TextRun({text: label+': ', bold:true, size:20}),
          new TextRun({text: String(value||'—'), size:20})
        ], spacing:{after:80}
      });

      const tableRow = (cells, isHeader=false) => new TableRow({
        children: cells.map(c => new TableCell({
          children:[new Paragraph({children:[new TextRun({text:String(c??''), bold:isHeader, size:isHeader?18:18, color:isHeader?'FFFFFF':'000000'})], alignment:AlignmentType.LEFT})],
          shading: isHeader ? {fill:'4F46E5'} : undefined,
          width:{size:100/cells.length, type:WidthType.PERCENTAGE}
        }))
      });

      const document = new Document({
        sections:[{ children:[
          heading(`${company} — ${doc.type}`),
          new Paragraph({children:[new TextRun({text: `Document Report: ${doc.invoiceNo}`, size:24, bold:true, color:'4F46E5'})], spacing:{after:200}}),

          heading('Document Details', 2),
          row('Invoice Number', doc.invoiceNo),
          row('Type', doc.type),
          row('Status', doc.status),
          row('Invoice Date', doc.date),
          row('Due Date', doc.dueDate),
          row('PO Number', doc.poNo),
          row('Currency', doc.currency),
          row('Payment Terms', doc.paymentTerms),
          row('Confidence Score', (doc.confidence||0)+'%'),
          new Paragraph({spacing:{after:200}}),

          heading('Party Information', 2),
          row('Supplier', doc.supplier),
          row('Supplier Address', doc.supplierAddress),
          row('Customer', doc.customer),
          row('Customer Address', doc.customerAddress),
          row('Tax Registration No.', doc.taxRegNo),
          new Paragraph({spacing:{after:200}}),

          heading('Line Items', 2),
          new Table({
            width:{size:100,type:WidthType.PERCENTAGE},
            rows:[
              tableRow(['Code','Description','Qty','Unit Price','Total'], true),
              ...(doc.lineItems||[]).map(li=>tableRow([li.code,li.desc,li.qty,fmt(li.unitPrice),fmt(li.total)]))
            ]
          }),
          new Paragraph({spacing:{after:200}}),

          heading('Financial Summary', 2),
          row('Subtotal', fmt(doc.subtotal)),
          row('Tax', fmt(doc.tax)),
          row('Discount', fmt(doc.discount)),
          row('Shipping', fmt(doc.shipping)),
          new Paragraph({children:[new TextRun({text:`TOTAL: ${fmt(doc.total)}`, bold:true, size:24, color:'4F46E5'})], spacing:{after:200}}),

          heading('Audit Trail', 2),
          ...(doc.auditTrail||[]).map(a=>new Paragraph({text:`• ${a.date} | ${a.user} | ${a.action}`, spacing:{after:80}})),

          new Paragraph({spacing:{after:300}}),
          new Paragraph({children:[new TextRun({text:`Generated by Smart Invoice Extractor Pro on ${new Date().toLocaleString()}`, size:16, color:'94a3b8', italics:true})]})
        ]}]
      });

      Packer.toBlob(document).then(blob => {
        downloadBlob(blob, `${doc.invoiceNo}_report.docx`);
        Toast.success('Word exported', `Report saved as ${doc.invoiceNo}_report.docx`);
      });
    } catch(e) {
      console.error(e);
      Toast.error('Word export failed', e.message);
    }
  },

  // ── Bulk Excel export ────────────────────────────────────────
  bulkExcel(ids) {
    const all = Docs.all();
    const docs = ids?.length ? all.filter(d => ids.includes(d.id)) : all;
    this.excel(docs);
  },

  // ── Full JSON backup ─────────────────────────────────────────
  jsonBackup() {
    const data = {
      exportedAt: new Date().toISOString(),
      version: '2.0',
      documents: Docs.all(),
      settings: Store.get('settings')
    };
    exportJSON(data, `siep_backup_${Date.now()}.json`);
  }
};
