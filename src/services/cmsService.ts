import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { FULL_ARTICLES, type ArticleBlock, type FullArticle, type PoemItem } from '../data/articlesData';
import {
  EDITORIAL_BOARD,
  JOURNAL_ISSUES,
  JOURNAL_META,
  type EditorialMember,
  type JournalIssue,
} from '../data/journalData';

// ------------------------------------------------------------------
// Shared Types (synced with firebase-blueprint.json)
// ------------------------------------------------------------------
export type ArticleStatus = 'published' | 'draft';
export type ArticleContentType = 'prose' | 'poetry';

export const ARTICLE_CATEGORIES = [
  'शोध आलेख',
  'काव्य रचनाएँ',
  'प्रवेशांक विशेष',
  'संपादकीय',
  'समीक्षा',
] as const;

export interface CmsArticle extends FullArticle {
  contentType: ArticleContentType;
  contentText: string;
  status: ArticleStatus;
  featured: boolean;
  ownerId: string;
  isFromFirestore?: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsIssue extends JournalIssue {
  ownerId: string;
  isFromFirestore?: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsBoardMember extends EditorialMember {
  sortOrder: number;
  ownerId: string;
  isFromFirestore?: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SiteSettingsData {
  fullTitle: string;
  tagline: string;
  motto: string;
  volumeLabel: string;
  email: string;
  chiefEditorName: string;
  chiefEditorPhone: string;
  coEditorPhone: string;
  addressLine1: string;
  addressLine2: string;
  noticeTitle: string;
  noticeText: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  fullTitle: JOURNAL_META.fullTitle,
  tagline: JOURNAL_META.tagline,
  motto: JOURNAL_META.motto,
  volumeLabel: JOURNAL_META.volumeLabel,
  email: JOURNAL_META.email,
  chiefEditorName: JOURNAL_META.chiefEditorName,
  chiefEditorPhone: JOURNAL_META.chiefEditorPhone,
  coEditorPhone: JOURNAL_META.coEditorPhone,
  addressLine1: JOURNAL_META.addressLine1,
  addressLine2: JOURNAL_META.addressLine2,
  noticeTitle: 'आगामी अंक हेतु मौलिक शोध आलेख एवं रचनाएँ आमंत्रित',
  noticeText:
    'शोध-पत्र MS Word (.doc/.docx) प्रारूप में Unicode (Kokila 16, लाइन स्पेसिंग 1.0) के साथ प्रेषित करें।',
};

export interface SubmissionRecord {
  id: string;
  authorName: string;
  affiliation: string;
  email: string;
  phone: string;
  discipline?: string;
  citationStyle?: 'MLA (9th Edition)' | 'APA (7th Edition)';
  title: string;
  abstract: string;
  keywords: string;
  status: 'new' | 'reviewing' | 'accepted' | 'rejected';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminRecord {
  uid: string;
  email: string;
  name: string;
  createdAt?: Timestamp | null;
}

// ------------------------------------------------------------------
// Sanitization & Blueprint Boundary Helpers
// ------------------------------------------------------------------
const clamp = (value: string | undefined, max: number): string =>
  (value ?? '').trim().slice(0, max);

export function sanitizeId(raw: string, prefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
  if (cleaned.length >= 2) return cleaned;
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${stamp}-${rand}`;
}

export function serializeArticleBody(article: FullArticle): {
  contentType: ArticleContentType;
  contentText: string;
} {
  if (article.poems && article.poems.length > 0) {
    const text = article.poems
      .map((p) => `## ${p.title}\n${p.lines.join('\n')}`)
      .join('\n\n');
    return { contentType: 'poetry', contentText: clamp(text, 60000) || article.excerpt };
  }
  if (article.blocks && article.blocks.length > 0) {
    const text = article.blocks
      .map((b) => (b.type === 'heading' ? `## ${b.text}` : b.text))
      .join('\n\n');
    return { contentType: 'prose', contentText: clamp(text, 60000) || article.excerpt };
  }
  return { contentType: 'prose', contentText: clamp(article.excerpt, 60000) || article.title };
}

export function parseContentToBlocks(contentText: string): ArticleBlock[] {
  const lines = contentText.split(/\r?\n/);
  const blocks: ArticleBlock[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      blocks.push({ type: 'heading', text: line.slice(3).trim() });
    } else if (line.startsWith('# ')) {
      blocks.push({ type: 'heading', text: line.slice(2).trim() });
    } else {
      blocks.push({ type: 'paragraph', text: line });
    }
  }
  return blocks;
}

export function parseContentToPoems(contentText: string): PoemItem[] {
  const lines = contentText.split(/\r?\n/);
  const poems: PoemItem[] = [];
  let current: PoemItem | null = null;
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('## ')) {
      if (current && current.lines.length > 0) poems.push(current);
      current = { title: trimmed.slice(3).trim(), lines: [] };
    } else if (trimmed.length > 0) {
      if (!current) {
        current = { title: 'कविता', lines: [] };
      }
      current.lines.push(trimmed);
    }
  }
  if (current && current.lines.length > 0) poems.push(current);
  return poems;
}

