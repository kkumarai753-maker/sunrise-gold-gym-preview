# Premium Gym Website — Demo

Premium, dark black-&-gold gym website with real-time 3D gym equipment and WhatsApp membership sign-ups.
Brand name/logo are placeholders ("Titan Fitness Club") until the client shares their details.

## Highlights
- **3D motion (Three.js):** floating chrome hex dumbbell with chalk-dust particles in the hero (follows the mouse/scroll),
  and a scroll-pinned Olympic barbell that loads bumper plates (20 → 160 kg) as you scroll through the "journey" steps.
- **Membership selector:** 1 / 3 / 6 / 12-month toggle, live prices, per-month price & savings, feature comparison table.
- **WhatsApp integration:** every plan's *Join* button opens WhatsApp with a pre-filled message containing the plan,
  duration, price, savings and included features. Also: floating chat button, free-trial form, program enquiries,
  and class "Reserve" buttons — all send a formatted WhatsApp message.
- Smooth scrolling (Lenis), GSAP scroll animations, 3D tilt cards, magnetic buttons, custom cursor, preloader.
- Fully responsive, respects `prefers-reduced-motion`, falls back to photos if WebGL is unavailable.
- Self-hosted fonts (Anton, Manrope, Playfair Display). Static site — no server needed.

## Rebrand / edit content
Edit **`js/config.js`** (no build needed): brand name, WhatsApp number, phone, address, timings,
plan names, prices per duration, features, comparison table and class schedule.

```js
whatsapp: "919876543210", // country code + number, digits only
```

## Develop
`index.html` + `css/style.css` + `js/config.js` are plain files. The interactive code lives in `src/`
and is bundled into `js/app.bundle.js`:

```bash
npm install
npm run build
```

Deploy the folder as a static site (Vercel, Netlify, GitHub Pages, Hostinger…). `node_modules/` and `src/` are not needed in production.
