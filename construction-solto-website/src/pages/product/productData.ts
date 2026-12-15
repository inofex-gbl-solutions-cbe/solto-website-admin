export type ModelKey = 'bolt' | 'nut' | 'washer' | 'screw' | 'anchor' | 'pin';
export type FinishKey = 'zinc' | 'steel' | 'black' | 'brass';

export interface ProductInfo {
  slug: string;
  name: string;
  model: ModelKey;
  photo: string;
  tagline: string;
  intro: string;
  finishes: FinishKey[];
  features: { icon: 'strength' | 'precision' | 'corrosion' | 'range' | 'custom' | 'quality' | 'fit' | 'speed'; title: string; desc: string }[];
  specs: { label: string; value: string }[];
  types: string[];
  applications: string[];
}

export const FINISH_LABEL: Record<FinishKey, string> = { zinc: 'Zinc plated', steel: 'Stainless steel', black: 'Black oxide', brass: 'Brass' };

export const PRODUCTS: ProductInfo[] = [
  {
    slug: 'bolts', name: 'Bolts', model: 'bolt', photo: '/bgr/photos/bolts-8.jpg',
    tagline: 'High-tensile hex, carriage and foundation bolts',
    intro: 'Cold-forged bolts with rolled threads for a stronger, grain-aligned structure. Available in standard ISO / DIN sizes and in custom lengths and grades to your drawing.',
    finishes: ['zinc', 'steel', 'black'],
    features: [
      { icon: 'strength', title: 'High tensile strength', desc: 'Property classes 4.6, 8.8, 10.9 and 12.9, plus A2 / A4 stainless.' },
      { icon: 'precision', title: 'Rolled threads', desc: 'Thread rolling gives a smoother, stronger thread than cutting, held to 6g tolerance.' },
      { icon: 'corrosion', title: 'Corrosion protection', desc: 'Electro zinc, zinc-nickel, hot-dip galvanised, black oxide or plain finish.' },
      { icon: 'range', title: 'Wide size range', desc: 'M6 to M64 in standard and long lengths, partial and full thread.' },
      { icon: 'quality', title: 'Traceable lots', desc: 'Heat-number traceability with mill test certificates on request.' },
      { icon: 'custom', title: 'Made to drawing', desc: 'Special lengths, heads and materials for OEM requirements.' },
    ],
    specs: [
      { label: 'Size range', value: 'M6 to M64 (metric); imperial on request' },
      { label: 'Property classes', value: '4.6, 5.6, 8.8, 10.9, 12.9 (ISO 898-1)' },
      { label: 'Materials', value: 'Carbon steel, alloy steel, stainless steel A2 / A4' },
      { label: 'Thread tolerance', value: '6g' },
      { label: 'Standards', value: 'ISO 4014 / 4017, DIN 931 / 933, IS 1363' },
      { label: 'Finishes', value: 'Plain, black oxide, electro zinc, zinc-nickel, hot-dip galvanised' },
    ],
    types: ['Hex bolts (ISO 4014 / 4017, DIN 933 / 931)', 'Carriage bolts', 'Socket head cap screws', 'Anchor & foundation bolts', 'Flange bolts', 'Eye bolts and U-bolts'],
    applications: ['Structural steel', 'Machinery and equipment', 'Automotive', 'Power and energy plants', 'Construction'],
  },
  {
    slug: 'nuts', name: 'Nuts', model: 'nut', photo: '/bgr/photos/nuts-3.jpg',
    tagline: 'Hex, lock, flange and dome nuts',
    intro: 'Precision-tapped nuts matched to our bolts and screws in strength and finish, from standard hex nuts to self-locking and flanged designs.',
    finishes: ['zinc', 'steel', 'brass', 'black'],
    features: [
      { icon: 'fit', title: 'Matched to bolts', desc: 'Nut property classes 4, 8, 10 and 12 to pair with the bolt grade.' },
      { icon: 'precision', title: 'Precise internal thread', desc: '6H tolerance for smooth running and a full-strength joint.' },
      { icon: 'strength', title: 'Self-locking options', desc: 'Nylock (nylon insert) and all-metal lock nuts that resist vibration loosening.' },
      { icon: 'corrosion', title: 'Finish choices', desc: 'Zinc, galvanised, stainless, brass or black oxide.' },
      { icon: 'range', title: 'Wide range', desc: 'M3 to M64 including fine-pitch threads.' },
      { icon: 'quality', title: 'Consistent batches', desc: 'Lot traceability and inspection reports available.' },
    ],
    specs: [
      { label: 'Size range', value: 'M3 to M64 (metric); imperial on request' },
      { label: 'Property classes', value: '4, 5, 8, 10, 12 (ISO 898-2)' },
      { label: 'Materials', value: 'Carbon steel, alloy steel, stainless steel A2 / A4, brass' },
      { label: 'Thread tolerance', value: '6H' },
      { label: 'Standards', value: 'ISO 4032 / 4033, DIN 934, DIN 985 / 982, DIN 1587' },
      { label: 'Finishes', value: 'Plain, zinc plated, galvanised, passivated, black oxide' },
    ],
    types: ['Hex nuts (ISO 4032, DIN 934)', 'Nylock & flange nuts', 'Dome (cap) nuts', 'Wing nuts', 'Weld nuts', 'Castle and slotted nuts'],
    applications: ['General engineering', 'Automotive and transport', 'Electrical panels', 'Construction', 'Maintenance and repair'],
  },
  {
    slug: 'washers', name: 'Washers', model: 'washer', photo: '/bgr/photos/washers-3.jpg',
    tagline: 'Flat, spring and structural washers',
    intro: 'Washers that spread load, protect surfaces and keep joints tight, stamped and finished to consistent thickness and flatness.',
    finishes: ['zinc', 'steel', 'black', 'brass'],
    features: [
      { icon: 'strength', title: 'Spreads the load', desc: 'Wide-diameter and structural washers reduce bearing stress on soft materials.' },
      { icon: 'fit', title: 'Anti-loosening', desc: 'Spring and tooth lock washers keep tension under vibration.' },
      { icon: 'precision', title: 'Flat and burr-free', desc: 'Controlled thickness and clean edges for a seated, even joint.' },
      { icon: 'corrosion', title: 'Finish choices', desc: 'Zinc, galvanised, stainless or plain.' },
      { icon: 'range', title: 'Full size range', desc: 'M3 to M64 plus oversized and custom diameters.' },
      { icon: 'custom', title: 'Custom stamping', desc: 'Special thickness, hole sizes and materials on request.' },
    ],
    specs: [
      { label: 'Size range', value: 'M3 to M64 (metric); oversized on request' },
      { label: 'Materials', value: 'Carbon steel, spring steel, stainless steel A2 / A4, brass' },
      { label: 'Hardness', value: '140 HV / 200 HV flat washers; spring hardened per DIN 127' },
      { label: 'Standards', value: 'DIN 125 / 9021, DIN 127, DIN 6797, ISO 7089 / 7090' },
      { label: 'Finishes', value: 'Plain, electro zinc, galvanised, passivated' },
    ],
    types: ['Flat washers (DIN 125 / 9021)', 'Spring washers (DIN 127)', 'Fender & structural washers', 'Tooth lock washers', 'Nord-lock style wedge washers'],
    applications: ['Structural joints', 'Machinery assembly', 'Electrical earthing', 'Automotive', 'Sheet-metal fastening'],
  },
  {
    slug: 'screws', name: 'Screws', model: 'screw', photo: '/bgr/photos/screws-13.jpg',
    tagline: 'Machine, socket head and self-tapping screws',
    intro: 'Precision screws in socket, pan, countersunk and grub forms for assemblies that need a clean finish and repeatable torque.',
    finishes: ['black', 'steel', 'zinc'],
    features: [
      { icon: 'strength', title: 'Grade 12.9 socket screws', desc: 'Alloy steel socket head cap screws for high-load assemblies.' },
      { icon: 'precision', title: 'Accurate drives', desc: 'Hex, Phillips, Torx and slotted drives cut cleanly for full tool engagement.' },
      { icon: 'fit', title: 'Self-tapping options', desc: 'Thread-forming screws for sheet metal and plastics.' },
      { icon: 'corrosion', title: 'Finish choices', desc: 'Black oxide, zinc, stainless or plain.' },
      { icon: 'range', title: 'Many head styles', desc: 'Socket cap, pan, countersunk, button and grub.' },
      { icon: 'custom', title: 'Custom lengths', desc: 'Non-standard lengths and special heads made to order.' },
    ],
    specs: [
      { label: 'Size range', value: 'M2 to M24 (metric); imperial on request' },
      { label: 'Property classes', value: '8.8, 10.9, 12.9; stainless A2-70 / A4-80' },
      { label: 'Materials', value: 'Alloy steel, carbon steel, stainless steel A2 / A4' },
      { label: 'Standards', value: 'ISO 4762, ISO 7380, DIN 912, DIN 7991, DIN 7985' },
      { label: 'Finishes', value: 'Black oxide, electro zinc, passivated, plain' },
    ],
    types: ['Socket head cap screws (DIN 912)', 'Machine screws', 'Self-tapping screws', 'Countersunk & pan head', 'Grub (set) screws', 'Button head screws'],
    applications: ['Machine tools', 'Electronics enclosures', 'Moulds and dies', 'Automation equipment', 'Furniture and fittings'],
  },
  {
    slug: 'anchors', name: 'Anchors', model: 'anchor', photo: '/bgr/photos/anchors-9.jpg',
    tagline: 'Wedge, sleeve and foundation anchors',
    intro: 'Anchors that fix equipment and structures into concrete and masonry, supplied complete with nut and washer.',
    finishes: ['zinc', 'steel'],
    features: [
      { icon: 'strength', title: 'Heavy-duty holding', desc: 'Torque-controlled expansion for high pull-out and shear loads.' },
      { icon: 'corrosion', title: 'Weather-ready', desc: 'Zinc plated or hot-dip galvanised for outdoor installations.' },
      { icon: 'speed', title: 'Quick to install', desc: 'Drill, insert, tighten - no adhesive or curing time.' },
      { icon: 'range', title: 'Size and length options', desc: 'M8 to M30 in multiple embedment depths.' },
      { icon: 'fit', title: 'Supplied complete', desc: 'Stud, expansion clip, nut and washer ready to fit.' },
      { icon: 'custom', title: 'Foundation bolts', desc: 'L-type, J-type and plate-end anchors made to drawing.' },
    ],
    specs: [
      { label: 'Size range', value: 'M8 to M30 (anchors); up to M64 (foundation bolts)' },
      { label: 'Materials', value: 'Carbon steel 5.8 / 8.8, stainless steel A2 / A4' },
      { label: 'Substrate', value: 'Cracked and uncracked concrete, solid masonry' },
      { label: 'Standards', value: 'ISO / DIN dimensions; IS 5624 foundation bolts' },
      { label: 'Finishes', value: 'Electro zinc, hot-dip galvanised, plain' },
    ],
    types: ['Wedge anchors', 'Sleeve anchors', 'Hollow wall anchors', 'L-type and J-type foundation bolts', 'Drop-in anchors'],
    applications: ['Plant and machinery bases', 'Steel structures', 'Racking and shelving', 'Handrails and fencing', 'Solar and power installations'],
  },
  {
    slug: 'pins', name: 'Pins & Dowels', model: 'pin', photo: '/bgr/photos/pins-3.jpg',
    tagline: 'Dowel pins, taper pins and custom turned parts',
    intro: 'Hardened and ground pins for exact location and alignment, plus custom turned components made to your drawing.',
    finishes: ['steel', 'black', 'brass'],
    features: [
      { icon: 'precision', title: 'Ground to tight tolerance', desc: 'Precision-ground diameters (m6 / h6) for press-fit alignment.' },
      { icon: 'strength', title: 'Hardened steel', desc: 'Through-hardened for wear resistance and shear strength.' },
      { icon: 'fit', title: 'Chamfered ends', desc: 'Lead-in chamfers make assembly quick and protect the hole.' },
      { icon: 'range', title: 'Standard and taper', desc: 'Cylindrical dowels, taper pins, spring pins and clevis pins.' },
      { icon: 'custom', title: 'Custom turned parts', desc: 'CNC-turned studs, spacers and special pins to drawing.' },
      { icon: 'quality', title: 'Inspected batches', desc: 'Dimensional inspection with reports available.' },
    ],
    specs: [
      { label: 'Diameter range', value: '1 mm to 30 mm' },
      { label: 'Materials', value: 'Hardened steel, stainless steel A1 / A2, brass' },
      { label: 'Tolerance', value: 'm6 / h6 (ground); k6 on request' },
      { label: 'Standards', value: 'ISO 2338, ISO 8734, DIN 7, DIN 1, ISO 8752' },
      { label: 'Finishes', value: 'Plain, black oxide, zinc plated' },
    ],
    types: ['Dowel pins', 'Taper pins', 'Spring (roll) pins', 'Clevis pins', 'Custom turned parts'],
    applications: ['Moulds and dies', 'Jigs and fixtures', 'Gearboxes and shafts', 'Automation equipment', 'Precision assemblies'],
  },
];

export const findProduct = (slug?: string) => PRODUCTS.find((p) => p.slug === slug);
