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
  DEFAULT_PORTFOLIO_CONTENT,
  type PortfolioContent,
} from '../data/portfolioData';

const STORAGE_KEY = 'vaishnavi_portfolio_content_v1';

interface PortfolioContentContextValue {
  content: PortfolioContent;
  updateContent: (updater: (prev: PortfolioContent) => PortfolioContent) => void;
  resetContent: () => void;
  exportContentJson: () => void;
  importContentJson: (rawJson: string) => { ok: boolean; error?: string };
  editorOpen: boolean;
  setEditorOpen: (open: boolean) => void;
  hasCustomChanges: boolean;
  storageWarning: string | null;
  clearStorageWarning: () => void;
}

const PortfolioContentContext = createContext<PortfolioContentContextValue | null>(null);

function isSafeImageSrc(val: unknown): val is string {
  if (typeof val !== 'string' || !val.trim()) return false;
  const trimmed = val.trim();
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

function mergeWithDefaults(parsed: Partial<PortfolioContent>): PortfolioContent {
  const def = DEFAULT_PORTFOLIO_CONTENT;
  const images = parsed.images ?? def.images;
  const prevDefaultBoards = [
    '/src/assets/images/vaishnavi_kanban_planning_1798211481761.jpg',
    '/src/assets/images/vaishnavi_explaining_team_1798212297251.jpg',
  ];
  const resolvedStrategyBoard =
    isSafeImageSrc(images.strategyBoard) && !prevDefaultBoards.includes(images.strategyBoard)
      ? images.strategyBoard
      : def.images.strategyBoard;
  return {
    images: {
      portrait: isSafeImageSrc(images.portrait) ? images.portrait : def.images.portrait,
      editorialDesk: isSafeImageSrc(images.editorialDesk)
        ? images.editorialDesk
        : def.images.editorialDesk,
      strategyBoard: resolvedStrategyBoard,
      architectureLight: isSafeImageSrc(images.architectureLight)
        ? images.architectureLight
        : def.images.architectureLight,
    },
    profile: {
      ...def.profile,
      ...(parsed.profile ?? {}),
      descriptors: Array.isArray(parsed.profile?.descriptors)
        ? parsed.profile.descriptors
        : def.profile.descriptors,
    },
    story: {
      ...def.story,
      ...(parsed.story ?? {}),
      paragraphs:
        Array.isArray(parsed.story?.paragraphs) && parsed.story.paragraphs.length > 0
          ? parsed.story.paragraphs
          : def.story.paragraphs,
    },
    thinkingTitle:
      typeof parsed.thinkingTitle === 'string' && parsed.thinkingTitle.trim()
        ? parsed.thinkingTitle
        : def.thinkingTitle,
    thinkingPrinciples:
      Array.isArray(parsed.thinkingPrinciples) &&
      parsed.thinkingPrinciples.length === def.thinkingPrinciples.length
        ? parsed.thinkingPrinciples
        : def.thinkingPrinciples,
    workingStyle:
      Array.isArray(parsed.workingStyle) && parsed.workingStyle.length === def.workingStyle.length
        ? parsed.workingStyle
        : def.workingStyle,
    teamValues:
      Array.isArray(parsed.teamValues) && parsed.teamValues.length === def.teamValues.length
        ? parsed.teamValues
        : def.teamValues,
    evolutionStages:
      Array.isArray(parsed.evolutionStages) &&
      parsed.evolutionStages.length === def.evolutionStages.length
        ? parsed.evolutionStages
        : def.evolutionStages,
    experiences:
      Array.isArray(parsed.experiences) && parsed.experiences.length === def.experiences.length
        ? parsed.experiences
        : def.experiences,
    capabilityGroups:
      Array.isArray(parsed.capabilityGroups) &&
      parsed.capabilityGroups.length === def.capabilityGroups.length
        ? parsed.capabilityGroups
        : def.capabilityGroups,
    education:
      Array.isArray(parsed.education) && parsed.education.length === def.education.length
        ? parsed.education
        : def.education,
    focusAreas:
      Array.isArray(parsed.focusAreas) && parsed.focusAreas.length > 0
        ? parsed.focusAreas
        : def.focusAreas,
    contact: {
      ...def.contact,
      ...(parsed.contact ?? {}),
    },
  };
}

function loadInitialContent(): PortfolioContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_CONTENT;
    const parsed = JSON.parse(raw) as Partial<PortfolioContent>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PORTFOLIO_CONTENT;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_PORTFOLIO_CONTENT;
  }
}

export function PortfolioContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(loadInitialContent);
  const [editorOpen, setEditorOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const hasCustomChanges = useMemo(() => {
    try {
      return JSON.stringify(content) !== JSON.stringify(DEFAULT_PORTFOLIO_CONTENT);
    } catch {
      return false;
    }
  }, [content]);

  useEffect(() => {
    try {
      if (!hasCustomChanges) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      }
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Browser storage is full — your latest change is visible now, but use Export JSON or a smaller photo to keep it after reload.'
      );
    }
  }, [content, hasCustomChanges]);

  const updateContent = useCallback(
    (updater: (prev: PortfolioContent) => PortfolioContent) => {
      setContent((prev) => updater(prev));
    },
    []
  );

  const resetContent = useCallback(() => {
    setContent(DEFAULT_PORTFOLIO_CONTENT);
    setStorageWarning(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const exportContentJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vaishnavi_portfolio_content.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [content]);

  const importContentJson = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PortfolioContent>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'That file does not contain valid portfolio JSON.' };
      }
      setContent(mergeWithDefaults(parsed));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not read that JSON file.' };
    }
  }, []);

  const clearStorageWarning = useCallback(() => setStorageWarning(null), []);

  const value = useMemo(
    () => ({
      content,
      updateContent,
      resetContent,
      exportContentJson,
      importContentJson,
      editorOpen,
      setEditorOpen,
      hasCustomChanges,
      storageWarning,
      clearStorageWarning,
    }),
    [
      content,
      updateContent,
      resetContent,
      exportContentJson,
      importContentJson,
      editorOpen,
      hasCustomChanges,
      storageWarning,
      clearStorageWarning,
    ]
  );

  return (
    <PortfolioContentContext.Provider value={value}>
      {children}
    </PortfolioContentContext.Provider>
  );
}

export function usePortfolioContent() {
  const ctx = useContext(PortfolioContentContext);
  if (!ctx) {
    throw new Error('usePortfolioContent must be used inside PortfolioContentProvider');
  }
  return ctx;
}
