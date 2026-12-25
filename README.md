<div align="center">

<img src="icon.png" alt="Open as PDF icon" width="128">

# Open as PDF

*Open any image in Chrome's PDF viewer, in the same tab.*

[![Chrome extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.google.com/chrome/) [![Version](https://img.shields.io/github/manifest-json/v/TheTahsinShahriar/Open_as_PDF?style=for-the-badge&label=Version)](manifest.json) [![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

</div>

When you open an image in its own tab, an **Open as PDF** button appears in the top right corner. Click it, and the image becomes a one-page PDF in Chrome's own viewer, where you can zoom, print or save it.

## Install

1. [Download the ZIP](https://github.com/TheTahsinShahriar/Open_as_PDF/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder.

To use it on image files from your computer, open the extension's **Details** and turn on **Allow access to file URLs**.

## Use

- Click **Open as PDF** to convert the image.
- Press the browser's Back and Forward buttons to switch between the image and the PDF.
- Drag the button to move it to another corner.

It works with PNG, JPEG, WebP, BMP, ICO, AVIF and JXL, if Chrome can show the image. GIF and SVG are not supported.

## Good to know

- The conversion happens in your browser. The image isn't uploaded.
- JPEG images from the web go into the PDF unchanged.
- Other images are saved as JPEG at 92% quality. Transparent areas turn white, and images over 8192 pixels on the longest side are scaled down to that.

## License

[MIT](LICENSE)
