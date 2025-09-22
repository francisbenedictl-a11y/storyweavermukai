export interface StoryPage {
  page: number;
  text: string;
  imagePrompt: string;
  imageUrls: string[];
  currentImageIndex: number;
}

export interface StoryPageData {
  page: number;
  text: string;
  imagePrompt: string;
}