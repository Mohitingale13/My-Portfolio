<div align="center">
  
# Mohit Ingale — 3D Interactive Portfolio

**[🚀 View Live Portfolio](https://mohitingale13.github.io/My-Portfolio/)**

<p align="center">
  <img src="https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=white" alt="GSAP" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
</p>

An immersive, highly interactive 3D web portfolio built from the ground up using **Three.js**, **GSAP**, and **Tailwind CSS**. It features a custom WebGL shader environment, a cinematic 3D airplane that acts as a scroll-driven camera tracker, and a premium glassmorphic UI.

---
</div>

## 🌌 Features

- **🚁 Scroll-Driven Flight Mechanics:** A 3D airplane (`airplane_1.glb`) dynamically follows a mathematically generated bezier curve based on your scroll position, acting as a cinematic guide through the portfolio.
- **✨ Custom Shaders & Environments:** Features a bespoke, fully animated WebGL Aurora Borealis background, volumetric cloud sprites (`cloud.png`, `cloud 2.png`), and an infinite starry void.
- **🎨 Glassmorphism UI:** Built exclusively with Tailwind CSS to utilize premium glassmorphism tokens (`backdrop-blur-xl`, `bg-surface/60`), creating a sleek, cyberpunk aesthetic.
- **📱 100% Responsive Design:** 3D models and HTML UI elements effortlessly adapt to any screen size—from ultrawide 4K monitors to mobile devices.
- **🗺️ HUD Journey Tracker:** A custom HUD layout that provides a mini-map tracking the airplane's journey down the page in real-time.
- **🕹️ Interactive 3D Elements:** Features a custom spinning 3D laptop at the contact section.

## 🗂️ Featured Projects

1. **SHG Platform** 
2. **SentinelFlow** 
3. **Champ Streamer** 
4. **Party Charades** 
5. **Disease Prediction** 

## 🛠️ Installation & Setup

Since this is a static frontend site, no heavy backend dependencies are required. 

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mohitingale13/My-Portfolio.git
   ```
2. **Navigate to the directory:**
   ```bash
   cd My-Portfolio
   ```
3. **Serve the project locally:**
   Due to browser CORS policies regarding local 3D assets (`.glb`, `.png`), you must run this project through a local development server rather than directly opening the `index.html` file. 
   
   If you have Python installed:
   ```bash
   python -m http.server 8000
   ```
   Or using Node.js/NPM:
   ```bash
   npx serve .
   ```
4. **Open in Browser:** 
   Navigate to `http://localhost:8000` to view the portfolio.

## 📁 Directory Structure

```text
📦 My-Portfolio
 ┣ 📂 assets
 ┃ ┣ 📜 Mohit_img.png
 ┃ ┣ 📜 Mohit_Resume.pdf
 ┃ ┣ 📜 airplane_1.glb
 ┃ ┣ 📜 airplane_2.glb
 ┃ ┣ 📜 cloud 2.png
 ┃ ┣ 📜 cloud.png
 ┃ ┗ 📜 laptop.glb
 ┣ 📜 index.html
 ┗ 📜 README.md
```

## 🚀 Deployment Recommendations

This portfolio is production-ready for any static hosting provider. We highly recommend deploying via:
- **[Vercel](https://vercel.com)** *(Recommended for speed and global CDN edge routing)*
- **[Netlify](https://netlify.com)** 
- **[GitHub Pages](https://pages.github.com/)**

---

<div align="center">
  <i>Designed and Built for the Future of the Web</i>
</div>
