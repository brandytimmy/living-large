# Living Large

A concept website built with Claude. Scroll the home page and a 3D house builds itself, from empty land to a furnished home. The agency, homes, prices, agents and testimonials are fictional.

![The finished house](public/stages/og.jpg)

Luxury real estate website. Next.js, TypeScript, Tailwind CSS, GSAP ScrollTrigger, Framer Motion, Three.js, Lucide.

## Run it

```
npm install
npm run dev      # development, http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/house/model.ts` | Every piece of the 3D house and when it arrives (scroll progress 0 to 1) |
| `src/house/scene.ts` | Camera path (`CAMERA`), time of day (`LIGHT`), rendering and quality control |
| `src/components/HouseExperience.tsx` | Pinned scroll section, captions, reduced-motion version |
| `src/lib/properties.ts` | All property listings |
| `src/lib/site.ts` | Phone, email, address, social links |
| `src/components/Testimonials.tsx` | Client quotes and photographs |

## Before launch

1. Replace the sample company details, listings, agents and testimonials.
2. Set `ENQUIRY_WEBHOOK_URL` (see `.env.example`). Until then the production forms say the message was not sent.
3. Remove the demo note in `src/components/Footer.tsx` and the `robots` line in `src/app/layout.tsx`.
4. Set `NEXT_PUBLIC_SITE_URL` to your domain so shared links show the right image.

## Images

Property photographs and portraits come from Unsplash under the Unsplash licence. The files in `public/stages` are renders of the site's own 3D house. In development, `window.__house.capture(progress, width, height)` returns a new still.
