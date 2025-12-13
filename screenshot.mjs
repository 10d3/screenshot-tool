import puppeteer from "puppeteer";
import { Command } from "commander";
import readline from "readline";
import fs from "fs";

// URL validation function
function isValidUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

// Interactive URL prompt function
async function promptForUrl() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    const askForUrl = () => {
      rl.question("Please enter a URL (http:// or https://): ", (url) => {
        if (isValidUrl(url)) {
          rl.close();
          resolve(url);
        } else {
          console.log("Invalid URL. Please provide a valid HTTP or HTTPS URL.");
          askForUrl();
        }
      });
    };
    askForUrl();
  });
}

// Wait for user to complete login
async function waitForLoginCompletion() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      "\nComplete your login in the browser, then press Enter to continue...",
      () => {
        rl.close();
        resolve();
      }
    );
  });
}

// Parse localStorage data from various formats
function parseLocalStorageData(localStorageOption) {
  if (!localStorageOption) return null;

  try {
    // Try parsing as JSON first
    return JSON.parse(localStorageOption);
  } catch {
    // If not JSON, try parsing as key=value pairs
    const pairs = localStorageOption.split(",");
    const data = {};

    for (const pair of pairs) {
      const [key, ...valueParts] = pair.split("=");
      if (key && valueParts.length > 0) {
        data[key.trim()] = valueParts.join("=").trim();
      }
    }

    return Object.keys(data).length > 0 ? data : null;
  }
}

// Set localStorage data in the page
async function setLocalStorageData(page, data) {
  if (!data) return;

  await page.evaluate((storageData) => {
    for (const [key, value] of Object.entries(storageData)) {
      localStorage.setItem(key, value);
    }
  }, data);

  console.log(`Set ${Object.keys(data).length} localStorage items`);
}

// Configuration builder functions
function buildBrowserConfig(options) {
  return {
    headless: options.headless,
    executablePath: options.executable,
    userDataDir: options.profile,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  };
}

function buildViewportConfig(options) {
  const width = parseInt(options.width);
  const height = parseInt(options.height);
  const scaleFactor = parseFloat(options.scaleFactor);

  // Validate dimensions are positive integers
  const isValidWidth = Number.isInteger(width) && width > 0;
  const isValidHeight = Number.isInteger(height) && height > 0;
  const isValidScale =
    !isNaN(scaleFactor) && scaleFactor > 0 && scaleFactor <= 5;

  if (!isValidWidth || !isValidHeight) {
    console.log("Invalid dimensions provided. Using defaults: 1920x1080");
    return {
      width: 1920,
      height: 1080,
      deviceScaleFactor: isValidScale ? scaleFactor : 3,
    };
  }

  return {
    width,
    height,
    deviceScaleFactor: isValidScale ? scaleFactor : 3,
  };
}

function buildScreenshotConfig(options) {
  let filename = options.output;

  // Validate filename has a valid image extension
  const validExtensions = [".png", ".jpg", ".jpeg"];
  const hasValidExtension = validExtensions.some((ext) =>
    filename.toLowerCase().endsWith(ext)
  );

  // Auto-append .png if missing extension
  if (!hasValidExtension) {
    filename = `${filename}.png`;
  }

  const config = {
    path: filename,
    fullPage: options.fullPage,
    omitBackground: options.transparent,
  };

  // Add quality setting for JPEG images
  if (
    filename.toLowerCase().endsWith(".jpg") ||
    filename.toLowerCase().endsWith(".jpeg")
  ) {
    const quality = parseInt(options.quality);
    if (Number.isInteger(quality) && quality >= 0 && quality <= 100) {
      config.quality = quality;
    } else {
      config.quality = 100; // Maximum quality for JPEG
    }
  }

  return config;
}

