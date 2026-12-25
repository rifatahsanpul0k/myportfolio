import { readFile, mkdir, writeFile } from "node:fs/promises";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const source = JSON.parse(
  await readFile(new URL("../information.json", import.meta.url), "utf8"),
);
const pdf = await PDFDocument.create();
pdf.setTitle(`${source.identity.display_name} - Resume`);
pdf.setAuthor(source.identity.full_name);
pdf.setSubject("Resume for Md. Rifat Ahasan Pulock");
const regular = await pdf.embedFont(StandardFonts.Helvetica);
const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
const green = rgb(0.13, 0.29, 0.2);
const ink = rgb(0.16, 0.19, 0.17);
const muted = rgb(0.35, 0.39, 0.35);
let page;
let y;
const margin = 48;
const width = 499;
function newPage() {
  page = pdf.addPage([595, 842]);
  y = 792;
}
function plain(text) {
  return String(text)
    .replace(/[→↗]/g, " -> ")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "-");
}
function line(text, { font = regular, size = 9.5, color = ink, gap = 4 } = {}) {
  const words = plain(text).split(/\s+/);
  let buffer = "";
  for (const word of words) {
    const candidate = buffer ? `${buffer} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > width && buffer) {
      if (y < 55) newPage();
      page.drawText(buffer, { x: margin, y, font, size, color });
      y -= size + gap;
      buffer = word;
    } else buffer = candidate;
  }
  if (buffer) {
    if (y < 55) newPage();
    page.drawText(buffer, { x: margin, y, font, size, color });
    y -= size + gap;
  }
}
function heading(text) {
  if (y < 110) newPage();
  y -= 15;
  page.drawLine({
    start: { x: margin, y: y + 7 },
    end: { x: margin + width, y: y + 7 },
    color: rgb(0.82, 0.86, 0.82),
    thickness: 0.6,
  });
  y -= 8;
  line(text, { font: bold, size: 12, color: green });
  y -= 5;
}
newPage();
line(source.identity.full_name, { font: bold, size: 21, color: green, gap: 9 });
line(
  `${source.positioning.recommended_primary_title} | CSE undergraduate | ${source.identity.location}`,
  { size: 10 },
);
line(source.identity.professional_email, { size: 9, color: muted });
line(source.identity.github_profile, { size: 9, color: muted });
line(source.identity.linkedin, { size: 9, color: muted });
y -= 12;
line(source.positioning.short_about);
heading("EDUCATION");
line(source.education.institution, { font: bold, size: 11 });
line(source.education.degree);
line("2023 - February 2027 (expected)", {
  color: muted,
});
line(`Coursework: ${source.education.relevant_coursework.join(", ")}`, {
  size: 9,
});
if (source.research?.length) {
  heading("RESEARCH");
  for (const paper of source.research) {
    if (y < 120) newPage();
    line(paper.title, { font: bold, size: 10.5, color: green });
    line(`${paper.role} | ${paper.status}`, { size: 9, color: muted });
    line(paper.summary, { size: 9 });
    y -= 9;
  }
}
heading("SELECTED ENGINEERING PROJECTS");
for (const project of source.featured_projects) {
  if (y < 145) newPage();
  line(project.name, { font: bold, size: 11, color: green });
  line(project.summary, { size: 9 });
  for (const item of project.technical_highlights.slice(0, 3))
    line(`- ${item}`, { size: 9 });
  line(project.github, { size: 8, color: muted });
  y -= 13;
}
heading("TECHNICAL SKILLS");
for (const [label, key] of [
  ["Languages", "languages"],
  ["Backend", "backend"],
  ["Frontend", "frontend"],
  ["Databases", "databases"],
  ["Machine learning", "ai_ml"],
  ["Engineering & tooling", "devops_and_tooling"],
])
  line(`${label}: ${source.skills[key].join(", ")}`, { size: 9 });
heading("CERTIFICATIONS");
for (const cert of source.certifications) {
  if (y < 105) newPage();
  line(cert.name, { font: bold, size: 10 });
  line(`${cert.issuer} | ${cert.issued}`, { size: 9, color: muted });
  line(`Credential: ${cert.credential_id}`, { size: 8, color: muted });
  if (cert.verification_url)
    line(`Verify: ${cert.verification_url}`, { size: 8, color: muted });
  y -= 9;
}
pdf.getPages().forEach((p, index) => {
  p.drawText(source.identity.display_name, {
    x: margin,
    y: 29,
    font: regular,
    size: 7,
    color: muted,
  });
  p.drawText(`${index + 1} / ${pdf.getPageCount()}`, {
    x: 520,
    y: 29,
    font: regular,
    size: 7,
    color: muted,
  });
});
await mkdir(new URL("../public/", import.meta.url), { recursive: true });
await writeFile(
  new URL("../public/resume.pdf", import.meta.url),
  await pdf.save(),
);
console.log(
  `Generated public/resume.pdf (${pdf.getPageCount()} pages) from supplied facts.`,
);
