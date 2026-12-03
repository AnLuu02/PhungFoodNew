export type ChatMessage = {
  sender: 'User' | 'Bot';
  text: string;
  timestamp: string;
  products?: ProductFromChat[];
  showMoreUrl?: string | null;
};

export type ProductFromChat = {
  id: string;
  name: string;
  tag: string;
  price: number;
  discount?: number | null;
  finalPrice: number;
  thumbnailUrl: string;
  url: string;
};
