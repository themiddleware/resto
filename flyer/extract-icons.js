/* Extrait les vrais tracés Lucide installés dans le projet pour le flyer. */

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const ICONS_DIR = path.join(
  ROOT,
  "..",
  "node_modules",
  "lucide-react",
  "dist",
  "esm",
  "icons"
);

const NAMES = [
  "ChefHat", "UtensilsCrossed", "LayoutDashboard", "ReceiptText", "QrCode",
  "BookOpen", "Banknote", "Boxes", "UsersRound", "Globe2", "WifiOff",
  "ShieldCheck", "Smartphone", "Sparkles", "Clock3", "Globe", "Check",
];

function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .toLowerCase();
}

function extract(name) {
  const file = path.join(ICONS_DIR, `${kebab(name)}.js`);
  if (!fs.existsSync(file)) return null;
  let source = fs.readFileSync(file, "utf8");
  const alias = source.match(/export\s*\{\s*default\s*\}\s*from\s*'\.\/([^']+)\.js'/);
  if (alias) {
    const target = path.join(ICONS_DIR, `${alias[1]}.js`);
    if (!fs.existsSync(target)) return null;
    source = fs.readFileSync(target, "utf8");
  }
  const match = source.match(/createLucideIcon\("[^"]+",\s*(\[[\s\S]*?\])\s*\);/);
  if (!match) return null;
  const nodes = new Function(`return ${match[1]}`)();
  return nodes
    .map(([tag, attrs]) => {
      const out = Object.entries(attrs || {})
        .filter(([key]) => key !== "key")
        .map(([key, value]) => `${key}="${String(value).replace(/"/g, "&quot;")}"`)
        .join(" ");
      return `<${tag} ${out}/>`;
    })
    .join("");
}

const icons = {};
for (const name of NAMES) {
  const svg = extract(name);
  if (svg) icons[name] = svg;
}
fs.writeFileSync(path.join(ROOT, "icons.json"), JSON.stringify(icons), "utf8");
console.log(`FLYER_ICONS ${Object.keys(icons).length}`);
