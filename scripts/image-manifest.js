/* Every photo on the site that is generated with the Gemini API.
   key    -> file name: assets/img/photos/<key>.jpg
   ratio  -> aspect ratio asked for ("16:9" page/hero banners, "4:3" cards and tiles)
   prompt -> what the picture shows (the shared STYLE text below is added to every prompt)

   Edit a prompt, then run:  npm run images -- --only <key> --force
   Not generated on purpose: the ORG India logo (brand artwork), the team portraits
   (real people) and the world map (must be accurate). */
"use strict";

const STYLE = "Photorealistic editorial photograph, natural lighting, shallow depth of field, rich colour, " +
  "authentic Indian setting, candid and unposed, no text, no letters, no numbers, no logos, no signage, no watermark, " +
  "no captions, no brand names.";

const SLOTS = [
  /* ── home page hero slides ── */
  { key: "hero-home-1", ratio: "16:9", use: "Home hero 1: Where Experience Meets Technology",
    prompt: "A market research field executive holding a tablet, interviewing a shopkeeper in a lively Indian neighbourhood market, warm morning light, both people engaged in conversation, colourful stalls behind." },
  { key: "hero-home-2", ratio: "16:9", use: "Home hero 2: 51 locations, 5 markets",
    prompt: "Wide aerial view over India at golden hour: a dense city, farmland, a river and small towns, with a faint network of thin glowing lines and dots linking the places together, cinematic." },
  { key: "hero-home-3", ratio: "16:9", use: "Home hero 3: Decades of insight, modern intelligence",
    prompt: "A small team of data analysts in a bright modern office reviewing charts and dashboards on large screens, a heritage colonial-era building visible through the tall window behind them." },

  /* ── inner page heroes ── */
  { key: "hero-about", ratio: "16:9", use: "About page: six decades of research",
    prompt: "A thoughtful split scene: on the left an old 1960s Indian research office with typewriters, paper files and a slide rule on a wooden desk; on the right the same room modernised with laptops and a data screen. Sepia to cool-blue colour grade." },
  { key: "hero-services", ratio: "16:9", use: "Services page: knowledge partner for decisions",
    prompt: "Consultants and a client team around a conference table reviewing printed charts and a tablet, a whiteboard with hand-drawn diagrams behind them, serious and collaborative mood." },
  { key: "hero-work", ratio: "16:9", use: "Our Work page: research that creates impact",
    prompt: "Montage-like wide photograph of India at work: a modern airport terminal exterior, a highway with buses, and rice fields in one continuous panoramic scene at dusk, sense of scale and progress." },
  { key: "hero-events", ratio: "16:9", use: "Events & Media page",
    prompt: "A panel discussion on a conference stage in India, three speakers seated with microphones, an attentive audience in the foreground slightly out of focus, warm stage lighting." },
  { key: "hero-careers", ratio: "16:9", use: "Careers page",
    prompt: "A diverse group of young Indian professionals collaborating around a laptop in a sunlit modern office, smiling and discussing ideas, plants and glass walls in the background." },
  { key: "hero-contact", ratio: "16:9", use: "Contact page",
    prompt: "Two professionals having a friendly consultation across a desk, one taking notes, a laptop and a cup of tea between them, a bright welcoming office with a city view." },
  { key: "hero-updates", ratio: "16:9", use: "Updates page and update detail page",
    prompt: "A tidy desk in a newsroom-like office with a tablet showing a bar chart, printed reports, a notebook and a pen, morning light from a window, top-down three-quarter angle." },
  { key: "hero-case", ratio: "16:9", use: "Case study page and social & policy research",
    prompt: "Field surveyors with tablets speaking with villagers outside a house in rural India, a community gathering, soft afternoon light, respectful and warm atmosphere." },

  /* ── card images: updates, blogs, insights ── */
  { key: "topic-airport", ratio: "4:3", use: "Update: AAI CSI programme renewal",
    prompt: "Passengers walking through a bright, modern Indian airport terminal with large windows and aircraft visible outside, wide angle." },
  { key: "topic-digital", ratio: "4:3", use: "Update: digital transformation initiatives",
    prompt: "A data engineer working at a workstation with several monitors showing abstract dashboards and maps in a dim modern control room with blue ambient light." },
  { key: "topic-sustain", ratio: "4:3", use: "Update: sustainability programme for airports",
    prompt: "Rows of solar panels beside an airport runway with a passenger aircraft taking off in the distance, green grass, clear sky." },
  { key: "topic-ev-bus", ratio: "4:3", use: "Update: EV bus passenger research, 25 cities",
    prompt: "A modern electric city bus with passengers boarding at a bus stop on a busy Indian street, a field researcher with a tablet speaking to a passenger in the foreground." },
  { key: "topic-retail-africa", ratio: "4:3", use: "Update: first retail audit report in Nigeria",
    prompt: "A field auditor with a tablet photographing the shelves of a small neighbourhood shop in a West African city, shelves stocked with everyday goods, vibrant colours." },
  { key: "topic-ageing", ratio: "4:3", use: "Update and project: HelpAge survey on ageing in India",
    prompt: "A group of cheerful elderly Indian men and women sitting together in a community courtyard, chatting over tea, a young surveyor speaking with one of them, gentle natural light." },
  { key: "topic-traceability", ratio: "4:3", use: "Blog: traceability is the new currency of research trust",
    prompt: "A quality-control analyst closely checking survey records on a monitor showing a map with location pins and a checklist, calm focused office, subtle blue and orange screen glow." },
  { key: "topic-computer-vision", ratio: "4:3", use: "Blog: computer vision in retail audits; services solutions tile",
    prompt: "A supermarket shelf of packaged goods photographed head-on, overlaid with thin glowing rectangular detection frames outlining each product, futuristic image-recognition look, no readable labels." },
  { key: "topic-tier-cities", ratio: "4:3", use: "Blog: field research in Tier 2 and Tier 3 cities",
    prompt: "A narrow, busy bazaar street in a small Indian town with shops and shoppers, a researcher with a tablet in the middle of the scene speaking with a vendor, warm late-afternoon light." },
  { key: "topic-research-infra", ratio: "4:3", use: "Insight: the new research infrastructure",
    prompt: "Split composition: field team in a briefing room with a map of India on the wall on one side, data scientists at laptops on the other, connected visually by a bright pathway of light, modern and organised." },
  { key: "topic-regulation", ratio: "4:3", use: "Insight: business feedback and regulatory reform",
    prompt: "A small business owner in an Indian workshop being interviewed by a surveyor holding a tablet, stacks of paperwork and a government form on the table, earnest conversation." },
  { key: "topic-passengers", ratio: "4:3", use: "Insight: 80,000+ passenger responses on airport experience",
    prompt: "A traveller at an airport gate completing a short survey on a tablet handed over by a surveyor in a plain uniform, other passengers waiting with luggage, bright departure hall." },

  /* ── services: solutions tiles ── */
  { key: "sol-retail", ratio: "4:3", use: "Solutions: Retail Audits & Tracking; featured story",
    prompt: "A busy Indian kirana store seen from the aisle, shelves full of packaged goods, an auditor with a tablet checking stock, warm interior light." },
  { key: "sol-consumer", ratio: "4:3", use: "Solutions: Consumer & Brand Research",
    prompt: "A shopper in a modern Indian shopping mall picking up a product and talking with a researcher holding a tablet, soft background of storefronts." },
  { key: "sol-b2b", ratio: "4:3", use: "Solutions: B2B & Market Assessment",
    prompt: "Business executives in hard hats and shirts talking beside industrial equipment in a large factory floor in India, one holding a tablet, clean bright industrial lighting." },
  { key: "sol-fieldops", ratio: "4:3", use: "Solutions: Field Operations & Data",
    prompt: "A morning briefing of around fifteen field researchers with tablets in a courtyard before heading out, a supervisor pointing at a route map on a board, energetic and organised." }
];

module.exports = { STYLE, SLOTS };