function hydrateArticleDoc(data: Record<string, unknown>, id: string): CmsArticle {
  const contentType: ArticleContentType =
    data.contentType === 'poetry' ? 'poetry' : 'prose';
  const contentText = typeof data.contentText === 'string' ? data.contentText : '';
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.filter((k): k is string => typeof k === 'string')
    : [];

  return {
    slug: typeof data.slug === 'string' ? data.slug : id,
    category: typeof data.category === 'string' ? data.category : 'शोध आलेख',
    title: typeof data.title === 'string' ? data.title : '',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    author: typeof data.author === 'string' ? data.author : '',
    authorDesignation:
      typeof data.authorDesignation === 'string' ? data.authorDesignation : '',
    authorInstitution:
      typeof data.authorInstitution === 'string' ? data.authorInstitution : '',
    authorEmail: typeof data.authorEmail === 'string' ? data.authorEmail : undefined,
    authorPhone: typeof data.authorPhone === 'string' ? data.authorPhone : undefined,
    authorPhoto: typeof data.authorPhoto === 'string' ? data.authorPhoto : undefined,
    volumeIssue:
      typeof data.volumeIssue === 'string' ? data.volumeIssue : JOURNAL_META.volumeLabel,
    publishedDate: typeof data.publishedDate === 'string' ? data.publishedDate : '',
    readingTime: typeof data.readingTime === 'string' ? data.readingTime : '6 मिनट पाठ',
    coverImage:
      typeof data.coverImage === 'string' && data.coverImage
        ? data.coverImage
        : '/src/assets/images/cover_current_issue_1797777599976.jpg',
    coverAlt: typeof data.coverAlt === 'string' ? data.coverAlt : '',
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    keywords,
    contentType,
    contentText,
    status: data.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(data.featured),
    pdfUrl: typeof data.pdfUrl === 'string' && data.pdfUrl ? data.pdfUrl : undefined,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    isFromFirestore: true,
    blocks: contentType === 'prose' ? parseContentToBlocks(contentText) : undefined,
    poems: contentType === 'poetry' ? parseContentToPoems(contentText) : undefined,
    createdAt: (data.createdAt as Timestamp) ?? null,
    updatedAt: (data.updatedAt as Timestamp) ?? null,
  };
}

function makeSafeDocId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ------------------------------------------------------------------
// Public Reads (Quota-bounded one-time reads)
// ------------------------------------------------------------------
export async function fetchPublishedArticles(): Promise<CmsArticle[]> {
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => hydrateArticleDoc(d.data(), d.id));
  } catch (error) {
    console.warn('Could not load published articles from Firestore:', error);
    return [];
  }
}

