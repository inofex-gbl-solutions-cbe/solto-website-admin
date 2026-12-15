import { BadgeCheck, Boxes, Cog, Factory, Hammer, Headphones, Package, Ruler, Settings, ShieldCheck, Truck, Wrench, Zap, type LucideIcon } from 'lucide-react';

/** Icons an admin can pick for a service card. Key = value stored in the database. */
export const ICONS: Record<string, LucideIcon> = {
  cog: Cog, wrench: Wrench, package: Package, truck: Truck, factory: Factory, ruler: Ruler, hammer: Hammer, settings: Settings,
  shield: ShieldCheck, badge: BadgeCheck, zap: Zap, support: Headphones, boxes: Boxes,
};
export const ICON_OPTIONS: [string, string][] = [['', 'Auto (from title)'], ['cog', 'Cog / mold'], ['wrench', 'Wrench / fasteners'], ['package', 'Package / bulk'], ['truck', 'Truck / delivery'],
  ['factory', 'Factory'], ['ruler', 'Ruler / precision'], ['hammer', 'Hammer / tools'], ['settings', 'Settings'], ['shield', 'Shield / quality'], ['badge', 'Badge / certified'], ['zap', 'Fast'], ['support', 'Support'], ['boxes', 'Boxes / stock']];

const KEYWORDS: [RegExp, string][] = [
  [/mold|die|tool|precision|machin|weeder|tiller|dairy|milk/i, 'cog'], [/fasten|bolt|nut|screw|washer/i, 'wrench'], [/bulk|supply|wholesale|stock/i, 'package'], [/deliver|ship|logistic/i, 'truck'],
  [/custom|machin|fabricat|manufactur/i, 'factory'], [/quality|certif|inspect/i, 'shield'], [/support|service|help/i, 'support'],
];
export function iconFor(name?: string | null, title = ''): LucideIcon {
  if (name && ICONS[name]) return ICONS[name];
  return ICONS[KEYWORDS.find(([r]) => r.test(title))?.[1] || 'boxes'];
}