// Setup CLI with commander
function setupCLI() {
  const program = new Command();

  program
    .name("screenshot")
    .description("Capture webpage screenshots with Puppeteer")
    .version("1.0.0")
    .option("-u, --url <url>", "Target URL to screenshot")
    .option("--headless", "Run browser in headless mode", false)
    .option(
      "-e, --executable <path>",
      "Path to browser executable",
      "/usr/bin/chromium"
    )
    .option(
      "-p, --profile <path>",
      "User data directory path",
      "/home/rley/.config/puppeteer-profile"
    )
    .option("-w, --width <pixels>", "Viewport width in pixels", "1920")
    .option("-H, --height <pixels>", "Viewport height in pixels", "1080")
    .option(
      "-s, --scale-factor <factor>",
      "Device scale factor (1-5, higher = better quality)",
      "3"
    )
    .option("-f, --full-page", "Capture full scrollable page", false)
    .option("-o, --output <filename>", "Output filename", "showcase1.png")
    .option(
      "-q, --quality <0-100>",
      "JPEG quality (0-100, only for .jpg/.jpeg)",
      "100"
    )
    .option("-t, --transparent", "Transparent background (PNG only)", false)
    .option(
      "--disable-animations",
      "Disable CSS animations and transitions",
      false
    )
    .option("--wait-fonts", "Wait for fonts to load before screenshot", false)
    .option(
      "-l, --login",
      "Open browser for manual login before screenshot",
      false
    )
    .option(
      "--local-storage <data>",
      "Set localStorage data (JSON object or key=value,key2=value2 format)"
    )
    .option(
      "--local-storage-file <path>",
      "Load localStorage data from JSON file"
    )
    .addHelpText(
      "after",
      `
Examples:
  $ node screenshot.mjs --url https://example.com
  $ node screenshot.mjs -u https://example.com --headless -o screenshot.png
  $ node screenshot.mjs -u https://example.com -w 1280 -H 720 --full-page
  $ node screenshot.mjs -u https://example.com -e /usr/bin/google-chrome
  $ node screenshot.mjs -u https://example.com --login -o screenshot.png
  $ node screenshot.mjs -u https://example.com -s 4 --disable-animations -o hq.png
  $ node screenshot.mjs -u https://example.com -o image.jpg -q 95
  $ node screenshot.mjs -u https://example.com --local-storage '{"token":"abc123","theme":"dark"}'
  $ node screenshot.mjs -u https://example.com --local-storage "token=abc123,theme=dark"
  $ node screenshot.mjs -u https://example.com --local-storage-file ./storage.json
    `
    );

  program.parse();
  return program.opts();
}

(async () => {
  // Parse CLI arguments
  const options = setupCLI();

  // Prompt for URL if not provided via CLI
  if (!options.url) {
    options.url = await promptForUrl();
  } else if (!isValidUrl(options.url)) {
    console.log("Invalid URL provided via CLI.");
    options.url = await promptForUrl();
  }

  // Build configurations from parsed options
  const browserConfig = buildBrowserConfig(options);
  const viewportConfig = buildViewportConfig(options);
  const screenshotConfig = buildScreenshotConfig(options);

  // Parse localStorage data
  let localStorageData = null;
  if (options.localStorageFile) {
    try {
      const fileContent = fs.readFileSync(options.localStorageFile, "utf8");
      localStorageData = JSON.parse(fileContent);
      console.log(`Loaded localStorage data from ${options.localStorageFile}`);
    } catch (error) {
      console.error(`Failed to load localStorage file: ${error.message}`);
      process.exit(1);
    }
  } else if (options.localStorage) {
    localStorageData = parseLocalStorageData(options.localStorage);
    if (!localStorageData) {
      console.error(
        "Invalid localStorage format. Use JSON or key=value,key2=value2"
      );
      process.exit(1);
    }
  }

  // Force non-headless mode if login is required
  if (options.login) {
    browserConfig.headless = false;
    console.log("Opening browser for login...");
  }

  let browser;
  try {
    // Launch browser with configuration
    browser = await puppeteer.launch(browserConfig);
    const page = await browser.newPage();

    // Set viewport with configuration
    await page.setViewport(viewportConfig);

    // Disable animations if requested
    if (options.disableAnimations) {
      await page.evaluateOnNewDocument(() => {
        const style = document.createElement("style");
        style.innerHTML = `
          *, *::before, *::after {
            animation-duration: 0s !important;
            animation-delay: 0s !important;
            transition-duration: 0s !important;
            transition-delay: 0s !important;
          }
        `;
        document.head.appendChild(style);
      });
    }

    // Navigate to URL
    await page.goto(options.url, {
      waitUntil: "networkidle0",
    });

    // Set localStorage data if provided
    if (localStorageData) {
      await setLocalStorageData(page, localStorageData);
      // Reload page to apply localStorage changes
      await page.reload({ waitUntil: "networkidle0" });
    }

    // Wait for fonts to load if requested
    if (options.waitFonts) {
      await page.evaluateHandle("document.fonts.ready");
    }

    // Wait for manual login if requested
    if (options.login) {
      await waitForLoginCompletion();
    }

    // Capture screenshot with configuration
    await page.screenshot(screenshotConfig);

    console.log("done");
  } catch (error) {
    console.error(`Failed to capture screenshot: ${error.message}`);
    process.exit(1);
  } finally {
    // Ensure browser closes even on errors
    if (browser) {
      await browser.close();
    }
  }
})();
