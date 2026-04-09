# Morrow — Financial Intelligence OS

A next-generation, ultra-futuristic landing experience for a financial intelligence platform. Built with WebGL, Three.js, and GSAP.

## Features

🌌 **Immersive Opening**
- Dark-to-metallic fade-in with brushed metal texture
- Cinematic particle storm erupting across the screen
- Particles converge into the "MORROW" text

🪞 **Glass Logo**
- Refractive, glowing, 3D text effect
- Subtle pulse and mouse-reactive lighting
- Particle orbits and soft reflections

⚡ **Environmental Motion**
- Parallax depth on cursor movement
- Smooth light streaks across the background
- Ambient particle drift

🧠 **Narrative Flow**
- Elegant tagline reveal: "The storm is already here. The only question is — are you positioned?"
- Interactive "Enter Morrow" CTA button
- Smooth cinematic transition to dashboard

📊 **Futuristic Dashboard**
- Dark theme with glowing accents
- Live market ticker
- Animated charts and data blocks
- Risk indicators and market signals
- Number count-up animations

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Advanced styling, gradients, glass morphism
- **JavaScript** — Vanilla JS with event handling
- **Three.js** — 3D particle rendering and WebGL
- **GSAP** — Smooth timeline-based animations

## File Structure

```
morrow/
├── index.html       # Main HTML structure
├── styles.css       # Cinematic visual design
├── script.js        # Three.js scene, particles, interactions
├── README.md        # Project documentation
└── .gitignore       # Git ignore rules
```

## Getting Started

### Local Development

1. Clone or download the repository
2. Open `index.html` in a modern browser (Chrome, Firefox, Safari, Edge)
3. No build step required — it's a static site

### Serve Locally (Optional)

If you want to avoid CORS issues or prefer a dev server:

```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js (with http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Performance

- 60 FPS particle animations
- Optimized WebGL rendering
- Pixel ratio detection for high-DPI displays
- Hardware-accelerated CSS transforms
- Additive blending for particle effects

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

(Requires WebGL and ES6 JavaScript support)

## Customization

### Change the Brand Name

Edit `script.js`:
```javascript
const targets = createTargetPoints('YOUR_TEXT'); // Change 'MORROW'
```

### Adjust Colors & Gradients

Edit `styles.css`:
- `--background`: Main dark color
- Gradient definitions in `.card`, `#scene-overlay`, etc.

### Modify Animations

Edit `script.js`:
- Particle speed: `data.velocity.multiplyScalar(0.92)`
- Logo pulse: `gsap.to('#logo-text', { scale: 1.01, ... })`
- Transition duration: `duration: 1.4` in `transitionToDashboard()`

### Tweak Particle Physics

In `createParticles()`:
- Particle count is determined by text sampling
- Initial velocity range: `(Math.random() - 0.5) * 0.45`
- Convergence speed: `0.024` in `updateParticles()`

## License

MIT

---

Built with ✨ for the future of financial intelligence.