export async function fetchIssuesFromFirestore(): Promise<JournalIssue[]> {
  const path = 'issues';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        category: (data.category as JournalIssue['category']) || 'current',
        categoryLabel: typeof data.categoryLabel === 'string' ? data.categoryLabel : 'वर्तमान अंक',
        title: typeof data.title === 'string' ? data.title : '',
        subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
        editionNote: typeof data.editionNote === 'string' ? data.editionNote : '',
        publicationCycle: typeof data.publicationCycle === 'string' ? data.publicationCycle : '',
        language: typeof data.language === 'string' ? data.language : 'हिंदी (देवनागरी यूनिकोड)',
        coverImage:
          typeof data.coverImage === 'string'
            ? data.coverImage
            : '/src/assets/images/cover_current_issue_1797777599976.jpg',
        coverAlt: typeof data.coverAlt === 'string' ? data.coverAlt : '',
        isLead: Boolean(data.isLead),
        summary: typeof data.summary === 'string' ? data.summary : '',
        focusThemes: Array.isArray(data.focusThemes)
          ? data.focusThemes.filter((t): t is string => typeof t === 'string')
          : [],
        sections: [],
        pdfUrl: typeof data.pdfUrl === 'string' && data.pdfUrl ? data.pdfUrl : undefined,
        externalUrl: typeof data.externalUrl === 'string' ? data.externalUrl : '#/articles',
      };
    });
  } catch (error) {
    console.warn('Could not load issues from Firestore:', error);
    return [];
  }
}

export async function fetchEditorialBoardFromFirestore(): Promise<CmsBoardMember[]> {
  const path = 'editorialBoard';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        role: typeof data.role === 'string' ? data.role : '',
        roleGroup: (data.roleGroup as EditorialMember['roleGroup']) || 'संपादन',
        name: typeof data.name === 'string' ? data.name : '',
        designation: typeof data.designation === 'string' ? data.designation : '',
        institution: typeof data.institution === 'string' ? data.institution : '',
        email: typeof data.email === 'string' && data.email ? data.email : undefined,
        phone: typeof data.phone === 'string' && data.phone ? data.phone : undefined,
        note: typeof data.note === 'string' && data.note ? data.note : undefined,
        photo: typeof data.photo === 'string' && data.photo ? data.photo : undefined,
        photoScale: Boolean(data.photoScale),
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 99,
        ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
        isFromFirestore: true,
      };
    });
  } catch (error) {
    console.warn('Could not load editorial board from Firestore:', error);
    return [];
  }
}

export async function fetchSiteSettings(): Promise<SiteSettingsData | null> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      fullTitle: typeof d.fullTitle === 'string' ? d.fullTitle : DEFAULT_SITE_SETTINGS.fullTitle,
      tagline: typeof d.tagline === 'string' ? d.tagline : DEFAULT_SITE_SETTINGS.tagline,
      motto: typeof d.motto === 'string' ? d.motto : DEFAULT_SITE_SETTINGS.motto,
      volumeLabel:
        typeof d.volumeLabel === 'string' ? d.volumeLabel : DEFAULT_SITE_SETTINGS.volumeLabel,
      email: typeof d.email === 'string' ? d.email : DEFAULT_SITE_SETTINGS.email,
      chiefEditorName:
        typeof d.chiefEditorName === 'string'
          ? d.chiefEditorName
          : DEFAULT_SITE_SETTINGS.chiefEditorName,
      chiefEditorPhone:
        typeof d.chiefEditorPhone === 'string'
          ? d.chiefEditorPhone
          : DEFAULT_SITE_SETTINGS.chiefEditorPhone,
      coEditorPhone:
        typeof d.coEditorPhone === 'string'
          ? d.coEditorPhone
          : DEFAULT_SITE_SETTINGS.coEditorPhone,
      addressLine1:
        typeof d.addressLine1 === 'string' ? d.addressLine1 : DEFAULT_SITE_SETTINGS.addressLine1,
      addressLine2:
        typeof d.addressLine2 === 'string' ? d.addressLine2 : DEFAULT_SITE_SETTINGS.addressLine2,
      noticeTitle:
        typeof d.noticeTitle === 'string' ? d.noticeTitle : DEFAULT_SITE_SETTINGS.noticeTitle,
      noticeText:
        typeof d.noticeText === 'string' ? d.noticeText : DEFAULT_SITE_SETTINGS.noticeText,
    };
  } catch (error) {
    console.warn('Could not load site settings from Firestore:', error);
    return null;
  }
}

