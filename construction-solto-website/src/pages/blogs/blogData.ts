export type BlogBlock =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export interface BlogArticle {
  id: number;
  slug: string;
  title: string;
  desc: string;
  /** File name inside /public/blog-images/ */
  image: string;
  date: string; // ISO yyyy-mm-dd
  body: BlogBlock[];
}

export const blogImageUrl = (image: string) => `/blog-images/${image}`;

export const blogData: BlogArticle[] = [
  {
    id: 1,
    slug: 'how-to-choose-the-right-bolt-grade',
    title: 'How to Choose the Right Bolt Grade: 4.6 vs 8.8 vs 10.9 vs 12.9',
    desc: 'Property classes tell you how strong a bolt is. Learn what the two numbers mean and which grade suits which job.',
    image: 'fastener-1.jpg',
    date: '2026-01-12',
    body: [
      { type: 'p', text: 'The two numbers stamped on a metric bolt head, such as 8.8 or 10.9, are its property class under ISO 898-1. They describe minimum tensile strength and yield behaviour, so reading them correctly is the first step in specifying a joint.' },
      { type: 'h2', text: 'What the numbers mean' },
      { type: 'p', text: 'The first number multiplied by 100 gives the nominal tensile strength in MPa. The second number is the ratio of yield strength to tensile strength, times 10. A 8.8 bolt therefore has about 800 MPa tensile strength and yields at roughly 80 percent of that.' },
      { type: 'table', head: ['Class', 'Nominal tensile (MPa)', 'Typical material', 'Typical use'], rows: [
        ['4.6', '400', 'Low carbon steel', 'Light structures, non-critical fixings'],
        ['8.8', '800', 'Medium carbon steel, quenched and tempered', 'General engineering, machinery, structural joints'],
        ['10.9', '1000', 'Alloy steel, quenched and tempered', 'Heavily loaded joints, automotive and plant equipment'],
        ['12.9', '1200', 'Alloy steel, quenched and tempered', 'High-load, space-limited joints, socket head cap screws'],
      ] },
      { type: 'h2', text: 'Choosing a grade' },
      { type: 'ul', items: [
        'Start from the load: calculate the required clamp force and shear load, then select the smallest size and grade that gives an adequate safety factor.',
        'Higher is not always better: very high strength steels can be more sensitive to hydrogen embrittlement, particularly if electroplated.',
        'Match the nut: use a nut of a compatible property class, for example class 8 nuts with 8.8 bolts and class 10 nuts with 10.9 bolts.',
        'Check the environment: temperature, corrosion and vibration may matter more than raw strength.',
      ] },
      { type: 'p', text: 'When in doubt, share your drawing and load case with your fastener supplier and ask for the grade to be confirmed in writing together with the relevant test certificate.' },
    ],
  },
  {
    id: 2,
    slug: 'hex-bolt-vs-socket-head-cap-screw',
    title: 'Hex Bolt vs Socket Head Cap Screw: Which Should You Use?',
    desc: 'Both carry heavy loads, but they differ in tooling, space, strength grade and appearance. Here is how to decide.',
    image: 'fastener-2.jpg',
    date: '2026-01-26',
    body: [
      { type: 'p', text: 'Hex head bolts and socket head cap screws (SHCS) are two of the most common fasteners in industry. They can often do the same job, but each has clear strengths.' },
      { type: 'h2', text: 'Hex head bolts' },
      { type: 'ul', items: [
        'Driven from the outside with a spanner or socket, which allows high torque and easy access in open assemblies.',
        'Available in a wide range of lengths, thread types and grades, including structural bolts.',
        'The bearing face under the head is large, which spreads load on softer materials.',
      ] },
      { type: 'h2', text: 'Socket head cap screws' },
      { type: 'ul', items: [
        'Driven with a hex key, so the head can be recessed (counterbored) into the part for a clean, compact assembly.',
        'Commonly produced in 12.9 for alloy steel, giving high strength in a small head.',
        'A cylindrical head gives a neat appearance and suits machine tools, dies, jigs and fixtures.',
      ] },
      { type: 'h2', text: 'Quick comparison' },
      { type: 'table', head: ['Factor', 'Hex bolt', 'Socket head cap screw'], rows: [
        ['Tool', 'Spanner or socket', 'Hex key (Allen key)'],
        ['Head height / space', 'Needs wrench clearance around head', 'Needs only clearance above; can be recessed'],
        ['Common grades', '4.6, 8.8, 10.9', '8.8, 10.9, 12.9'],
        ['Typical use', 'Structures, plant, general assembly', 'Machinery, tooling, precision assemblies'],
      ] },
      { type: 'p', text: 'If you need high strength in tight spaces, choose a socket head cap screw. For open, rugged assemblies where easy tightening matters, a hex bolt is usually the better fit.' },
    ],
  },
  {
    id: 3,
    slug: 'zinc-plating-vs-hot-dip-galvanising-vs-black-oxide',
    title: 'Zinc Plating vs Hot-Dip Galvanising vs Black Oxide',
    desc: 'Compare the three most common finishes for steel fasteners and see which gives the right protection for your environment.',
    image: 'fastener-3.jpg',
    date: '2026-02-09',
    body: [
      { type: 'p', text: 'Plain carbon steel fasteners rust quickly when left bare. A coating adds corrosion resistance, and sometimes changes appearance and friction. The choice depends on exposure, cost and thread fit.' },
      { type: 'h2', text: 'Electroplated zinc' },
      { type: 'p', text: 'A thin zinc layer, typically a few microns, applied electrolytically and usually passivated (clear, blue or yellow). It gives good protection indoors or in mild conditions and keeps threads tight, which makes it the most common general-purpose finish.' },
      { type: 'h2', text: 'Hot-dip galvanising' },
      { type: 'p', text: 'The fastener is dipped in molten zinc, giving a much thicker coating than plating. It is well suited to outdoor structures, towers and marine-adjacent use. Because the coating is thick, nuts are normally tapped oversize to fit, so bolts and nuts should be supplied as a matched set.' },
      { type: 'h2', text: 'Black oxide' },
      { type: 'p', text: 'A chemical conversion coating with a black finish and minimal dimensional change. On its own it offers only light protection and is normally combined with oil or wax. It suits indoor machinery and parts where appearance and tight tolerances matter.' },
      { type: 'table', head: ['Finish', 'Corrosion protection', 'Thickness', 'Best for'], rows: [
        ['Electroplated zinc', 'Moderate', 'Thin', 'Indoor and general use'],
        ['Hot-dip galvanised', 'High', 'Thick', 'Outdoor structures, harsh atmospheres'],
        ['Black oxide (oiled)', 'Low', 'Negligible', 'Indoor machinery, appearance'],
      ] },
      { type: 'p', text: 'For high strength fasteners (10.9 and above) discuss hydrogen embrittlement relief and coating method with your supplier before choosing a plated finish.' },
    ],
  },
  {
    id: 4,
    slug: 'iso-metric-thread-pitch-and-tolerance',
    title: 'Understanding ISO Metric Thread Pitch and Tolerance (6g / 6H)',
    desc: 'Coarse or fine pitch? What do 6g and 6H mean? A practical guide to reading metric thread callouts.',
    image: 'fastener-4.jpg',
    date: '2026-02-23',
    body: [
      { type: 'p', text: 'A metric thread callout such as M12 x 1.75 - 6g tells you the nominal diameter, pitch and tolerance class. Understanding it avoids mismatched parts and stripped threads.' },
      { type: 'h2', text: 'Diameter and pitch' },
      { type: 'p', text: 'M12 means a 12 mm nominal major diameter. Pitch is the distance between adjacent thread crests. If no pitch is stated, the standard coarse pitch is assumed (1.75 mm for M12). Fine pitch threads, such as M12 x 1.25, are written with the pitch explicitly.' },
      { type: 'ul', items: [
        'Coarse threads: more tolerant of dirt and damage, quicker to assemble, the default choice for most uses.',
        'Fine threads: greater stress area and finer adjustment, useful in thin-walled parts or where vibration resistance and precise setting matter.',
      ] },
      { type: 'h2', text: 'Tolerance class' },
      { type: 'p', text: 'The tolerance class has a number for the tolerance grade and a letter for the position. Lowercase letters (6g) apply to external threads such as bolts; uppercase letters (6H) apply to internal threads such as nuts and tapped holes.' },
      { type: 'ul', items: [
        '6g with 6H is the standard general-purpose fit for commercial fasteners.',
        'The letter g leaves a small allowance on the bolt, which leaves room for plating or lubricant.',
        'Tighter classes such as 4h/5H or 6h are used where closer fits are needed; coarser classes such as 8g give looser fits.',
      ] },
      { type: 'p', text: 'Always state diameter, pitch, tolerance class and finish on your drawing so that the thread can be gauged with go / no-go gauges on receipt.' },
    ],
  },
  {
    id: 5,
    slug: 'washers-flat-spring-fender',
    title: 'Washers: Flat, Spring and Fender, and When Each Matters',
    desc: 'A washer is not just filler. See what each type does and when leaving it out causes problems.',
    image: 'fastener-5.jpg',
    date: '2026-03-09',
    body: [
      { type: 'p', text: 'Washers distribute load, protect surfaces and, in some cases, help a joint stay tight. Choosing the correct type is a small decision with a real effect on joint life.' },
      { type: 'h2', text: 'Flat washers' },
      { type: 'p', text: 'Flat washers spread clamp load over a larger area and protect the surface from the turning nut or head. They are especially important on soft materials such as aluminium, timber and plastics, and over oversized or slotted holes.' },
      { type: 'h2', text: 'Spring (split lock) washers' },
      { type: 'p', text: 'A helical spring washer applies a springy preload to take up small amounts of settlement. They offer limited resistance to loosening under real vibration, so for critical joints consider prevailing torque nuts, thread-locking adhesive or wedge-locking washers instead.' },
      { type: 'h2', text: 'Fender (penny) washers' },
      { type: 'p', text: 'Fender washers have a large outside diameter relative to a small hole. They are used to bridge thin sheet metal or large clearance holes where a standard washer would pull through.' },
      { type: 'table', head: ['Washer', 'Main job', 'Typical use'], rows: [
        ['Flat', 'Spread load, protect surface', 'General assemblies, soft materials'],
        ['Spring', 'Maintain light preload', 'Light-duty, non-critical joints'],
        ['Fender', 'Bridge large holes, thin sheet', 'Sheet metal, panels, enclosures'],
      ] },
      { type: 'p', text: 'For structural bolting and hardened bolts, use washers with a hardness suited to the bolt grade so that they do not embed under load.' },
    ],
  },
  {
    id: 6,
    slug: 'nylock-vs-flange-vs-wing-nuts',
    title: 'Nylock vs Flange vs Wing Nuts: Choosing the Right Nut',
    desc: 'Three popular nut styles solve three different problems. Know which one fits your assembly.',
    image: 'fastener-6.jpg',
    date: '2026-03-23',
    body: [
      { type: 'p', text: 'A plain hex nut works in many places, but special nut styles can remove the need for extra parts or tools.' },
      { type: 'h2', text: 'Nylock (nylon insert lock) nuts' },
      { type: 'p', text: 'A nylon ring in the top of the nut grips the bolt thread and resists loosening from vibration. They are quick and economical, but the nylon limits service temperature, so they are not suitable for high-heat locations, and the insert wears when the nut is repeatedly reused.' },
      { type: 'h2', text: 'Flange nuts' },
      { type: 'p', text: 'A built-in washer face spreads load and removes the need for a separate washer. Serrated versions bite into the surface to resist loosening, while plain flanges are preferred where the surface must not be marked.' },
      { type: 'h2', text: 'Wing nuts' },
      { type: 'p', text: 'Two wings allow tightening and releasing by hand, ideal for covers, guards and fixtures that are opened often. They are not suited to joints that need a controlled or high clamp load.' },
      { type: 'ul', items: [
        'Vibration and a single-use joint: nylock or all-metal prevailing torque nut.',
        'Fewer parts and larger bearing area: flange nut.',
        'Frequent tool-free adjustment: wing nut.',
        'High temperature: use an all-metal locking nut instead of nylon.',
      ] },
    ],
  },
  {
    id: 7,
    slug: 'anchor-bolts-for-concrete',
    title: 'Anchor Bolts for Concrete: Types and Selection',
    desc: 'Cast-in, wedge, sleeve and chemical anchors each suit different loads and conditions. A short selection guide.',
    image: 'fastener-7.jpg',
    date: '2026-04-06',
    body: [
      { type: 'p', text: 'Anchoring to concrete is different from bolting steel to steel. The concrete itself, its strength, edge distance and cracking all affect the capacity of an anchor.' },
      { type: 'h2', text: 'Main anchor types' },
      { type: 'ul', items: [
        'Cast-in anchors (J-bolts, L-bolts, headed bolts): placed before the pour. Used for column bases, machine foundations and heavy equipment.',
        'Wedge anchors: post-installed mechanical expansion anchors, set in drilled holes in solid concrete and tightened to expand a clip against the hole wall.',
        'Sleeve anchors: expand along a sleeve; usable in concrete, brick and block for medium loads.',
        'Chemical (adhesive) anchors: threaded rod bonded with resin; good for high loads, close to edges or where expansion forces would be harmful.',
      ] },
      { type: 'h2', text: 'What to check before selecting' },
      { type: 'ul', items: [
        'Concrete strength class and whether the concrete may be cracked.',
        'Static, dynamic or seismic load, and whether it is tension, shear or combined.',
        'Embedment depth, spacing and edge distance required by the anchor manufacturer.',
        'Corrosion exposure: use galvanised or stainless anchors outdoors or in damp areas.',
      ] },
      { type: 'p', text: 'Always install according to the manufacturer data: correct hole diameter, cleaning of the hole and specified installation torque or cure time are essential to reach the rated capacity.' },
    ],
  },
  {
    id: 8,
    slug: 'torque-tension-basics-for-bolted-joints',
    title: 'Torque-Tension Basics for Bolted Joints',
    desc: 'Torque is only a proxy for clamp force. Understand why friction matters and how to tighten joints consistently.',
    image: 'fastener-8.jpg',
    date: '2026-04-20',
    body: [
      { type: 'p', text: 'A bolt works by stretching slightly and clamping the parts together. That clamp force, or preload, is what keeps a joint from slipping or loosening, but on site we usually measure torque instead.' },
      { type: 'h2', text: 'The relationship' },
      { type: 'p', text: 'A common approximation is T = K x d x F, where T is torque, d is nominal diameter, F is preload and K is the nut factor. K depends mainly on friction under the head and in the threads, and commonly ranges from about 0.1 to 0.3 depending on finish and lubrication. Most of the applied torque is spent overcoming friction, and only a small part produces clamp force.' },
      { type: 'h2', text: 'Practical consequences' },
      { type: 'ul', items: [
        'Lubricated, plated and dry bolts reach different preload at the same torque. Use values quoted for your actual condition.',
        'Do not add oil to a bolt if the torque value assumed a dry thread: preload and stress can then overshoot and cause yielding.',
        'Tighten in a cross pattern and in stages for flanges and multi-bolt joints.',
        'Use calibrated torque wrenches and check their calibration regularly.',
        'Reusing bolts that have been stretched into yield is not recommended for critical joints.',
      ] },
      { type: 'p', text: 'For critical applications, methods such as turn-of-nut, direct tension indicators or bolt elongation measurement give more reliable preload than torque alone. Follow the specification of your project or equipment maker.' },
    ],
  },
  {
    id: 9,
    slug: 'stainless-steel-a2-vs-a4-fasteners',
    title: 'Stainless Steel A2 vs A4 Fasteners',
    desc: 'A2 (304) and A4 (316) look the same but behave differently in chlorides and chemicals. Know when to pay for A4.',
    image: 'fastener-9.jpg',
    date: '2026-05-04',
    body: [
      { type: 'p', text: 'Stainless fasteners are marked A2 or A4 under ISO 3506. Both are austenitic stainless steels, but A4 contains molybdenum, which improves resistance to pitting corrosion.' },
      { type: 'h2', text: 'A2 (commonly 304 / 18-8)' },
      { type: 'p', text: 'Good general corrosion resistance for indoor, food-processing and normal outdoor atmospheres. It is the most economical stainless option.' },
      { type: 'h2', text: 'A4 (commonly 316)' },
      { type: 'p', text: 'Added molybdenum gives better resistance to chlorides and many chemicals, so A4 is preferred near the sea, in swimming pool areas, chemical plants and de-icing salt exposure.' },
      { type: 'table', head: ['Property', 'A2', 'A4'], rows: [
        ['Typical equivalent', '304', '316'],
        ['Chloride resistance', 'Moderate', 'Better'],
        ['Cost', 'Lower', 'Higher'],
        ['Typical strength classes', '50, 70, 80', '50, 70, 80'],
      ] },
      { type: 'h2', text: 'Points to remember' },
      { type: 'ul', items: [
        'Stainless fasteners are marked, for example A2-70, where 70 indicates a tensile strength of about 700 MPa for the fastener.',
        'Stainless threads can gall (seize). Use anti-seize compound or lubricant and avoid high tightening speeds.',
        'Avoid direct contact with aluminium or carbon steel in wet environments where galvanic corrosion may occur.',
      ] },
    ],
  },
  {
    id: 10,
    slug: 'quality-checks-every-fastener-lot-should-pass',
    title: 'Quality Checks Every Fastener Lot Should Pass',
    desc: 'Dimensional, mechanical, coating and traceability checks that separate a reliable fastener lot from a risky one.',
    image: 'fastener-10.jpg',
    date: '2026-05-18',
    body: [
      { type: 'p', text: 'A fastener is a small part with a big job. Consistent quality is built on checks at several stages, from raw material to final packing.' },
      { type: 'h2', text: 'Checks to expect' },
      { type: 'ul', items: [
        'Raw material verification: wire or bar chemistry and grade confirmed against a material test certificate.',
        'Dimensional inspection: head size, shank diameter, length and thread checked with calipers, micrometers and go / no-go thread gauges.',
        'Mechanical testing: tensile or proof load, hardness and, where required, wedge tests on a sample from the lot.',
        'Surface and coating: visual inspection for cracks and laps, and coating thickness measurement for plated or galvanised parts.',
        'Marking and identification: head markings with grade and manufacturer mark, and lot identification on packaging.',
        'Traceability: batch records so that a lot can be traced back to its material and process.',
      ] },
      { type: 'h2', text: 'Documents to ask for' },
      { type: 'p', text: 'Request a test certificate that states the product standard, property class, lot or heat number and the tests performed. If your project needs third-party inspection, agree on the sampling plan and inspection scope with the supplier when placing the order.' },
      { type: 'p', text: 'Incoming inspection by the buyer, even a simple sample check of dimensions and markings, is a low-cost way to catch problems before the fasteners reach the assembly line.' },
    ],
  },
];

export const getBlogBySlug = (slug?: string) => blogData.find(b => b.slug === slug);
