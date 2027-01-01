// A simple drawing of the left side of the brain with the areas a card talks about (Sangya's ask, January 1, 2027).
// ONE copy for 2 places: curiousstoic.com/meet and the "Why ..." cards in the Dyslexia app. The card says which areas:
//   brain: { spots: ["hearing", "speaking"], link: true, text: "what the studies saw" }   link = a dashed line between the last 2 spots
(() => {
const SPOTS = {
  planning: [84, 76, "Planning area", "dorsolateral prefrontal cortex"],
  speaking: [102, 122, "Speaking area", "Broca's area"],
  hearing: [158, 150, "Hearing area", "superior temporal cortex"],
  sounds: [212, 96, "Word sounds area", "supramarginal gyrus"],
  attention: [206, 52, "Attention area", "posterior parietal cortex"],
  words: [232, 150, "Seeing words area", "fusiform gyrus"] };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const CSS = `.brainBox { --spot: #a8532a; margin-top: 18px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; text-align: left; }
.board .brainBox { --spot: #ffa24d; margin-top: 28px; } .brainBox h4 { margin: 0; font-size: 18px; font-weight: 700; }
.brainBox svg { display: block; width: 100%; max-width: 320px; height: auto; margin: 0 auto; fill: none; stroke: none; }
.brainBox .bShape { fill: currentColor; fill-opacity: .07; stroke: currentColor; stroke-opacity: .5; stroke-width: 2.5; stroke-linejoin: round; }
.brainBox .bFold { stroke: currentColor; stroke-opacity: .25; stroke-width: 2.5; stroke-linecap: round; } .brainBox .bLink { stroke: var(--spot); stroke-width: 3; stroke-dasharray: 5 6; }
.brainBox circle { fill: var(--spot); } .brainBox .bNum { fill: #fff; font-size: 16px; font-weight: 700; text-anchor: middle; } .board .brainBox .bNum { fill: #0b111d; } .brainBox .bSide { fill: currentColor; fill-opacity: .7; font-size: 14px; }
.brainBox ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; line-height: 1.4; } .brainBox li { display: flex; gap: 10px; align-items: flex-start; }
.brainBox li i { flex: 0 0 26px; height: 26px; border-radius: 50%; background: var(--spot); color: #fff; font-style: normal; font-weight: 700; font-size: 16px; display: grid; place-items: center; } .board .brainBox li i { color: #0b111d; }
.brainBox li em { display: block; font-style: normal; font-size: 16px; opacity: .75; } .brainBox p { margin: 0; line-height: 1.6; }
@media (min-width: 701px) { .board .brainBox { grid-template-columns: 320px minmax(0, 1fr); gap: 12px 32px; align-items: center; max-width: 760px; margin-left: auto; margin-right: auto; } .board .brainBox h4, .board .brainBox p { grid-column: 1 / -1; text-align: center; } }`;
window.CuriousBrain = {
  lines: (b) => b ? [...b.spots.map((s) => `${SPOTS[s][2]}: ${SPOTS[s][3]}`), b.text] : [], // plain words, for the PDF
  draw: (b) => {
    if (!b) return "";
    if (!document.getElementById("brainCss")) document.head.insertAdjacentHTML("beforeend", `<style id="brainCss">${CSS}</style>`);
    const at = b.spots.map((s) => SPOTS[s]), [p, q] = at.slice(-2);
    return `<div class="brainBox"><h4>Where in the brain</h4><svg viewBox="0 0 320 232" role="img" aria-label="The left side of the brain, with these areas marked: ${esc(at.map((s) => s[2]).join(", "))}">
      <path class="bShape" d="M196 172C200 190 206 206 204 222H228C226 204 226 190 230 176Z"/><path class="bShape" d="M218 178C232 168 276 166 284 180C286 200 262 210 242 206C228 203 216 192 218 178Z"/>
      <path class="bShape" d="M36 116C32 66 82 24 150 20C224 16 286 52 294 108C297 142 278 162 246 168C214 172 192 176 168 186C138 198 106 194 94 172C90 162 92 154 84 150C56 150 38 138 36 116Z"/>
      <path class="bFold" d="M88 150C118 140 156 128 196 118M152 22C146 54 158 84 142 126M70 60C88 52 100 58 112 48M60 96C78 88 96 98 122 88M178 44C186 66 178 80 188 96M240 50C234 72 248 84 242 104M262 90C254 108 266 122 258 140M120 172C146 168 168 160 200 152"/>
      ${b.link ? `<path class="bLink" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}"/>` : ""}${at.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="14"/><text class="bNum" x="${x}" y="${y + 5.5}">${k + 1}</text>`).join("")}
      <text class="bSide" x="4" y="24">Front</text><text class="bSide" x="316" y="24" text-anchor="end">Back</text></svg>
      <ol>${at.map((s, k) => `<li><i>${k + 1}</i><span><b>${esc(s[2])}</b><em>${esc(s[3])}</em></span></li>`).join("")}</ol><p>${esc(b.text)}</p></div>`; } };
})();
