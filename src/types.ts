import type { Timestamp } from 'firebase/firestore';

export type StoryGenre =
  | 'Literary'
  | 'Speculative'
  | 'Flash Fiction'
  | 'Noir & Mystery'
  | 'Slice of Life'
  | 'Historical';

export type StoryStatus =
  | 'pending'
  | 'published'
  | 'revisions_requested'
  | 'declined'
  | 'archived';

export interface Story {
  id: string;
  title: string;
  deck: string;
  body: string;
  genre: StoryGenre;
  authorId: string;
  authorName: string;
  authorNote: string;
  contentWarning: string;
  coverImage: string;
  wordCount: number;
  readTimeMinutes: number;
  status: StoryStatus;
  featured: boolean;
  editorialNote: string;
  reviewedBy: string;
  publishedAt: Timestamp | null;
  reviewedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  penName: string;
  bio: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type AppView =
  | 'anthology'
  | 'saved'
  | 'submit'
  | 'submissions'
  | 'verification';

export type ReaderPaperTheme = 'alabaster' | 'sepia' | 'night';
export type ReaderFontSize = 'compact' | 'standard' | 'large';
