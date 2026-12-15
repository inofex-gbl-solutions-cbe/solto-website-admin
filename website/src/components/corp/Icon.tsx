import {
  Award, BadgeCheck, Bot, Boxes, Building2, Car, Cog, Cpu, Crosshair, Factory, FileCheck, Gauge, HardHat, Layers, LifeBuoy,
  PenTool, Plane, Radar, RefreshCw, Rocket, Ruler, Satellite, ScanSearch, Shield, Ship, TrainFront, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Award, BadgeCheck, Bot, Boxes, Building2, Car, Cog, Cpu, Crosshair, Factory, FileCheck, Gauge, HardHat, Layers, LifeBuoy,
  PenTool, Plane, Radar, RefreshCw, Rocket, Ruler, Satellite, ScanSearch, Shield, Ship, TrainFront, Wrench, Zap,
};

/** Icon picked by name in the admin. Unknown names fall back to a gear. */
export default function Icon({ name, size = 22, className, strokeWidth = 1.6 }: { name?: string; size?: number; className?: string; strokeWidth?: number }) {
  const I = (name && MAP[name]) || Cog;
  return <I size={size} className={className} strokeWidth={strokeWidth} />;
}
