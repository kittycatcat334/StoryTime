import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { STARTER_STORIES } from '../data/starterStories';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import {
  computeReadTimeMinutes,
  computeWordCount,
  sanitizeCoverImage,
  STORY_BOUNDS,
  validateStoryDraft,
  type StoryDraftInput,
} from '../lib/validation';
import type { Story, StoryStatus } from '../types';

function makeStoryId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 8);
  const raw = slug ? `${slug}-${suffix}` : `story-${suffix}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

function toTimestampMs(val: Story['publishedAt'] | Story['updatedAt'] | Story['createdAt']): number {
  if (!val) return 0;
  if (typeof val.toMillis === 'function') return val.toMillis();
  if (typeof val.toDate === 'function') return val.toDate().getTime();
  return 0;
}

export function sortPublishedStories(items: Story[]): Story[] {
  return [...items].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const pubDiff = toTimestampMs(b.publishedAt) - toTimestampMs(a.publishedAt);
    if (pubDiff !== 0) return pubDiff;
    return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
  });
}

export function sortByUpdatedDesc(items: Story[]): Story[] {
  return [...items].sort((a, b) => toTimestampMs(b.updatedAt) - toTimestampMs(a.updatedAt));
}

export function subscribePublishedStories(
  onData: (stories: Story[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'stories';
  const q = query(collection(db, path), where('status', '==', 'published'), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...(d.data() as Omit<Story, 'id'>), id: d.id }));
      onData(sortPublishedStories(list));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error('Failed to load stories'));
      }
    },
  );
}

export function subscribeMySubmissions(
  uid: string,
  onData: (stories: Story[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'stories';
  const q = query(collection(db, path), where('authorId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...(d.data() as Omit<Story, 'id'>), id: d.id }));
      onData(sortByUpdatedDesc(list));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error('Failed to load submissions'));
      }
    },
  );
}

export function subscribeCuratorQueue(
  onData: (stories: Story[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'stories';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...(d.data() as Omit<Story, 'id'>), id: d.id }));
      onData(sortByUpdatedDesc(list));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error('Failed to load verification queue'));
      }
    },
  );
}

export async function createStorySubmission(
  user: User,
  isCurator: boolean,
  input: StoryDraftInput,
  options: { publishImmediately?: boolean; featured?: boolean } = {},
): Promise<string> {
  const validationError = validateStoryDraft(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const body = input.body.trim().slice(0, STORY_BOUNDS.bodyMax);
  const wordCount = computeWordCount(body);
  const readTimeMinutes = computeReadTimeMinutes(wordCount);
  const storyId = makeStoryId(input.title);
  const path = `stories/${storyId}`;
  const publishNow = Boolean(isCurator && options.publishImmediately);

  const payload = {
    title: input.title.trim().slice(0, STORY_BOUNDS.titleMax),
    deck: input.deck.trim().slice(0, STORY_BOUNDS.deckMax),
    body,
    genre: input.genre,
    authorId: user.uid,
    authorName: input.authorName.trim().slice(0, STORY_BOUNDS.authorNameMax),
    authorNote: input.authorNote.trim().slice(0, STORY_BOUNDS.authorNoteMax),
    contentWarning: input.contentWarning.trim().slice(0, STORY_BOUNDS.contentWarningMax),
    coverImage: sanitizeCoverImage(input.coverImage),
    wordCount,
    readTimeMinutes,
    status: publishNow ? ('published' as StoryStatus) : ('pending' as StoryStatus),
    featured: publishNow ? Boolean(options.featured) : false,
    editorialNote: '',
    reviewedBy: publishNow ? user.uid : '',
    publishedAt: publishNow ? serverTimestamp() : null,
    reviewedAt: publishNow ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'stories', storyId), payload);
    return storyId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStoryAsAuthor(
  storyId: string,
  input: StoryDraftInput,
): Promise<void> {
  const validationError = validateStoryDraft(input);
  if (validationError) {
    throw new Error(validationError);
  }
  const body = input.body.trim().slice(0, STORY_BOUNDS.bodyMax);
  const wordCount = computeWordCount(body);
  const readTimeMinutes = computeReadTimeMinutes(wordCount);
  const path = `stories/${storyId}`;

  try {
    await updateDoc(doc(db, 'stories', storyId), {
      title: input.title.trim().slice(0, STORY_BOUNDS.titleMax),
      deck: input.deck.trim().slice(0, STORY_BOUNDS.deckMax),
      body,
      genre: input.genre,
      authorName: input.authorName.trim().slice(0, STORY_BOUNDS.authorNameMax),
      authorNote: input.authorNote.trim().slice(0, STORY_BOUNDS.authorNoteMax),
      contentWarning: input.contentWarning.trim().slice(0, STORY_BOUNDS.contentWarningMax),
      wordCount,
      readTimeMinutes,
      status: 'pending',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStoryAsCurator(
  storyId: string,
  curatorUid: string,
  input: StoryDraftInput,
  options: {
    status: StoryStatus;
    featured: boolean;
    editorialNote: string;
    wasAlreadyPublished: boolean;
  },
): Promise<void> {
  const validationError = validateStoryDraft(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const body = input.body.trim().slice(0, STORY_BOUNDS.bodyMax);
  const wordCount = computeWordCount(body);
  const readTimeMinutes = computeReadTimeMinutes(wordCount);
  const path = `stories/${storyId}`;

  const updates: Record<string, unknown> = {
    title: input.title.trim().slice(0, STORY_BOUNDS.titleMax),
    deck: input.deck.trim().slice(0, STORY_BOUNDS.deckMax),
    body,
    genre: input.genre,
    authorName: input.authorName.trim().slice(0, STORY_BOUNDS.authorNameMax),
    authorNote: input.authorNote.trim().slice(0, STORY_BOUNDS.authorNoteMax),
    contentWarning: input.contentWarning.trim().slice(0, STORY_BOUNDS.contentWarningMax),
    coverImage: sanitizeCoverImage(input.coverImage),
    wordCount,
    readTimeMinutes,
    status: options.status,
    featured: options.status === 'published' ? options.featured : false,
    editorialNote: options.editorialNote.trim().slice(0, STORY_BOUNDS.editorialNoteMax),
    reviewedBy: curatorUid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (options.status === 'published' && !options.wasAlreadyPublished) {
    updates.publishedAt = serverTimestamp();
  }

  try {
    await updateDoc(doc(db, 'stories', storyId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewSubmissionDecision(
  story: Story,
  curatorUid: string,
  decision: 'published' | 'revisions_requested' | 'declined' | 'archived' | 'pending',
  editorialNote: string,
  featured = false,
): Promise<void> {
  const path = `stories/${story.id}`;
  const updates: Record<string, unknown> = {
    status: decision,
    featured: decision === 'published' ? featured : false,
    editorialNote: editorialNote.trim().slice(0, STORY_BOUNDS.editorialNoteMax),
    reviewedBy: curatorUid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (decision === 'published' && !story.publishedAt) {
    updates.publishedAt = serverTimestamp();
  }

  try {
    await updateDoc(doc(db, 'stories', story.id), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleStoryFeatured(storyId: string, featured: boolean): Promise<void> {
  const path = `stories/${storyId}`;
  try {
    await updateDoc(doc(db, 'stories', storyId), {
      featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStoryDocument(storyId: string): Promise<void> {
  const path = `stories/${storyId}`;
  try {
    await deleteDoc(doc(db, 'stories', storyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterAnthology(curatorUser: User): Promise<boolean> {
  const sentinelPath = 'appMeta/seedState';
  try {
    const sentinelRef = doc(db, 'appMeta', 'seedState');
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists() && sentinelSnap.data()?.seeded === true) {
      return false;
    }

    const batch = writeBatch(db);
    for (const seed of STARTER_STORIES) {
      const wordCount = computeWordCount(seed.body);
      const readTimeMinutes = computeReadTimeMinutes(wordCount);
      batch.set(doc(db, 'stories', seed.id), {
        title: seed.title,
        deck: seed.deck,
        body: seed.body,
        genre: seed.genre,
        authorId: curatorUser.uid,
        authorName: seed.authorName,
        authorNote: seed.authorNote,
        contentWarning: seed.contentWarning,
        coverImage: seed.coverImage,
        wordCount,
        readTimeMinutes,
        status: 'published',
        featured: seed.featured,
        editorialNote: '',
        reviewedBy: curatorUser.uid,
        publishedAt: serverTimestamp(),
        reviewedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(sentinelRef, {
      seeded: true,
      seededBy: curatorUser.uid,
      seededAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, sentinelPath);
  }
}
