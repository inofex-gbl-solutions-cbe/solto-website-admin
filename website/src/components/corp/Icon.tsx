import {
  Award, BadgeCheck, Bot, Boxes, BrickWall, Building2, Car, ClipboardCheck, Cog, Cpu, Crosshair, Drill, Factory, FileCheck, Forklift, Gauge, Hammer,
  Handshake, HardHat, Home, Landmark, Layers, LifeBuoy, Package, PenTool, Plane, PlayCircle, Radar, RefreshCw, Rocket, Ruler, Satellite, ScanSearch,
  Shield, Ship, TrafficCone, TrainFront, Truck, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Award, BadgeCheck, Bot, Boxes, BrickWall, Building2, Car, ClipboardCheck, Cog, Cpu, Crosshair, Drill, Factory, FileCheck, Forklift, Gauge, Hammer,
  Handshake, HardHat, Home, Landmark, Layers, LifeBuoy, Package, PenTool, Plane, PlayCircle, Radar, RefreshCw, Rocket, Ruler, Satellite, ScanSearch,
  Shield, Ship, TrafficCone, TrainFront, Truck, Wrench, Zap,
};

/** Icon picked by name in the admin. Unknown names fall back to a box. */
export default function Icon({ name, size = 22, className, strokeWidth = 1.6 }: { name?: string; size?: number; className?: string; strokeWidth?: number }) {
  const I = (name && MAP[name]) || Boxes;
  return <I size={size} className={className} strokeWidth={strokeWidth} />;
}
