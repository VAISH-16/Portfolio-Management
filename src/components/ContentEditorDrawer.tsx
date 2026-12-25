import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  ImagePlus,
  PencilLine,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  type PortfolioImages,
} from '../data/portfolioData';

type EditorTab = 'profile' | 'story' | 'thinking' | 'journey' | 'skills' | 'photos';

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'story', label: 'Story' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'journey', label: 'Journey' },
  { id: 'skills', label: 'Skills' },
  { id: 'photos', label: 'Photos' },
];

const IMAGE_SLOTS: { key: keyof PortfolioImages; label: string; hint: string }[] = [
  {
    key: 'portrait',
    label: 'Hero Portrait Cutout',
    hint: 'Transparent PNG or portrait shown in the opening hero foreground.',
  },
  {
    key: 'editorialDesk',
    label: 'Story Working Photo',
    hint: 'Shown beside your Identity & Philosophy story.',
  },
  {
    key: 'strategyBoard',
    label: 'Team Presentation Photo',
    hint: 'Shown beside your Working Style principles (explaining your idea to the team).',
  },
  {
    key: 'architectureLight',
    label: 'Systems Collaboration Photo',
    hint: 'Shown inside the Next Chapter band under Capabilities & Education.',
  },
];

function isValidImageInput(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  return (
    v.startsWith('/') ||
    v.startsWith('https://') ||
    v.startsWith('http://') ||
    v.startsWith('data:image/')
  );
}

/**
 * Downscales large uploaded photos to stay comfortably under browser localStorage limits.
 */
function readCompressedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }
      // Keep PNG cutouts with transparency intact if already compact
      if (file.type === 'image/png' && file.size < 900_000) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size < 650_000) {
          resolve(result);
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outType, 0.84));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#DFC89D] mb-1.5"
    >
      {children}
    </label>
  );
}

const inputCls =
  'w-full bg-[#291923] border border-[#C5A46D]/28 focus:border-[#DFC89D] px-3 py-2 text-[13px] text-[#F7F1E9] placeholder:text-[#B7A99B]/45 outline-none transition-colors';

const textareaCls = `${inputCls} resize-y leading-relaxed`;

