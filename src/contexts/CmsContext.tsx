import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, BOOTSTRAP_ADMIN_EMAIL, googleProvider } from '../firebase';
import { FULL_ARTICLES, type FullArticle } from '../data/articlesData';
import {
  EDITORIAL_BOARD,
  JOURNAL_ISSUES,
  type EditorialMember,
  type JournalIssue,
} from '../data/journalData';
import {
  checkAdminDocExists,
  DEFAULT_SITE_SETTINGS,
  fetchEditorialBoardFromFirestore,
  fetchIssuesFromFirestore,
  fetchPublishedArticles,
  fetchSiteSettings,
  type SiteSettingsData,
} from '../services/cmsService';

interface CmsContextValue {
  // Auth
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  // Live merged public site content
  articles: FullArticle[];
  issues: JournalIssue[];
  editorialBoard: EditorialMember[];
  settings: SiteSettingsData;
  hasFirestoreSettings: boolean;
  refreshPublicData: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function mergeArticles(remote: FullArticle[]): FullArticle[] {
  if (remote.length === 0) return FULL_ARTICLES;
  const remoteMap = new Map(remote.map((a) => [a.slug, a]));
  const result: FullArticle[] = [...remote];
  for (const local of FULL_ARTICLES) {
    if (!remoteMap.has(local.slug)) {
      result.push(local);
    }
  }
  return result;
}

function mergeIssues(remote: JournalIssue[]): JournalIssue[] {
  if (remote.length === 0) return JOURNAL_ISSUES;
  const remoteMap = new Map(remote.map((i) => [i.id, i]));
  const merged = remote.map((r) => {
    const localMatch = JOURNAL_ISSUES.find((l) => l.id === r.id);
    return {
      ...r,
      sections: r.sections.length > 0 ? r.sections : localMatch?.sections || [],
    };
  });
  for (const local of JOURNAL_ISSUES) {
    if (!remoteMap.has(local.id)) {
      merged.push(local);
    }
  }
  return merged;
}

function mergeBoard(remote: EditorialMember[]): EditorialMember[] {
  if (remote.length === 0) return EDITORIAL_BOARD;
  const normalizedRemote = remote.map((m) =>
    m.photo === '/src/assets/images/board_vipin_bankhede.jpg'
      ? { ...m, photo: '/assets/aistudio/image_ffb316ca.png' }
      : m
  );
  const remoteMap = new Map(normalizedRemote.map((m) => [m.id, m]));
  const result: EditorialMember[] = [...normalizedRemote];
  for (const local of EDITORIAL_BOARD) {
    if (!remoteMap.has(local.id)) {
      result.push(local);
    }
  }
  return result;
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const [remoteArticles, setRemoteArticles] = useState<FullArticle[]>([]);
  const [remoteIssues, setRemoteIssues] = useState<JournalIssue[]>([]);
  const [remoteBoard, setRemoteBoard] = useState<EditorialMember[]>([]);
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [hasFirestoreSettings, setHasFirestoreSettings] = useState(false);

  const refreshPublicData = useCallback(async () => {
    const [arts, iss, brd, sett] = await Promise.all([
      fetchPublishedArticles(),
      fetchIssuesFromFirestore(),
      fetchEditorialBoardFromFirestore(),
      fetchSiteSettings(),
    ]);
    setRemoteArticles(arts);
    setRemoteIssues(iss);
    setRemoteBoard(brd);
    if (sett) {
      setSettings(sett);
      setHasFirestoreSettings(true);
    } else {
      setHasFirestoreSettings(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAdminCheckLoading(false);
        return;
      }

      if (nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
        setAdminCheckLoading(false);
        return;
      }

      setAdminCheckLoading(true);
      const exists = await checkAdminDocExists(nextUser.uid);
      setIsAdmin(exists);
      setAdminCheckLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void refreshPublicData();
  }, [authReady, refreshPublicData]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value = useMemo<CmsContextValue>(
    () => ({
      authReady,
      user,
      isAdmin,
      adminCheckLoading,
      signInWithGoogle,
      signOutUser,
      articles: mergeArticles(remoteArticles),
      issues: mergeIssues(remoteIssues),
      editorialBoard: mergeBoard(remoteBoard),
      settings,
      hasFirestoreSettings,
      refreshPublicData,
    }),
    [
      authReady,
      user,
      isAdmin,
      adminCheckLoading,
      signInWithGoogle,
      signOutUser,
      remoteArticles,
      remoteIssues,
      remoteBoard,
      settings,
      hasFirestoreSettings,
      refreshPublicData,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}
