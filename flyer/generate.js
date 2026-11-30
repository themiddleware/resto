const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const QRCode = require("qrcode");

const ROOT = __dirname;
const CHROME = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

async function main() {
  const icons = JSON.parse(
    fs.readFileSync(path.join(ROOT, "..", "video", "series", "icons.json"), "utf8")
  );
  const qr = await QRCode.toDataURL("https://restaurateur.app", {
    margin: 1,
    width: 320,
    color: { dark: "#14110E", light: "#FFFFFF" },
  });

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--allow-file-access-from-files",
      "--font-render-hinting=none",
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 3 });
  await page.goto("file:///" + path.join(ROOT, "flyer.html").replace(/\\/g, "/"), {
    waitUntil: "load",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((data) => window.setFlyer(data), { icons, qr });

  const png = path.join(ROOT, "restaurateur-flyer.png");
  const pdf = path.join(ROOT, "restaurateur-flyer.pdf");

  await page.screenshot({ path: png, type: "png", fullPage: false });
  await page.pdf({
    path: pdf,
    format: "A4",
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  await browser.close();
  console.log(
    `FLYER_OK PNG ${(fs.statSync(png).size / 1024).toFixed(0)} Ko · PDF ${(fs.statSync(pdf).size / 1024).toFixed(0)} Ko`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
