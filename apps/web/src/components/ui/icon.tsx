import {
  Activity,
  Anchor,
  ArrowDown,
  ArrowUp,
  AudioWaveform,
  Baby,
  Bed,
  Box,
  BrickWall,
  Briefcase,
  Building,
  Building2,
  Car,
  CircleHelp,
  Cog,
  Construction,
  Droplets,
  Factory,
  Fan,
  Footprints,
  Hotel,
  House,
  Laptop,
  Layers,
  Mic,
  PanelTop,
  Ruler,
  Sofa,
  SquareStack,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Content refers to icons by name (CMS-friendly). New icons are added to this
 * registry only (OCP); unknown names fall back to a neutral icon.
 */
const REGISTRY: Record<string, LucideIcon> = {
  activity: Activity,
  anchor: Anchor,
  'arrow-down': ArrowDown,
  'arrow-up': ArrowUp,
  'audio-waveform': AudioWaveform,
  baby: Baby,
  bed: Bed,
  box: Box,
  'brick-wall': BrickWall,
  briefcase: Briefcase,
  building: Building,
  'building-2': Building2,
  car: Car,
  'circle-help': CircleHelp,
  cog: Cog,
  construction: Construction,
  droplets: Droplets,
  factory: Factory,
  fan: Fan,
  footprints: Footprints,
  home: House,
  hotel: Hotel,
  laptop: Laptop,
  layers: Layers,
  mic: Mic,
  'panel-top': PanelTop,
  ruler: Ruler,
  sofa: Sofa,
  'square-stack': SquareStack,
  waves: Waves,
  zap: Zap,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Component = REGISTRY[name] ?? CircleHelp;
  return <Component className={className} aria-hidden="true" strokeWidth={1.6} />;
}

export const iconNames = Object.keys(REGISTRY);
