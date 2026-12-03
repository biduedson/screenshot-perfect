import { displayCell, type ExportContext, type ExportPalette, type ExportReport } from "./model";

const brand = "INSTRUMETRIA PRO 4.0";
const generatedLabel = (context: ExportContext) => new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
}).format(context.generatedAt) + " (Brasília)";

export function readExportPalette(): ExportPalette {
  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => styles.getPropertyValue(`--export-${name}`).trim();
  return { ink: token("ink"), primary: token("primary"), paper: token("paper"), muted: token("muted"),
    line: token("line"), success: token("success"), danger: token("danger"), warning: token("warning") };
}

export async function generateExcel(report: ExportReport, context: ExportContext, palette: ExportPalette): Promise<Blob> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = context.author || brand;
  workbook.created = context.generatedAt;
  workbook.title = report.title;
  workbook.subject = report.description;
  const color = (value: string) => "FF" + value.replace("#", "");
  const summary = workbook.addWorksheet("Apresentação");
  summary.columns = [{ width: 34 }, { width: 75 }];
  summary.addRows([
    [brand], [report.title], [report.description], [],
    ["Empresa", context.company || "Não informada"],
    ["Emitido por", context.author || "Não informado"],
    ["Gerado em", generatedLabel(context)],
    ["Data de referência", displayCell(context.referenceDate, { label: "", kind: "date" })],
    ["Origem", context.demo ? "DEMONSTRAÇÃO — dados fictícios" : "Dados da conta autenticada"],
    ["Filtros", report.filters || "Todos os registros do relatório"], [],
    ["INDICADOR", "VALOR"], ...report.summary.map((item) => [item.label, item.value]), [],
    ["CONTEÚDO", "REGISTROS"], ...report.sections.map((section) => [section.title, section.rows.length]), [],
    ["Rastreabilidade", "Fonte: dados autorizados do workspace na data de emissão. Resultados históricos preservados; exportação não altera registros."],
  ]);
  [1, 2, 3].forEach((row) => summary.mergeCells(row, 1, row, 2));
  summary.getRow(1).height = 34;
  summary.getRow(2).height = 30;
  summary.getRow(3).height = 36;
  summary.eachRow((row, index) => {
    row.font = { name: "Arial", size: 11, color: { argb: color(palette.ink) } };
    row.alignment = { vertical: "middle", wrapText: true };
    if (index > 3) row.height = 32;
    if (index === 1 || index === 12 || index === 14 + report.summary.length) {
      row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: color(palette.ink) } };
      row.font = { name: "Arial", bold: true, size: 11, color: { argb: color(palette.paper) } };
    }
  });
  summary.getRow(2).font = { name: "Arial", size: 17, bold: true, color: { argb: color(palette.primary) } };
  summary.pageSetup = { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  report.sections.forEach((section, index) => {
    const name = `${index + 1} ${section.title}`.replace(/[\\/*?:\[\]]/g, "").slice(0, 31);
    const sheet = workbook.addWorksheet(name);
    const columnCount = section.columns.length;
    sheet.columns = section.columns.map((column) => ({ width: column.width || (column.kind ? 19 : 27) }));
    sheet.addRows([[brand], [section.title], [context.company || "Empresa não informada"],
      [`${generatedLabel(context)} · ${context.demo ? "DEMONSTRAÇÃO — dados fictícios" : "Dados da conta"} · ${section.rows.length} registros`],
      [section.note || report.filters || report.description], section.columns.map((column) => column.label)]);
    for (let row = 1; row <= 5; row++) sheet.mergeCells(row, 1, row, columnCount);
    sheet.getRow(1).height = 30;
    sheet.getRow(2).height = 30;
    sheet.getRow(4).height = 24;
    sheet.getRow(5).height = 35;
    section.rows.forEach((values) => {
      sheet.addRow(values.map((value, columnIndex) => {
        if (section.columns[columnIndex]?.kind === "date" && typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return new Date(value + "T12:00:00Z");
        }
        return value;
      }));
    });
    sheet.eachRow((row, rowIndex) => {
      row.font = { name: "Arial", size: 10, color: { argb: color(palette.ink) } };
      row.alignment = { vertical: "middle", wrapText: true };
      if (rowIndex >= 6) row.height = rowIndex === 6 ? 34 : 42;
      if (rowIndex === 1 || rowIndex === 6) {
        row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: color(palette.ink) } };
        row.font = { name: "Arial", size: 10, bold: true, color: { argb: color(palette.paper) } };
      } else if (rowIndex > 6 && rowIndex % 2 === 1) {
        row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: color(palette.muted) } };
      }
      if (rowIndex > 6) row.eachCell((cell, columnIndex) => {
        const column = section.columns[columnIndex - 1];
        if (column?.kind === "date") cell.numFmt = "dd/mm/yyyy";
        if (column?.kind === "number") cell.numFmt = "0.######";
        if (column?.kind) cell.alignment = { vertical: "middle", horizontal: "right", wrapText: true };
        const value = String(cell.value ?? "");
        const tone = ["Aprovado", "Em dia"].includes(value) ? palette.success
          : ["Reprovado", "Vencido"].includes(value) ? palette.danger
          : value === "Próximo do vencimento" ? palette.warning : null;
        if (tone) cell.font = { name: "Arial", size: 10, bold: true, color: { argb: color(tone) } };
      });
    });
    sheet.getRow(2).font = { name: "Arial", size: 16, bold: true, color: { argb: color(palette.primary) } };
    sheet.views = [{ state: "frozen", ySplit: 6 }];
    sheet.autoFilter = { from: { row: 6, column: 1 }, to: { row: Math.max(6, sheet.rowCount), column: columnCount } };
    sheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:6" };
    sheet.headerFooter.oddFooter = `&L${brand}&RPágina &P de &N`;
  });
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export async function generatePDF(report: ExportReport, context: ExportContext, palette: ExportPalette): Promise<Blob> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  doc.setProperties({ title: report.title, author: context.author || brand, subject: report.description, creator: brand });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const margin = 14;
  const header = () => {
    doc.setFillColor(palette.ink);
    doc.rect(0, 0, width, 18, "F");
    doc.setTextColor(palette.paper);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(brand, margin, 11);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8);
    doc.text(context.demo ? "DEMONSTRAÇÃO · DADOS FICTÍCIOS" : context.company || "RELATÓRIO TÉCNICO", width - margin, 11, { align: "right" });
    doc.setTextColor(palette.ink);
    doc.setFont("helvetica", "bold"); doc.setFontSize(17);
    doc.text(report.title, margin, 29);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8);
    doc.text(`Referência: ${displayCell(context.referenceDate, { label: "", kind: "date" })}   |   Emissão: ${generatedLabel(context)}   |   ${context.author || "Responsável não informado"}`, margin, 36);
  };
  header();
  doc.setTextColor(palette.ink); doc.setFontSize(9);
  const intro = doc.splitTextToSize(report.description + (report.filters ? `\nFiltros: ${report.filters}` : ""), width - 2 * margin) as string[];
  doc.text(intro, margin, 45);
  let y = 49 + intro.length * 4;
  const summaryText = report.summary.map((item) => `${item.label}: ${displayCell(item.value)}`).join("     |     ");
  const summaryLines = doc.splitTextToSize(summaryText, width - 2 * margin - 8) as string[];
  doc.setFillColor(palette.muted); doc.rect(margin, y, width - 2 * margin, 8 + summaryLines.length * 4, "F");
  doc.setFont("helvetica", "bold"); doc.text(summaryLines, margin + 4, y + 6);
  y += 15 + summaryLines.length * 4;
  for (const section of report.sections) {
    if (y > height - 48) { doc.addPage(); header(); y = 46; }
    doc.setTextColor(palette.primary); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(`${section.title} · ${section.rows.length} registros`, margin, y);
    y += 4;
    if (section.note) {
      doc.setTextColor(palette.ink); doc.setFont("helvetica", "normal"); doc.setFontSize(8);
      const lines = doc.splitTextToSize(section.note, width - 2 * margin) as string[];
      doc.text(lines, margin, y + 2); y += lines.length * 4 + 3;
    }
    if (!section.rows.length) {
      doc.setTextColor(palette.ink); doc.setFont("helvetica", "normal"); doc.setFontSize(9);
      doc.text("Nenhum registro para os critérios selecionados.", margin, y + 6); y += 18;
      continue;
    }
    autoTable(doc, {
      head: [section.columns.map((column) => column.label)],
      body: section.rows.map((row) => row.map((value, index) => displayCell(value, section.columns[index]))),
      startY: y, margin: { left: margin, right: margin, top: 44, bottom: 19 },
      theme: "grid", rowPageBreak: "avoid", showHead: "everyPage",
      styles: { font: "helvetica", fontSize: 8, cellPadding: 2.5, textColor: palette.ink, lineColor: palette.line, lineWidth: 0.15, overflow: "linebreak" },
      headStyles: { fillColor: palette.ink, textColor: palette.paper, fontStyle: "bold" },
      alternateRowStyles: { fillColor: palette.muted },
      didParseCell: (data) => {
        if (data.section !== "body") return;
        const text = data.cell.text.join("");
        if (["Aprovado", "Em dia"].includes(text)) data.cell.styles.textColor = palette.success;
        if (["Reprovado", "Vencido"].includes(text)) data.cell.styles.textColor = palette.danger;
        if (text === "Próximo do vencimento") data.cell.styles.textColor = palette.warning;
      },
      willDrawPage: () => { if (doc.getNumberOfPages() > 1) header(); },
      didDrawPage: (data) => { y = (data.cursor?.y ?? 45) + 12; },
    });
  }
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page); doc.setDrawColor(palette.line); doc.line(margin, height - 14, width - margin, height - 14);
    doc.setTextColor(palette.ink); doc.setFont("helvetica", "normal"); doc.setFontSize(7);
    doc.text("Fonte: workspace na data de emissão. Resultados históricos preservados. Sem declaração de acreditação.", margin, height - 9);
    doc.text(`Página ${page} de ${pageCount}`, width - margin, height - 9, { align: "right" });
  }
  return doc.output("blob");
}