import pdfMake from "pdfmake/build/pdfmake.js";
import fonts from "pdfmake/build/vfs_fonts.js";
import { format, nextStepContent, nextStepQuestion, reportTableSeries } from "./data.js";

pdfMake.addVirtualFileSystem(fonts);
const pdfText = value => String(value ?? "—").replaceAll("→", " / ");

function table(headings, rows) {
  const sections = [];
  for (let start = 0; start < headings.length; start += 5) {
    const header = headings.slice(start, start + 5);
    sections.push({
      layout: "lightHorizontalLines",
      margin: [0, 0, 0, 8],
      table: {
        headerRows: 1,
        widths: header.map(() => "*"),
        body: [
          header.map(text => ({ text: pdfText(text), bold: true })),
          ...rows.map(row => header.map((_, index) => pdfText(row[start + index]))),
        ],
      },
    });
  }
  return sections;
}

function pdfBlock({ kind, data, origin, edited }) {
  if (kind === "text") return [
    { text: data.title ?? "", style: "heading" },
    { text: data.runs?.length ? data.runs.map(({ text, bold, italics, strike }) => ({
      text, bold, italics, decoration: strike ? "lineThrough" : undefined,
    })) : data.text ?? "" },
    ...(edited ? [{ text: "Отредактировано вручную", style: "muted" }] : []),
  ];
  if (kind === "note") return [{ text: data.note, style: "muted" }];
  if (kind === "nextStep") {
    const { action, detail } = nextStepContent(data.nextStep);
    return [
      { text: nextStepQuestion(origin?.answer), style: "heading" },
      ...(action ? [{ text: action, bold: true }] : []),
      { text: detail },
    ];
  }
  if (kind === "stats") return table(["Показатель", "Значение"], data.stats);
  const series = kind === "rows" ? reportTableSeries(data.headings, data.rows) : data;
  if (kind === "rows" && (!data.view || data.view === "table" || !series)) return table(data.headings, data.rows);
  const { bars, unit } = series;
  const valueText = value => format(value) + unit;
  if (data.view === "table") return table(["Показатель", "Значение"], bars.map(([label, value]) => [label, valueText(value)]));
  const min = Math.min(0, ...bars.map(([, value]) => value));
  const max = Math.max(0, ...bars.map(([, value]) => value));
  if (data.view === "vertical") {
    const height = 66;
    const scale = height / (max - min || 1);
    const baseline = max * scale;
    const groups = [];
    for (let i = 0; i < bars.length; i += 5) groups.push({
      margin: [0, 0, 0, 8],
      columns: bars.slice(i, i + 5).map(([label, value]) => ({
        width: 82,
        stack: [
          { text: valueText(value) },
          { canvas: [
            { type: "line", x1: 0, x2: 56, y1: baseline, y2: baseline, lineColor: "#888888" },
            { type: "rect", x: 16, y: baseline - Math.max(value, 0) * scale, w: 24, h: Math.abs(value) * scale, color: "#333333" },
            { type: "line", x1: 0, x2: 56, y1: height, y2: height, lineColor: "#eeeeee" },
          ] },
          { text: label },
        ],
      })),
      columnGap: 10,
    });
    return groups;
  }
  const scale = 200 / (max - min || 1);
  return bars.map(([label, value]) => ({
    margin: [0, 0, 0, 5],
    columns: [
      { text: label, width: 140 },
      { width: 200, canvas: [
        { type: "line", x1: -min * scale, x2: -min * scale, y1: 0, y2: 12, lineColor: "#888888" },
        { type: "rect", x: (Math.min(0, value) - min) * scale, y: 1, w: Math.abs(value) * scale, h: 10, color: "#333333" },
      ] },
      { text: valueText(value), width: "*" },
    ],
    columnGap: 10,
  }));
}

export async function makeReportPdf({ name, date, linkedName, blocks }) {
  const document = pdfMake.createPdf({
    pageSize: "A4",
    pageMargins: [40, 40, 40, 40],
    info: { title: name },
    defaultStyle: { fontSize: 10, lineHeight: 1.2 },
    styles: { heading: { bold: true, fontSize: 13 }, muted: { color: "#555555", fontSize: 9 } },
    content: [
      { text: name, fontSize: 20, bold: true, margin: [0, 0, 0, 8] },
      ...(date ? [{ text: date, style: "muted" }] : []),
      ...(linkedName ? [{ text: "Связанный отчёт — " + linkedName, style: "muted" }] : []),
      ...blocks.map(block => ({ margin: [0, 12, 0, 0], stack: [
        ...(block.sourceName ? [{ text: "Источник — " + block.sourceName, style: "muted", margin: [0, 0, 0, 4] }] : []),
        ...pdfBlock(block),
      ] })),
    ],
  });
  return new Promise(resolve => document.getBlob(resolve));
}

export async function downloadReportPdf(report) {
  const url = URL.createObjectURL(await makeReportPdf(report));
  const link = document.createElement("a");
  link.href = url;
  link.download = (report.name.replace(/[<>:"/\\|?*]/g, "-").trim() || "Отчёт") + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
