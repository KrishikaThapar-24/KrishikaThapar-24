// Picks today's quote and regenerates quote-card.svg.
// The quote changes once per day, so the committed file changes daily.
const fs = require("fs");
const path = require("path");

const quotes = JSON.parse(
  fs.readFileSync(path.join(__dirname, "quotes.json"), "utf8")
);

// Days since 1 Jan 1970 (UTC) cycles through the list, one new quote per day.
const dayNumber = Math.floor(Date.now() / 86400000);
const { text, author } = quotes[dayNumber % quotes.length];

const esc = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrap(str, max) {
  const lines = [];
  let line = "";
  for (const word of str.split(" ")) {
    const next = (line + " " + word).trim();
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const lines = wrap(text, 44);
const lineHeight = 30;
const width = 620;
const height = 70 + lines.length * lineHeight + 80;

const textLines = lines
  .map(
    (l, i) =>
      `  <text x="60" y="${70 + i * lineHeight}" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="600" fill="#ffffff">${esc(l)}</text>`
  )
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Thought of the day">
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="12" fill="#240a2a" stroke="#d8b4fe" stroke-opacity="0.8"/>
  <text x="24" y="58" font-family="Georgia, serif" font-size="60" fill="#d946a8" opacity="0.85">“</text>
${textLines}
  <text x="${width - 26}" y="${height - 62}" text-anchor="end" font-family="Georgia, serif" font-size="60" fill="#d946a8" opacity="0.85">”</text>
  <rect x="34" y="${height - 50}" width="30" height="3" fill="#d946a8"/>
  <text x="34" y="${height - 24}" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-style="italic" fill="#fde68a">${esc(author)}</text>
</svg>
`;

fs.writeFileSync(path.join(__dirname, "quote-card.svg"), svg);
console.log(`Quote of the day: "${text}" - ${author}`);