export function ContentEditorDrawer() {
  const {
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
  } = usePortfolioContent();

  const [tab, setTab] = useState<EditorTab>('profile');
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && editorOpen) setEditorOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editorOpen, setEditorOpen]);

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handlePhotoUpload = async (
    key: keyof PortfolioImages,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showTempNotice('Please select a valid image file.');
      return;
    }
    try {
      const dataUrl = await readCompressedImage(file);
      updateContent((prev) => ({
        ...prev,
        images: { ...prev.images, [key]: dataUrl },
      }));
      showTempNotice('Photo updated in live preview.');
    } catch {
      showTempNotice('Unable to load that image file.');
    }
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importContentJson(text);
      if (res.ok) showTempNotice('Imported saved content.');
      else showTempNotice(res.error ?? 'Import failed.');
    } catch {
      showTempNotice('Could not read that file.');
    }
  };

  return (
    <>
      {/* Discreet floating preview editor toggle (keeps navbar strictly untouched) */}
      <button
        type="button"
        onClick={() => setEditorOpen(!editorOpen)}
        aria-expanded={editorOpen}
        aria-controls="portfolio-content-editor"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 bg-[#291923] text-[#F7F1E9] border border-[#C5A46D]/60 hover:border-[#DFC89D] hover:bg-[#3A1E2D] shadow-[0_12px_32px_rgba(12,5,10,0.48)] transition-colors cursor-pointer text-[11px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
      >
        <PencilLine className="w-3.5 h-3.5 text-[#DFC89D]" aria-hidden="true" />
        <span>Edit Content</span>
        {hasCustomChanges && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#DFC89D]"
            title="Unsaved or customised edits active"
            aria-label="Custom changes active"
          />
        )}
      </button>

      <AnimatePresence>
        {editorOpen && (
          <>
            {/* Subtle non-blur scrim so WebGL scenes stay crisp */}
            <motion.div
              key="editor-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setEditorOpen(false)}
              className="fixed inset-0 z-[65] bg-[#12080E]/50"
              aria-hidden="true"
            />

            <motion.aside
              id="portfolio-content-editor"
              role="dialog"
              aria-modal="true"
              aria-label="Live Portfolio Content Editor"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-[70] w-full max-w-[448px] bg-[#1E1119] text-[#F7F1E9] border-l border-[#C5A46D]/30 shadow-[-24px_0_64px_rgba(10,4,8,0.68)] flex flex-col"
            >
              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-[#C5A46D]/22 flex items-start justify-between gap-4 shrink-0">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C5A46D]">
                    Preview Editor
                  </p>
                  <h2 className="font-serif text-[24px] leading-tight text-[#F7F1E9] mt-0.5">
                    Edit Portfolio Content
                  </h2>
                  <p className="text-[11.5px] text-[#B7A99B] mt-0.5">
                    Changes update live and save in this browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close content editor"
                  className="p-2 text-[#B7A99B] hover:text-[#F7F1E9] border border-transparent hover:border-[#C5A46D]/30 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Section Tabs */}
              <div
                className="px-4 py-2.5 border-b border-[#C5A46D]/18 flex flex-wrap gap-1.5 shrink-0 bg-[#180D14]"
                role="tablist"
                aria-label="Content sections"
              >
                {TABS.map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setTab(t.id);
                        setConfirmReset(false);
                      }}
                      className={`px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C5A46D] text-[#291923]'
                          : 'text-[#E6DDD1]/80 hover:text-[#F7F1E9] bg-[#291923]/70'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Notices / Storage Warning */}
              {(storageWarning || notice) && (
                <div className="px-5 py-2.5 bg-[#3A1B29] border-b border-[#C5A46D]/28 flex items-center justify-between gap-3 text-[11.5px] text-[#DFC89D] shrink-0">
                  <span>{storageWarning ?? notice}</span>
                  {storageWarning && (
                    <button
                      type="button"
                      onClick={clearStorageWarning}
                      className="text-[#F7F1E9] hover:text-[#DFC89D] cursor-pointer text-[10px] uppercase tracking-wider shrink-0"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              )}

              {/* Scrollable Editor Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                {tab === 'profile' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel htmlFor="ed-name">Full Name</FieldLabel>
                        <input
                          id="ed-name"
                          type="text"
                          value={content.profile.name}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, name: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-role">Role Title</FieldLabel>
                        <input
                          id="ed-role"
                          type="text"
                          value={content.profile.role}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, role: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-hero-label">Hero Kicker</FieldLabel>
                      <input
                        id="ed-hero-label"
                        type="text"
                        value={content.profile.heroLabel}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, heroLabel: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-hero-headline">Hero Headline</FieldLabel>
                      <input
                        id="ed-hero-headline"
                        type="text"
                        value={content.profile.heroHeadline}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, heroHeadline: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-hero-copy">Hero Intro Paragraph</FieldLabel>
                      <textarea
                        id="ed-hero-copy"
                        rows={3}
                        value={content.profile.heroCopy}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, heroCopy: e.target.value },
                          }))
                        }
                        className={textareaCls}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-tagline">Tagline</FieldLabel>
                      <input
                        id="ed-tagline"
                        type="text"
                        value={content.profile.tagline}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, tagline: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-descriptors">
                        Role Descriptors (comma-separated)
                      </FieldLabel>
                      <input
                        id="ed-descriptors"
                        type="text"
                        value={content.profile.descriptors.join(', ')}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: {
                              ...prev.profile,
                              descriptors: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="ed-diff">Differentiator Quote</FieldLabel>
                      <textarea
                        id="ed-diff"
                        rows={2}
                        value={content.profile.differentiator}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, differentiator: e.target.value },
                          }))
                        }
                        className={textareaCls}
                      />
                    </div>

                    <div className="pt-4 border-t border-[#C5A46D]/18 space-y-3">
                      <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#C5A46D]">
                        Contact &amp; Footer
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <FieldLabel htmlFor="ed-email">Email</FieldLabel>
                          <input
                            id="ed-email"
                            type="email"
                            value={content.profile.email}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                profile: { ...prev.profile, email: e.target.value },
                              }))
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor="ed-phone">Phone</FieldLabel>
                          <input
                            id="ed-phone"
                            type="text"
                            value={content.profile.phone}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                profile: { ...prev.profile, phone: e.target.value },
                              }))
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-location">Location</FieldLabel>
                        <input
                          id="ed-location"
                          type="text"
                          value={content.profile.location}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, location: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-linkedin">LinkedIn URL</FieldLabel>
                        <input
                          id="ed-linkedin"
                          type="url"
                          value={content.profile.linkedin}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, linkedin: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-website">Website URL</FieldLabel>
                        <input
                          id="ed-website"
                          type="url"
                          value={content.profile.website}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              profile: { ...prev.profile, website: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-contact-title">Contact Headline</FieldLabel>
                        <input
                          id="ed-contact-title"
                          type="text"
                          value={content.contact.sectionTitle}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, sectionTitle: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-contact-intro">Contact Intro</FieldLabel>
                        <textarea
                          id="ed-contact-intro"
                          rows={2}
                          value={content.contact.intro}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, intro: e.target.value },
                            }))
                          }
                          className={textareaCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="ed-footer-closing">Footer Closing Line</FieldLabel>
                        <input
                          id="ed-footer-closing"
                          type="text"
                          value={content.contact.footerClosing}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, footerClosing: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </>
                )}

                {tab === 'story' && (
                  <>
                    <div>
                      <FieldLabel htmlFor="ed-story-title">Section Headline</FieldLabel>
                      <input
                        id="ed-story-title"
                        type="text"
                        value={content.story.sectionTitle}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            story: { ...prev.story, sectionTitle: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    {content.story.paragraphs.map((para, idx) => (
                      <div key={idx}>
                        <FieldLabel htmlFor={`ed-story-p-${idx}`}>
                          {`Story Paragraph ${idx + 1}`}
                        </FieldLabel>
                        <textarea
                          id={`ed-story-p-${idx}`}
                          rows={4}
                          value={para}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.story.paragraphs];
                              next[idx] = e.target.value;
                              return { ...prev, story: { ...prev.story, paragraphs: next } };
                            })
                          }
                          className={textareaCls}
                        />
                      </div>
                    ))}

                    <div className="pt-4 border-t border-[#C5A46D]/18 space-y-4">
                      <div>
                        <FieldLabel htmlFor="ed-style-head">Working Style Headline</FieldLabel>
                        <input
                          id="ed-style-head"
                          type="text"
                          value={content.story.styleHeadline}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              story: { ...prev.story, styleHeadline: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      {content.workingStyle.map((item, idx) => (
                        <div
                          key={item.number}
                          className="p-3 bg-[#180D14] border border-[#C5A46D]/18 space-y-2"
                        >
                          <FieldLabel>{`Working Style ${item.number}`}</FieldLabel>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.workingStyle];
                                next[idx] = { ...next[idx], title: e.target.value };
                                return { ...prev, workingStyle: next };
                              })
                            }
                            className={inputCls}
                          />
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.workingStyle];
                                next[idx] = { ...next[idx], description: e.target.value };
                                return { ...prev, workingStyle: next };
                              })
                            }
                            className={textareaCls}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-[#C5A46D]/18 space-y-3">
                      <div>
                        <FieldLabel htmlFor="ed-values-head">Team Values Headline</FieldLabel>
                        <input
                          id="ed-values-head"
                          type="text"
                          value={content.story.valuesHeadline}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              story: { ...prev.story, valuesHeadline: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      {content.teamValues.map((tv, idx) => (
                        <div key={idx} className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            aria-label={`Value ${idx + 1} primary`}
                            value={tv.primary}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.teamValues];
                                next[idx] = { ...next[idx], primary: e.target.value };
                                return { ...prev, teamValues: next };
                              })
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            aria-label={`Value ${idx + 1} over`}
                            value={tv.over}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.teamValues];
                                next[idx] = { ...next[idx], over: e.target.value };
                                return { ...prev, teamValues: next };
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {tab === 'thinking' && (
                  <>
                    <div>
                      <FieldLabel htmlFor="ed-think-title">Section Headline</FieldLabel>
                      <input
                        id="ed-think-title"
                        type="text"
                        value={content.thinkingTitle}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            thinkingTitle: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    {content.thinkingPrinciples.map((p, idx) => (
                      <div
                        key={p.number}
                        className="p-3 bg-[#180D14] border border-[#C5A46D]/18 space-y-2"
                      >
                        <FieldLabel>{`Principle ${p.number}`}</FieldLabel>
                        <input
                          type="text"
                          value={p.title}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.thinkingPrinciples];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...prev, thinkingPrinciples: next };
                            })
                          }
                          className={inputCls}
                        />
                        <textarea
                          rows={2}
                          value={p.description}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.thinkingPrinciples];
                              next[idx] = { ...next[idx], description: e.target.value };
                              return { ...prev, thinkingPrinciples: next };
                            })
                          }
                          className={textareaCls}
                        />
                      </div>
                    ))}
                  </>
                )}

                {tab === 'journey' && (
                  <>
                    <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#C5A46D]">
                      Experience Roles (4)
                    </p>
                    {content.experiences.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className="p-3.5 bg-[#180D14] border border-[#C5A46D]/20 space-y-2.5"
                      >
                        <FieldLabel>{`Role ${idx + 1}`}</FieldLabel>
                        <input
                          type="text"
                          value={exp.role}
                          placeholder="Role title"
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.experiences];
                              next[idx] = { ...next[idx], role: e.target.value };
                              return { ...prev, experiences: next };
                            })
                          }
                          className={inputCls}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={exp.company}
                            placeholder="Company"
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.experiences];
                                next[idx] = { ...next[idx], company: e.target.value };
                                return { ...prev, experiences: next };
                              })
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            value={exp.period}
                            placeholder="Period"
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.experiences];
                                next[idx] = { ...next[idx], period: e.target.value };
                                return { ...prev, experiences: next };
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                        <FieldLabel>Highlights (one per line)</FieldLabel>
                        <textarea
                          rows={4}
                          value={exp.highlights.join('\n')}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.experiences];
                              next[idx] = {
                                ...next[idx],
                                highlights: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              };
                              return { ...prev, experiences: next };
                            })
                          }
                          className={textareaCls}
                        />
                        <FieldLabel>Technologies (comma-separated)</FieldLabel>
                        <input
                          type="text"
                          value={(exp.technologies ?? []).join(', ')}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.experiences];
                              const techs = e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean);
                              next[idx] = {
                                ...next[idx],
                                technologies: techs.length > 0 ? techs : undefined,
                              };
                              return { ...prev, experiences: next };
                            })
                          }
                          className={inputCls}
                        />
                        <FieldLabel>Scope Note</FieldLabel>
                        <input
                          type="text"
                          value={exp.scopeNote}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.experiences];
                              next[idx] = { ...next[idx], scopeNote: e.target.value };
                              return { ...prev, experiences: next };
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    ))}

                    <div className="pt-4 border-t border-[#C5A46D]/18 space-y-3">
                      <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#C5A46D]">
                        Evolution Stages (4)
                      </p>
                      {content.evolutionStages.map((stage, idx) => (
                        <div
                          key={stage.index}
                          className="p-3 bg-[#180D14] border border-[#C5A46D]/18 space-y-2"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={stage.label}
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.evolutionStages];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  return { ...prev, evolutionStages: next };
                                })
                              }
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={stage.period}
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.evolutionStages];
                                  next[idx] = { ...next[idx], period: e.target.value };
                                  return { ...prev, evolutionStages: next };
                                })
                              }
                              className={inputCls}
                            />
                          </div>
                          <input
                            type="text"
                            value={stage.headline}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.evolutionStages];
                                next[idx] = { ...next[idx], headline: e.target.value };
                                return { ...prev, evolutionStages: next };
                              })
                            }
                            className={inputCls}
                          />
                          <textarea
                            rows={2}
                            value={stage.contribution}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.evolutionStages];
                                next[idx] = { ...next[idx], contribution: e.target.value };
                                return { ...prev, evolutionStages: next };
                              })
                            }
                            className={textareaCls}
                          />
                          <textarea
                            rows={2}
                            value={stage.perspective}
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.evolutionStages];
                                next[idx] = { ...next[idx], perspective: e.target.value };
                                return { ...prev, evolutionStages: next };
                              })
                            }
                            className={textareaCls}
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {tab === 'skills' && (
                  <>
                    <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#C5A46D]">
                      Capability Domains (5)
                    </p>
                    {content.capabilityGroups.map((grp, idx) => (
                      <div
                        key={grp.id}
                        className="p-3 bg-[#180D14] border border-[#C5A46D]/18 space-y-2"
                      >
                        <input
                          type="text"
                          value={grp.title}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.capabilityGroups];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...prev, capabilityGroups: next };
                            })
                          }
                          className={inputCls}
                        />
                        <textarea
                          rows={2}
                          value={grp.summary}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.capabilityGroups];
                              next[idx] = { ...next[idx], summary: e.target.value };
                              return { ...prev, capabilityGroups: next };
                            })
                          }
                          className={textareaCls}
                        />
                        <FieldLabel>Skills (comma-separated)</FieldLabel>
                        <input
                          type="text"
                          value={grp.items.join(', ')}
                          onChange={(e) =>
                            updateContent((prev) => {
                              const next = [...prev.capabilityGroups];
                              next[idx] = {
                                ...next[idx],
                                items: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                              return { ...prev, capabilityGroups: next };
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    ))}

                    <div className="pt-4 border-t border-[#C5A46D]/18 space-y-3">
                      <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#C5A46D]">
                        Education
                      </p>
                      {content.education.map((edu, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-[#180D14] border border-[#C5A46D]/18 space-y-2"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={edu.degree}
                              placeholder="Degree"
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.education];
                                  next[idx] = { ...next[idx], degree: e.target.value };
                                  return { ...prev, education: next };
                                })
                              }
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={edu.specialization}
                              placeholder="Specialization"
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.education];
                                  next[idx] = { ...next[idx], specialization: e.target.value };
                                  return { ...prev, education: next };
                                })
                              }
                              className={inputCls}
                            />
                          </div>
                          <input
                            type="text"
                            value={edu.institution}
                            placeholder="Institution"
                            onChange={(e) =>
                              updateContent((prev) => {
                                const next = [...prev.education];
                                next[idx] = { ...next[idx], institution: e.target.value };
                                return { ...prev, education: next };
                              })
                            }
                            className={inputCls}
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={edu.period}
                              placeholder="Period"
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.education];
                                  next[idx] = { ...next[idx], period: e.target.value };
                                  return { ...prev, education: next };
                                })
                              }
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={edu.detail ?? ''}
                              placeholder="Optional detail (e.g. CGPA)"
                              onChange={(e) =>
                                updateContent((prev) => {
                                  const next = [...prev.education];
                                  next[idx] = {
                                    ...next[idx],
                                    detail: e.target.value || undefined,
                                  };
                                  return { ...prev, education: next };
                                })
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-[#C5A46D]/18">
                      <FieldLabel htmlFor="ed-focus">
                        Next Chapter Focus Areas (comma-separated)
                      </FieldLabel>
                      <input
                        id="ed-focus"
                        type="text"
                        value={content.focusAreas.join(', ')}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            focusAreas: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </>
                )}

                {tab === 'photos' && (
                  <div className="space-y-4">
                    {IMAGE_SLOTS.map((slot) => {
                      const currentSrc = content.images[slot.key];
                      const isDefault =
                        currentSrc === DEFAULT_PORTFOLIO_CONTENT.images[slot.key];
                      return (
                        <div
                          key={slot.key}
                          className="p-3.5 bg-[#180D14] border border-[#C5A46D]/20 space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-20 h-20 bg-[#291923] border border-[#C5A46D]/25 shrink-0 overflow-hidden flex items-center justify-center">
                              <img
                                src={currentSrc}
                                alt={slot.label}
                                className={`w-full h-full ${
                                  slot.key === 'portrait' ? 'object-contain' : 'object-cover'
                                }`}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[12px] font-semibold text-[#F7F1E9]">
                                {slot.label}
                              </p>
                              <p className="text-[11px] text-[#B7A99B] leading-snug mt-0.5">
                                {slot.hint}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#481C2B] hover:bg-[#5E2438] text-[#F7F1E9] border border-[#C5A46D]/35 text-[10.5px] uppercase tracking-[0.12em] cursor-pointer transition-colors">
                                  <ImagePlus className="w-3 h-3 text-[#DFC89D]" />
                                  <span>Upload</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(e) => handlePhotoUpload(slot.key, e)}
                                  />
                                </label>
                                {!isDefault && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateContent((prev) => ({
                                        ...prev,
                                        images: {
                                          ...prev.images,
                                          [slot.key]: DEFAULT_PORTFOLIO_CONTENT.images[slot.key],
                                        },
                                      }))
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C5A46D]/28 text-[#B7A99B] hover:text-[#F7F1E9] text-[10.5px] uppercase tracking-[0.12em] cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Default</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          <div>
                            <FieldLabel>Or paste image URL</FieldLabel>
                            <input
                              type="text"
                              value={currentSrc.startsWith('data:') ? '' : currentSrc}
                              placeholder={
                                currentSrc.startsWith('data:')
                                  ? 'Custom uploaded image active'
                                  : 'https://... or /assets/...'
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                if (isValidImageInput(val)) {
                                  updateContent((prev) => ({
                                    ...prev,
                                    images: { ...prev.images, [slot.key]: val.trim() },
                                  }));
                                }
                              }}
                              className={inputCls}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="px-5 py-3.5 border-t border-[#C5A46D]/22 bg-[#180D14] flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      exportContentJson();
                      showTempNotice('Exported vaishnavi_portfolio_content.json');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#C5A46D]/35 text-[#E6DDD1] hover:text-[#DFC89D] hover:border-[#DFC89D] text-[10.5px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Export</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#C5A46D]/35 text-[#E6DDD1] hover:text-[#DFC89D] hover:border-[#DFC89D] text-[10.5px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Import</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={handleImportJson}
                  />

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      disabled={!hasCustomChanges}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[#B7A99B] hover:text-[#F5C5B8] disabled:opacity-35 disabled:cursor-not-allowed text-[10.5px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        resetContent();
                        setConfirmReset(false);
                        showTempNotice('Restored default portfolio content.');
                      }}
                      className="px-2.5 py-1.5 bg-[#6E2A3A] text-[#F7F1E9] border border-[#F5C5B8]/40 text-[10.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-1.5 bg-[#C5A46D] text-[#291923] hover:bg-[#DFC89D] text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
