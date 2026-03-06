const puppeteer = require("puppeteer");

const scrapePrice = async (url) => {
  let browser;
  try {
    browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    // Set a real browser header so websites don't block us
    await page.setUserAgent(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });

    // Try common price selectors used by most shopping sites
    const price = await page.evaluate(() => {
      const selectors = [
        "[data-testid='price']",
        ".price",
        "#price",
        ".product-price",
        "[class*='price']",
        "[itemprop='price']",
      ];

      for (const selector of selectors) {
        const el = document.querySelector(selector);
        if (el) {
          const text = el.innerText || el.getAttribute("content");
          const number = parseFloat(text.replace(/[^0-9.]/g, ""));
          if (!isNaN(number)) return number;
        }
      }
      return null;
    });

    return price;
  } catch (err) {
    console.error("Scrape error:", err.message);
    return null;
  } finally {
    if (browser) await browser.close();
  }
};

module.exports = { scrapePrice };