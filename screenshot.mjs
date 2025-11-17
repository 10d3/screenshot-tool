import puppeteer from "puppeteer"

(
  async () => {
   const browser = await puppeteer.launch({
  headless: false,                      // interactively login once
  executablePath: '/usr/bin/chromium',  // your chromium path
  userDataDir: '/home/rley/.config/puppeteer-profile', // persistent profile folder
  args: ['--no-sandbox','--disable-setuid-sandbox']
});
    const page = await browser.newPage();

    await page.setViewport({
      width: 1920,
      height: 1080,
      deviceScaleFactor: 3
    })

    await page.goto("https://pos.mynexora.net/papilles/menu", { waitUntil: "networkidle0" });

    await page.screenshot({
      path: "showcase1.png",
    })

    await browser.close();

    console.log("done")
  }
)()
