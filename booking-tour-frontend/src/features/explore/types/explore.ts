import type { LucideIcon } from "lucide-react";

export interface ExploreTheme {
  id: string;
  name: string;
  tourCount?: number;
  iconName: string;
  href: string;
}

export interface ExploreDestination {
  id: number | string;
  name: string;
  subTitle: string;
  imageUrl: string;
  href: string;
}

export interface ExploreRegion {
  id: string;
  title: string;
  description: string;
  allToursHref: string;
  destinations: ExploreDestination[];
}
