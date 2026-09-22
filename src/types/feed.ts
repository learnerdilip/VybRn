export type FeedGender = "women" | "men";

export type FeedMember = {
  id: string;
  gender: FeedGender;
  name: string;
  age: number;
  city: string;
  profession: string;
  photo: any;
  alt: string;
  voice: string;
  tags: string[];
  about: string;
  looking: string;
};
