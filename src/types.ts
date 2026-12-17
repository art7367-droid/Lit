export interface Choice {
  id: string;
  text: string;
  nextPageId: string | null;
}

export interface StoryPage {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  animation: AnimationType;
  backgroundColor: string;
  textColor: string;
  choices: Choice[];
}

export interface Story {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  pages: StoryPage[];
  createdAt: number;
}

export type AnimationType = 
  | 'none'
  | 'fadeIn'
  | 'slideUp'
  | 'slideLeft'
  | 'slideRight'
  | 'zoomIn'
  | 'bounce'
  | 'typewriter'
  | 'float'
  | 'pulse'
  | 'rotate'
  | 'sparkle';
