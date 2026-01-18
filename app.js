// Ramen noodle recipe generator
// Inputs: hydration %, servings, portion size (fresh noodle grams per serving)
// Outputs: flour, water, salt, sodium carbonate (Na2CO3) and short method

const round1 = (n) => Math.round(n);              // 1 g
const round01 = (n) => Math.round(n * 10) / 10;   // 0.1 g

const el = (id) => document.getElementById(id);

const hydrationEl = el("hydration");
const servingsEl  = el("servings");
const portionEl   = el("portion");
const saltPctEl   = el("saltPct");
const alkPctEl    = el("alkPct");
const outEl       = el("output");
const warnEl      = el("warnings");
const copyBtn     = el("copyBtn");
const resetBtn    = el("resetBtn");
const showAdvEl   = el("showAdvanced");
const assumptionsEl = el("assumptions");

const DEFAULTS = {
  hydration: 38,
  servings: 4,
  portion: 130,
  saltPct: 1.5,
  alkPct: 1.0
};

function render() {
  const Hpct = Number(hydrationEl.value);
  const N = Number(servingsEl.value);
  const P = Number(portionEl.value);
  const Spct = Number(saltPctEl.value);
  const Apct = Number(alkPctEl.value);

  const warnings = [];

  if (Hpct < 25 || Hpct > 55) warnings.push("Hydratatie buiten 25–55%. Ramen zit meestal 30–45%.");
  if (N < 1 || N > 30) warnings.push("Aantal porties buiten 1–30.");
  if (P < 60 || P > 250) warnings.push("Portiegrootte buiten 60–250 g (verse noodles).");
  if (Spct < 0 || Spct > 5) warnings.push("Zout% buiten 0–5%.");
  if (Apct < 0 || Apct > 3) warnings.push("Alkaline% buiten 0–3%.");

  // Convert to fractions
  const H = Hpct / 100;
  const S = Spct / 100;
  const A = Apct / 100;

  // Total desired dough mass
  const D = N * P;

  // D = F*(1 + H + S + A) -> F = D / (1 + H + S + A)
  const denom = 1 + H + S + A;
  if (!(denom > 0)) {
    outEl.textContent = "Ongeldige parameters.";
    return;
  }

  const F = D / denom;
  const W = F * H;
  const Z = F * S;
  const K = F * A;

  // Practical rounding
  const Fg = round1(F);
  const Wg = round1(W);
  const Zg = round01(Z);
  const Kg = round01(K);
  const Drounded = round1(Fg + Wg + Zg + Kg);

  const lines = [];
  lines.push("RAMEN NOODLES — recept");
  lines.push(`Porties: ${N}`);
  lines.push(`Portiegrootte: ${P} g (verse noodles)`);
  lines.push(`Hydratatie: ${Hpct.toFixed(1)}%`);
  lines.push("");
  lines.push("Ingrediënten:");
  lines.push(`- Bloem: ${Fg} g`);
  lines.push(`- Water: ${Wg} g`);
  lines.push(`- Zout: ${Zg.toFixed(1)} g  (=${Spct.toFixed(1)}% op bloem)`);
  lines.push(`- Sodium carbonate (Na₂CO₃): ${Kg.toFixed(1)} g  (=${Apct.toFixed(1)}% op bloem)`);
  lines.push("");
  lines.push(`Totaal deeg (berekend, afgerond): ${Drounded} g`);
  lines.push("");
  lines.push("Werkwijze (kort):");
  lines.push("1) Meng bloem (en evt. droge toevoegingen).");
  lines.push("2) Los zout + Na₂CO₃ volledig op in het water.");
  lines.push("3) Voeg vloeistof in 3–4 keer toe en knijp/kned tot kruimelig deeg dat net samenkomt.");
  lines.push("4) Laat 30 min rusten in een afgesloten zak.");
  lines.push("5) Lamineren/uitrollen: meerdere passes, tussendoor vouwen, tot gewenste dikte.");
  lines.push("6) Snij, portioneer, laat 30–60 min rusten. Kook 60–120 sec (afhankelijk van dikte).");

  outEl.textContent = lines.join("\n");

  if (warnings.length) {
    warnEl.style.display = "block";
    warnEl.textContent = "Let op: " + warnings.join(" ");
  } else {
    warnEl.style.display = "none";
    warnEl.textContent = "";
  }
}

function syncAssumptions() {
  assumptionsEl.style.display = showAdvEl.checked ? "block" : "none";
}

function init() {
  [hydrationEl, servingsEl, portionEl, saltPctEl, alkPctEl].forEach((node) => {
    node.addEventListener("input", render);
    node.addEventListener("change", render);
  });

  showAdvEl.addEventListener("change", syncAssumptions);

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(outEl.textContent);
      const prev = copyBtn.textContent;
      copyBtn.textContent = "Gekopieerd";
      setTimeout(() => (copyBtn.textContent = prev), 900);
    } catch {
      alert("Kopiëren lukt niet in deze browser/context. Selecteer de tekst handmatig.");
    }
  });

  resetBtn.addEventListener("click", () => {
    hydrationEl.value = DEFAULTS.hydration;
    servingsEl.value  = DEFAULTS.servings;
    portionEl.value   = DEFAULTS.portion;
    saltPctEl.value   = DEFAULTS.saltPct;
    alkPctEl.value    = DEFAULTS.alkPct;
    render();
  });

  syncAssumptions();
  render();
}

init();
