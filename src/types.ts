
export type SlideLayout = 'title' | 'two-column' | 'grid' | 'list' | 'highlight' | 'process' | 'concepts';

export interface SlideContent {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: string;
  items?: string[];
  leftColumn?: {
    title: string;
    text: string;
    icon?: string;
  };
  rightColumn?: {
    title: string;
    text: string;
    icon?: string;
  };
  gridItems?: {
    title: string;
    text: string;
    icon?: string;
  }[];
}

export interface Slide {
  id: string;
  layout: SlideLayout;
  bg: string;
  content: SlideContent;
}

export interface Presentation {
  title: string;
  slides: Slide[];
}
