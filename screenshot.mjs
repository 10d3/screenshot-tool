import puppeteer from "puppeteer";
import { Command } from "commander";
import readline from "readline";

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

  // Validate dimensions are positive integers
  const isValidWidth = Number.isInteger(width) && width > 0;
  const isValidHeight = Number.isInteger(height) && height > 0;

  if (!isValidWidth || !isValidHeight) {
    console.log("Invalid dimensions provided. Using defaults: 1920x1080");
    return {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 3,
    };
  }

  return {
    width,
    height,
    deviceScaleFactor: 3,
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

  return {
    path: filename,
    fullPage: options.fullPage,
  };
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
    .option("-f, --full-page", "Capture full scrollable page", false)
    .option("-o, --output <filename>", "Output filename", "showcase1.png")
    .option(
      "-l, --login",
      "Open browser for manual login before screenshot",
      false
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

    // Navigate to URL
    await page.goto(options.url, {
      waitUntil: "networkidle0",
    });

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