// ------------------------------------------------------------------
// Public Create-Only Forms (Submissions & Contact Messages)
// ------------------------------------------------------------------
export async function submitManuscriptToFirestore(payload: {
  authorName: string;
  affiliation: string;
  email: string;
  phone: string;
  discipline: string;
  citationStyle: 'MLA (9th Edition)' | 'APA (7th Edition)';
  title: string;
  abstract: string;
  keywords: string;
}): Promise<string> {
  const id = makeSafeDocId('sub');
  const path = `submissions/${id}`;
  try {
    await setDoc(doc(db, 'submissions', id), {
      authorName: clamp(payload.authorName, 140),
      affiliation: clamp(payload.affiliation, 260),
      email: clamp(payload.email, 200),
      phone: clamp(payload.phone, 40),
      discipline: clamp(payload.discipline, 140),
      citationStyle: payload.citationStyle,
      title: clamp(payload.title, 280),
      abstract: clamp(payload.abstract, 4000),
      keywords: clamp(payload.keywords, 400),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessageToFirestore(payload: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = makeSafeDocId('msg');
  const path = `messages/${id}`;
  try {
    await setDoc(doc(db, 'messages', id), {
      name: clamp(payload.name, 140),
      email: clamp(payload.email, 200),
      phone: clamp(payload.phone, 40),
      subject: clamp(payload.subject, 200),
      message: clamp(payload.message, 4000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ------------------------------------------------------------------
// Admin Check Helper
// ------------------------------------------------------------------
export async function checkAdminDocExists(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    console.warn(`Admin doc check skipped for ${path}:`, error);
    return false;
  }
}

// ------------------------------------------------------------------
// Admin CRUD — Articles
// ------------------------------------------------------------------
export async function fetchAllArticlesAdmin(): Promise<CmsArticle[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => hydrateArticleDoc(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface ArticleInput {
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  author: string;
  authorDesignation: string;
  authorInstitution: string;
  authorEmail?: string;
  authorPhone?: string;
  authorPhoto?: string;
  volumeIssue: string;
  publishedDate: string;
  readingTime: string;
  coverImage: string;
  coverAlt: string;
  excerpt: string;
  keywords: string[];
  contentType: ArticleContentType;
  contentText: string;
  pdfUrl?: string;
  status: ArticleStatus;
  featured: boolean;
}

export async function saveArticleAdmin(
  input: ArticleInput,
  isExistingInFirestore: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('कृपया पहले एडमिन के रूप में लॉगिन करें।');
  const slug = sanitizeId(input.slug || input.title, 'article');
  const path = `articles/${slug}`;

  const cleanKeywords = input.keywords
    .map((k) => clamp(k, 40))
    .filter(Boolean)
    .slice(0, 12);

  const shared = {
    category: ARTICLE_CATEGORIES.includes(input.category as (typeof ARTICLE_CATEGORIES)[number])
      ? input.category
      : 'शोध आलेख',
    title: clamp(input.title, 260),
    subtitle: clamp(input.subtitle, 400),
    author: clamp(input.author, 140),
    authorDesignation: clamp(input.authorDesignation, 180),
    authorInstitution: clamp(input.authorInstitution, 260),
    authorEmail: clamp(input.authorEmail, 200),
    authorPhone: clamp(input.authorPhone, 40),
    authorPhoto: clamp(input.authorPhoto, 500),
    volumeIssue: clamp(input.volumeIssue, 140),
    publishedDate: clamp(input.publishedDate, 60),
    readingTime: clamp(input.readingTime || '6 मिनट पाठ', 60),
    coverImage: clamp(
      input.coverImage || '/src/assets/images/cover_current_issue_1797777599976.jpg',
      500
    ),
    coverAlt: clamp(input.coverAlt || input.title, 240),
    excerpt: clamp(input.excerpt, 600),
    keywords: cleanKeywords,
    contentType: input.contentType,
    contentText: clamp(input.contentText, 60000),
    pdfUrl: clamp(input.pdfUrl, 500),
    status: input.status,
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExistingInFirestore) {
      await updateDoc(doc(db, 'articles', slug), shared);
    } else {
      await setDoc(doc(db, 'articles', slug), {
        slug,
        ...shared,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return slug;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteArticleAdmin(slug: string): Promise<void> {
  const path = `articles/${slug}`;
  try {
    await deleteDoc(doc(db, 'articles', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Admin CRUD — Issues
// ------------------------------------------------------------------
export async function fetchAllIssuesAdmin(): Promise<CmsIssue[]> {
  const path = 'issues';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        category: (data.category as JournalIssue['category']) || 'current',
        categoryLabel: typeof data.categoryLabel === 'string' ? data.categoryLabel : 'वर्तमान अंक',
        title: typeof data.title === 'string' ? data.title : '',
        subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
        editionNote: typeof data.editionNote === 'string' ? data.editionNote : '',
        publicationCycle: typeof data.publicationCycle === 'string' ? data.publicationCycle : '',
        language: typeof data.language === 'string' ? data.language : 'हिंदी (देवनागरी यूनिकोड)',
        coverImage: typeof data.coverImage === 'string' ? data.coverImage : '',
        coverAlt: typeof data.coverAlt === 'string' ? data.coverAlt : '',
        isLead: Boolean(data.isLead),
        summary: typeof data.summary === 'string' ? data.summary : '',
        focusThemes: Array.isArray(data.focusThemes)
          ? data.focusThemes.filter((t): t is string => typeof t === 'string')
          : [],
        sections: [],
        pdfUrl: typeof data.pdfUrl === 'string' ? data.pdfUrl : '',
        externalUrl: typeof data.externalUrl === 'string' ? data.externalUrl : '#/articles',
        ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
        isFromFirestore: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveIssueAdmin(
  input: Omit<JournalIssue, 'sections'>,
  isExistingInFirestore: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('कृपया पहले एडमिन के रूप में लॉगिन करें।');
  const id = sanitizeId(input.id || input.title, 'issue');
  const path = `issues/${id}`;
  const shared = {
    category: input.category,
    categoryLabel: clamp(input.categoryLabel, 60),
    title: clamp(input.title, 220),
    subtitle: clamp(input.subtitle, 300),
    editionNote: clamp(input.editionNote, 120),
    publicationCycle: clamp(input.publicationCycle, 120),
    language: clamp(input.language || 'हिंदी (देवनागरी यूनिकोड)', 100),
    coverImage: clamp(
      input.coverImage || '/src/assets/images/cover_current_issue_1797777599976.jpg',
      500
    ),
    coverAlt: clamp(input.coverAlt || input.title, 240),
    isLead: Boolean(input.isLead),
    summary: clamp(input.summary, 1200),
    focusThemes: input.focusThemes.map((t) => clamp(t, 50)).filter(Boolean).slice(0, 10),
    pdfUrl: clamp(input.pdfUrl, 500),
    externalUrl: clamp(input.externalUrl || '#/articles', 300),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExistingInFirestore) {
      await updateDoc(doc(db, 'issues', id), shared);
    } else {
      await setDoc(doc(db, 'issues', id), {
        id,
        ...shared,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteIssueAdmin(id: string): Promise<void> {
  const path = `issues/${id}`;
  try {
    await deleteDoc(doc(db, 'issues', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Admin CRUD — Editorial Board
// ------------------------------------------------------------------
export async function saveBoardMemberAdmin(
  input: EditorialMember & { sortOrder: number },
  isExistingInFirestore: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('कृपया पहले एडमिन के रूप में लॉगिन करें।');
  const id = sanitizeId(input.id || input.name, 'member');
  const path = `editorialBoard/${id}`;
  const shared = {
    role: clamp(input.role, 120),
    roleGroup: input.roleGroup,
    name: clamp(input.name, 140),
    designation: clamp(input.designation, 180),
    institution: clamp(input.institution, 260),
    email: clamp(input.email, 200),
    phone: clamp(input.phone, 40),
    note: clamp(input.note, 400),
    photo: clamp(input.photo, 500),
    photoScale: Boolean(input.photoScale),
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 50,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExistingInFirestore) {
      await updateDoc(doc(db, 'editorialBoard', id), shared);
    } else {
      await setDoc(doc(db, 'editorialBoard', id), {
        id,
        ...shared,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteBoardMemberAdmin(id: string): Promise<void> {
  const path = `editorialBoard/${id}`;
  try {
    await deleteDoc(doc(db, 'editorialBoard', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Admin CRUD — Site Settings
// ------------------------------------------------------------------
export async function saveSiteSettingsAdmin(
  settings: SiteSettingsData,
  existsInFirestore: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('कृपया पहले एडमिन के रूप में लॉगिन करें।');
  const path = 'siteSettings/main';
  const payload = {
    fullTitle: clamp(settings.fullTitle, 120),
    tagline: clamp(settings.tagline, 220),
    motto: clamp(settings.motto, 160),
    volumeLabel: clamp(settings.volumeLabel, 160),
    email: clamp(settings.email, 200),
    chiefEditorName: clamp(settings.chiefEditorName, 120),
    chiefEditorPhone: clamp(settings.chiefEditorPhone, 40),
    coEditorPhone: clamp(settings.coEditorPhone, 40),
    addressLine1: clamp(settings.addressLine1, 200),
    addressLine2: clamp(settings.addressLine2, 200),
    noticeTitle: clamp(settings.noticeTitle, 220),
    noticeText: clamp(settings.noticeText, 600),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existsInFirestore) {
      await updateDoc(doc(db, 'siteSettings', 'main'), payload);
    } else {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...payload,
        ownerId: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

// ------------------------------------------------------------------
// Admin Inbox — Submissions & Contact Messages
// ------------------------------------------------------------------
export async function fetchSubmissionsAdmin(): Promise<SubmissionRecord[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SubmissionRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSubmissionStatusAdmin(
  id: string,
  status: SubmissionRecord['status']
): Promise<void> {
  const path = `submissions/${id}`;
  try {
    await updateDoc(doc(db, 'submissions', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubmissionAdmin(id: string): Promise<void> {
  const path = `submissions/${id}`;
  try {
    await deleteDoc(doc(db, 'submissions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMessagesAdmin(): Promise<ContactMessageRecord[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ContactMessageRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageStatusAdmin(
  id: string,
  status: ContactMessageRecord['status']
): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessageAdmin(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Admin Users Registry
// ------------------------------------------------------------------
export async function fetchAdminsList(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      uid: d.id,
      email: typeof d.data().email === 'string' ? d.data().email : '',
      name: typeof d.data().name === 'string' ? d.data().name : '',
      createdAt: (d.data().createdAt as Timestamp) ?? null,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminUser(uid: string, email: string, name: string): Promise<void> {
  const cleanUid = sanitizeId(uid, 'admin');
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: clamp(email, 200),
      name: clamp(name, 120),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// One-time Admin Seed Helper (sync local authentic site data -> Firestore)
// ------------------------------------------------------------------
export async function seedExistingSiteDataToFirestore(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('कृपया पहले एडमिन लॉगिन करें।');
  let count = 0;

  for (const art of FULL_ARTICLES) {
    const existingSnap = await getDoc(doc(db, 'articles', art.slug));
    if (!existingSnap.exists()) {
      const { contentType, contentText } = serializeArticleBody(art);
      await saveArticleAdmin(
        {
          slug: art.slug,
          category: art.category,
          title: art.title,
          subtitle: art.subtitle,
          author: art.author,
          authorDesignation: art.authorDesignation,
          authorInstitution: art.authorInstitution,
          authorEmail: art.authorEmail,
          authorPhone: art.authorPhone,
          authorPhoto: art.authorPhoto,
          volumeIssue: art.volumeIssue,
          publishedDate: art.publishedDate,
          readingTime: art.readingTime,
          coverImage: art.coverImage,
          coverAlt: art.coverAlt,
          excerpt: art.excerpt,
          keywords: art.keywords,
          contentType,
          contentText,
          pdfUrl: art.pdfUrl,
          status: 'published',
          featured: true,
        },
        false
      );
      count++;
    }
  }

  for (const issue of JOURNAL_ISSUES) {
    const existingSnap = await getDoc(doc(db, 'issues', issue.id));
    if (!existingSnap.exists()) {
      await saveIssueAdmin(issue, false);
      count++;
    }
  }

  for (let i = 0; i < EDITORIAL_BOARD.length; i++) {
    const member = EDITORIAL_BOARD[i];
    const existingSnap = await getDoc(doc(db, 'editorialBoard', member.id));
    if (!existingSnap.exists()) {
      await saveBoardMemberAdmin({ ...member, sortOrder: (i + 1) * 10 }, false);
      count++;
    }
  }

  const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
  if (!settingsSnap.exists()) {
    await saveSiteSettingsAdmin(DEFAULT_SITE_SETTINGS, false);
    count++;
  }

  return count;
}

// Re-export addDoc reference to keep lint clean if needed later
export { addDoc };
