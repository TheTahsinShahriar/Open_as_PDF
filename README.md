<div align="center">

<img src="icon.png" alt="Open as PDF" width="200" height="200">

# Open as PDF

**Version 1.0.0**

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.google.com/chrome/)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green?style=for-the-badge)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](https://www.gnu.org/licenses/gpl-3.0)

A tiny Chrome extension that adds an **Open as PDF** button to images. Click it to
open the image in Chrome's native PDF viewer, right in the same page.

</div>


## Features

- On any image page (`.png`, `.jpg`/`.jpeg`, `.webp`, `.bmp`, `.ico`, `.avif`, `.jxl`,
  or an image Content-Type), a floating button appears. Click **Open as PDF** → the image is wrapped into a single-page PDF and rendered
  with Chrome's built-in PDF viewer.
- You can naviagte backward and forward to switch between the image and the pdf view.

## Installation

1. Download extension zip file.
2. Extract the ZIP file.
3. Open Chrome and navigate to `chrome://extensions`.
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked**.
6. Select the extracted folder.

## Usage

1. Open an image in your browser.
2. Click the **Open as PDF** button in the bottom-right corner.
3. The image will open in Chrome's native PDF viewer.

## Notes

- GIFs are left untouched.
- `.svg` is not supported.
- Non-JPEG images are re-encoded as JPEG for the PDF.

## License

[MIT License](LICENSE)
