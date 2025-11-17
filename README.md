# 📸 Screenshot CLI Tool

A powerful and flexible command-line tool for capturing high-quality webpage screenshots using Puppeteer. Perfect for automated testing, documentation, web archiving, or creating visual snapshots of your web applications.

## ✨ Features

- 🎯 **Flexible Configuration** - Customize viewport size, output format, and browser settings
- 🔐 **Persistent Sessions** - Use browser profiles to maintain authentication across screenshots
- 🖥️ **Multiple Browser Support** - Works with Chromium, Chrome, or any Chromium-based browser
- 📱 **Responsive Testing** - Set custom viewport dimensions to test different screen sizes
- 📄 **Full-Page Capture** - Capture entire scrollable pages, not just the visible viewport
- 🎨 **High-DPI Support** - Built-in 3x device scale factor for crisp, retina-quality images
- ⚡ **Fast & Reliable** - Waits for network idle to ensure complete page rendering

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- Chromium or Chrome browser installed

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
pnpm install
```

### Basic Usage

Capture a screenshot with default settings:

```bash
node screenshot.mjs --url https://example.com
```

## 📖 Usage

### Command Syntax

```bash
node screenshot.mjs [options]
```

### Options

| Option                | Alias | Description                  | Default                                |
| --------------------- | ----- | ---------------------------- | -------------------------------------- |
| `--url <url>`         | `-u`  | Target URL to screenshot     | _Required_                             |
| `--headless`          |       | Run browser in headless mode | `false`                                |
| `--executable <path>` | `-e`  | Path to browser executable   | `/usr/bin/chromium`                    |
| `--profile <path>`    | `-p`  | User data directory path     | `/home/rley/.config/puppeteer-profile` |
| `--width <pixels>`    | `-w`  | Viewport width in pixels     | `1920`                                 |
| `--height <pixels>`   | `-H`  | Viewport height in pixels    | `1080`                                 |
| `--full-page`         | `-f`  | Capture full scrollable page | `false`                                |
| `--output <filename>` | `-o`  | Output filename              | `showcase1.png`                        |
| `--version`           | `-V`  | Output version number        |                                        |
| `--help`              | `-h`  | Display help information     |                                        |

### Examples

**Basic screenshot with custom output:**

```bash
node screenshot.mjs -u https://example.com -o example.png
```

**Headless mode for automation:**

```bash
node screenshot.mjs -u https://example.com --headless -o screenshot.png
```

**Custom viewport size (mobile view):**

```bash
node screenshot.mjs -u https://example.com -w 375 -H 667 -o mobile.png
```

**Full-page screenshot:**

```bash
node screenshot.mjs -u https://example.com --full-page -o fullpage.png
```

**Custom browser executable:**

```bash
node screenshot.mjs -u https://example.com -e /usr/bin/google-chrome
```

**Tablet landscape view:**

```bash
node screenshot.mjs -u https://example.com -w 1024 -H 768 -o tablet.png
```

## 🔧 Configuration

### Browser Profile

The tool uses a persistent browser profile by default, which allows you to:

- Stay logged into websites between screenshots
- Preserve cookies and local storage
- Maintain browser extensions and settings

To use a different profile location:

```bash
node screenshot.mjs -u https://example.com -p /path/to/your/profile
```

### Browser Executable

If Chromium is installed in a non-standard location, specify the path:

```bash
node screenshot.mjs -u https://example.com -e /opt/chromium/chrome
```

Common browser paths:

- **Linux Chromium:** `/usr/bin/chromium`
- **Linux Chrome:** `/usr/bin/google-chrome`
- **macOS Chrome:** `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
- **Windows Chrome:** `C:\Program Files\Google\Chrome\Application\chrome.exe`

## 🎨 Common Use Cases

### Documentation Screenshots

```bash
node screenshot.mjs -u https://docs.example.com --headless --full-page -o docs.png
```

### Responsive Design Testing

```bash
# Desktop
node screenshot.mjs -u https://example.com -w 1920 -H 1080 -o desktop.png

# Tablet
node screenshot.mjs -u https://example.com -w 768 -H 1024 -o tablet.png

# Mobile
node screenshot.mjs -u https://example.com -w 375 -H 667 -o mobile.png
```

### Authenticated Pages

```bash
# First run without headless to login interactively
node screenshot.mjs -u https://app.example.com/dashboard -o dashboard.png

# Subsequent runs will use saved session
node screenshot.mjs -u https://app.example.com/profile --headless -o profile.png
```

## 🛠️ Technical Details

- **Engine:** Puppeteer with Chromium
- **Image Format:** PNG
- **Device Scale Factor:** 3x (for high-DPI displays)
- **Wait Strategy:** Network idle (ensures all resources are loaded)
- **Sandbox:** Disabled for compatibility (--no-sandbox, --disable-setuid-sandbox)

## 📝 Notes

- The tool waits for `networkidle0` before capturing, ensuring all network requests complete
- Screenshots are captured at 3x device scale factor for high-quality output
- The default profile directory allows maintaining login sessions across runs
- Running without `--headless` lets you interact with the page before screenshot

## 🤝 Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## 📄 License

ISC

## 🙏 Acknowledgments

Built with [Puppeteer](https://pptr.dev/) and [Commander.js](https://github.com/tj/commander.js/)

---

Made with ❤️ for developers who need reliable webpage screenshots
