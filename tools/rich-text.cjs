const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const titleHtml = (title) => `<h3>${escapeHtml(title)}</h3>`;
const paragraphHtml = (paragraph) => `<p>${paragraph.split("\n").map(escapeHtml).join("<br>")}</p>`;
const sectionsHtml = (sections, code) => sections
  .map(({ title, paragraphs }) => `${title ? titleHtml(title[code]) : ""}${paragraphs[code].map(paragraphHtml).join("")}`)
  .join("");

module.exports = { titleHtml, paragraphHtml, sectionsHtml };
