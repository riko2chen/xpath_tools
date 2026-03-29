# XPath Tools

[![Release](https://img.shields.io/github/v/tag/riko2chen/xpath_tools?label=version)](https://github.com/riko2chen/xpath_tools/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/xpath_tools/release.yml?label=build)](https://github.com/riko2chen/xpath_tools/actions/workflows/release.yml)
[![Twitter](https://img.shields.io/badge/Twitter-%40riko__time-111111?logo=x&logoColor=white)](https://x.com/riko_time)
[![Xiaohongshu](https://img.shields.io/badge/Xiaohongshu-Riko%20Chen-FF2442?logoColor=white)](https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658)

[中文说明](./README_ZH.md)

XPath Tools is a Chrome extension for inspecting web page elements and generating stable XPath selectors in a Side Panel workflow.

It helps you inspect the current element with `Shift + Hover`, compare multiple XPath candidates, edit XPath directly, and verify the matched result on the page in real time.

## Screenshot

![XPath Tools Side Panel](./pic/screenshot_en.png)

## Installation

There are currently 3 ways to install this extension.

### 1. Chrome Web Store

Recommended for most users.

Now available:
<https://chromewebstore.google.com/detail/xpath-tools/dgcngfeodlpcgpihinndjhabeifmjcmc>

Search and install by text:

1. Open Chrome
2. Search for `XPath Tools Chrome extension` or `XPath Tools` in Google
3. Open the Chrome Web Store result named `XPath Tools`
4. Confirm the publisher and extension name match
5. Click `Add to Chrome`
6. Approve the install prompt

After installation, click the extension icon to open the Side Panel.

### 2. Download from GitHub Releases

Recommended if you prefer manual installation or need an unpacked local copy.

1. Open the Releases page: <https://github.com/riko2chen/xpath_tools/releases>
2. Download the latest release package
3. Unzip the downloaded file to a local folder
4. Open `chrome://extensions`
5. Turn on `Developer mode`
6. Click `Load unpacked`
7. Select the unzipped extension folder

After loading, click the extension icon to open the Side Panel.

### 3. Build It Yourself

1. Clone or download this project
2. Install dependencies

```bash
npm install
```

3. Build the extension

```bash
npm run build
```

4. Open `chrome://extensions`
5. Turn on `Developer mode`
6. Click `Load unpacked`
7. Select the `dist/` folder in this project

## Features

- Inspect page elements with `Shift + Hover`
- Generate a unique `Best Match` XPath for the selected element
- Show `More Options` when multiple usable XPath candidates are available
- Edit XPath directly and update the page highlight in real time
- Support manual injection and auto injection while the Side Panel is open
- Support theme switching and 20 UI languages
- Support quick copy with toast feedback

## Support

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-rikochen-FFDD00?logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/rikochen)

Open source URL:
<https://github.com/riko2chen/xpath_tools>

Buy Me a Coffee URL:
<https://buymeacoffee.com/rikochen>

Buy Me a Coffee QR:

<img src="https://riko2chen.github.io/buymeacoffee/qrcode_buymeacoffee.png" alt="Buy Me a Coffee QR" width="180" />

WeChat QR:

<img src="https://riko2chen.github.io/buymeacoffee/qrcode_wechat.png" alt="WeChat QR" width="120" />
