import {
  BookOpen,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  GraduationCap,
  LogOut,
  Printer,
  Search,
  Sliders,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  BEGINNER_GUIDE_CATEGORIES,
  BEGINNER_GUIDE_META,
  BEGINNER_GUIDE_TOPICS,
  filterBeginnerGuideTopics,
  renderBeginnerGuideHtml,
  renderBeginnerGuideMarkdown,
  type BeginnerGuideTopic,
} from '../../lib/beginnerGuide';
import {
  PROJECT_REPORT_META,
  PROJECT_REPORT_SECTIONS,
  renderFinalReportHtml,
  renderFinalReportMarkdown,
} from '../../lib/projectReport';

type DocumentMode = 'report' | 'beginner';

interface DriveUserSummary {
  email: string | null;
  displayName: string | null;
}

interface UploadedDriveFile {
  id: string;
  name: string;
  webViewLink?: string;
  mimeType?: string;
}

export function ProjectReportPanel() {
  const [docMode, setDocMode] = useState<DocumentMode>('report');
  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  // Beginner guide filter state
  const [guideQuery, setGuideQuery] = useState('');
  const [guideCategory, setGuideCategory] = useState<BeginnerGuideTopic['category'] | 'All'>('All');

  // Google Drive is imported only after an explicit sign-in click; OAuth tokens stay in memory.
  const [needsAuth, setNeedsAuth] = useState(true);
  const [driveUser, setDriveUser] = useState<DriveUserSummary | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [showUploadConfirmModal, setShowUploadConfirmModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedDriveFile | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const filteredTopics = useMemo(
    () => filterBeginnerGuideTopics(guideQuery, guideCategory),
    [guideQuery, guideCategory],
  );

  const activeTitle =
    docMode === 'beginner' ? BEGINNER_GUIDE_META.title : PROJECT_REPORT_META.title;

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setUploadError(null);
    try {
      const {googleSignIn} = await import('../../lib/googleDrive');
      const res = await googleSignIn();
      setDriveUser({email: res.user.email, displayName: res.user.displayName});
      setDriveToken(res.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or pop-ups were blocked. Allow pop-ups and retry.';
      setAuthNotice(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    const {logoutDrive} = await import('../../lib/googleDrive');
    await logoutDrive();
    setDriveUser(null);
    setDriveToken(null);
    setNeedsAuth(true);
    setUploadedFile(null);
    setUploadError(null);
  };

  const handleConfirmUpload = async () => {
    if (!driveToken) {
      setShowUploadConfirmModal(false);
      setNeedsAuth(true);
      setAuthNotice('Please sign in with Google again before uploading.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const {uploadReportToGoogleDrive} = await import('../../lib/googleDrive');
      const htmlContent =
        docMode === 'beginner' ? renderBeginnerGuideHtml() : renderFinalReportHtml();
      const doc = await uploadReportToGoogleDrive({
        title: activeTitle,
        htmlContent,
        accessToken: driveToken,
      });
      setUploadedFile(doc);
      setShowUploadConfirmModal(false);
    } catch (err) {
      setShowUploadConfirmModal(false);
      if (
        err instanceof Error &&
        err.name === 'DriveApiError' &&
        'status' in err &&
        (err as Error & {status?: number}).status === 401
      ) {
        setDriveToken(null);
        setNeedsAuth(true);
        setAuthNotice('Your Google Drive session expired. Please sign in again to upload.');
      } else {
        setUploadError(
          err instanceof Error ? err.message : 'Unable to upload the document to Google Drive.',
        );
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const md =
        docMode === 'beginner' ? renderBeginnerGuideMarkdown() : renderFinalReportMarkdown();
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadMarkdown = () => {
    const md =
      docMode === 'beginner' ? renderBeginnerGuideMarkdown() : renderFinalReportMarkdown();
    const filename =
      docMode === 'beginner'
        ? 'SurakshaVoice_Beginner_Explained_Guide.md'
        : 'SurakshaVoice_Final_Project_Report.md';
    const blob = new Blob([md], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async (mode: DocumentMode) => {
    setIsDownloadingPdf(true);
    setPdfError(null);
    try {
      const {downloadBeginnerGuidePdf, downloadFinalReportPdf} = await import('../../lib/pdfExport');
      if (mode === 'beginner') downloadBeginnerGuidePdf();
      else downloadFinalReportPdf();
    } catch {
      setPdfError('PDF export could not be loaded. Use Print or Markdown export instead.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadActivePdf = () => {
    void handleDownloadPdf(docMode);
  };

  const handleDownloadBeginnerGuidePdf = () => {
    void handleDownloadPdf('beginner');
  };

  const visibleSections =
    activeSectionId === 'all'
      ? PROJECT_REPORT_SECTIONS
      : PROJECT_REPORT_SECTIONS.filter((s) => s.id === activeSectionId);

  return (
    <div className="space-y-4">
      {/* Document Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/80 glass-surface p-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Document mode">
          <button
            type="button"
            role="tab"
            aria-selected={docMode === 'report'}
            onClick={() => {
              setDocMode('report');
              setUploadedFile(null);
              setUploadError(null);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              docMode === 'report'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>9-Section Final Report</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={docMode === 'beginner'}
            onClick={() => {
              setDocMode('beginner');
              setUploadedFile(null);
              setUploadError(null);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              docMode === 'beginner'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Beginner&apos;s Guide &amp; Glossary ({BEGINNER_GUIDE_TOPICS.length} Terms)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBeginnerGuidePdf}
            disabled={isDownloadingPdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDownloadingPdf ? 'Preparing PDF…' : 'Download Beginner Guide (.pdf)'}</span>
          </button>

          <a
            href="/assets/SurakshaVoice_Complete_A_to_Z_Blueprint.md"
            download="SurakshaVoice_Complete_A_to_Z_Blueprint.md"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download A-Z Code &amp; Blueprint (.md)</span>
          </a>
        </div>
      </div>

      {/* Header & Export Actions */}
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              {docMode === 'beginner'
                ? `${BEGINNER_GUIDE_META.institution} · ${BEGINNER_GUIDE_META.department}`
                : `${PROJECT_REPORT_META.institution} · ${PROJECT_REPORT_META.department}`}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">{activeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {docMode === 'beginner'
                ? `${BEGINNER_GUIDE_META.subtitle} ${BEGINNER_GUIDE_META.audienceNote}`
                : `${PROJECT_REPORT_META.subtitle} · ${PROJECT_REPORT_META.submittedBy}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadActivePdf}
              disabled={isDownloadingPdf}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isDownloadingPdf
                  ? 'Preparing PDF…'
                  : docMode === 'beginner'
                    ? 'Download Guide (.pdf)'
                    : 'Download Report (.pdf)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy MD'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {pdfError && (
          <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            {pdfError}
          </p>
        )}

        {/* Google Drive Sync Box */}
        <div className="mt-4 rounded-2xl border border-blue-200/70 bg-white/75 p-4">
          {needsAuth ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <FileText className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>
                    Save {docMode === 'beginner' ? 'Beginner Guide' : 'Final Report'} to Google Drive
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect Google Drive to create “{activeTitle}” as a Google Doc in your Drive. Access
                  is limited strictly to files created by this app.
                </p>
                {authNotice && <p className="text-xs font-medium text-amber-800">{authNotice}</p>}
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={isSigningIn}
                className="gsi-material-button inline-flex min-h-[42px] shrink-0 items-center gap-2.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-xs transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              >
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="h-4.5 w-4.5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{isSigningIn ? 'Signing in…' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-900">
                    Connected to Google Drive as{' '}
                    <span className="text-blue-700">
                      {driveUser?.email || driveUser?.displayName || 'Google Account'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Ready to save “{activeTitle}” as a Google Doc.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUploadConfirmModal(true)}
                    disabled={isUploading}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {docMode === 'beginner'
                        ? 'Upload Beginner Guide to Drive'
                        : 'Upload Report to Google Drive'}
                    </span>
                  </button>
                </div>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
                >
                  {uploadError}
                </div>
              )}

              {uploadedFile && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>
                      Saved to Google Drive: <strong>{uploadedFile.name}</strong>
                    </span>
                  </div>
                  {uploadedFile.webViewLink && (
                    <a
                      href={uploadedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline-offset-2 hover:underline"
                    >
                      <span>Open in Google Drive</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {docMode === 'report' ? (
        <>
          {/* 9-Section Quick Jump Bar (clean wrap, zero horizontal clipping) */}
          <nav aria-label="Final report sections" className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSectionId('all')}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeSectionId === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
              }`}
            >
              All 9 Sections
            </button>
            {PROJECT_REPORT_SECTIONS.map((sec) => {
              const active = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
                  }`}
                >
                  {sec.number}. {sec.title}
                </button>
              );
            })}
          </nav>

          {/* Rendered Sections */}
          <div className="space-y-4">
            {visibleSections.map((sec) => (
              <article
                key={sec.id}
                className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 space-y-3"
              >
                <div className="border-b border-slate-200/70 pb-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {sec.number}. {sec.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{sec.summary}</p>
                </div>

                <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                    {sec.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}

                {sec.table && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/75">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-900">
                        <tr>
                          {sec.table.headers.map((h) => (
                            <th key={h} className="px-3.5 py-2.5 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3.5 py-2.5 align-top leading-relaxed">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Beginner Guide Search & Category Filter */}
          <section className="rounded-3xl border border-white/80 glass-surface p-4 sm:p-5 space-y-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={guideQuery}
                onChange={(e) => setGuideQuery(e.target.value)}
                aria-label="Search beginner terms and parameters"
                placeholder="Search any term (e.g. RAG, API key, temperature, tokens, whisper, mel, 1930)…"
                className="min-h-[42px] w-full rounded-2xl border border-slate-200 bg-white/90 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuideCategory('All')}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  guideCategory === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                }`}
              >
                All ({BEGINNER_GUIDE_TOPICS.length})
              </button>
              {BEGINNER_GUIDE_CATEGORIES.map((cat) => {
                const active = guideCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGuideCategory(cat)}
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Beginner Guide Cards */}
          {filteredTopics.length === 0 ? (
            <div className="rounded-3xl border border-white/80 glass-surface p-6 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                No beginner guide topics matched &ldquo;{guideQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGuideQuery('');
                  setGuideCategory('All');
                }}
                className="inline-flex min-h-[36px] items-center rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => (
                <article
                  key={topic.id}
                  className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 space-y-3"
                >
                  <div className="border-b border-slate-200/70 pb-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                      {topic.category} · {topic.shortTag}
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                      {topic.number}. {topic.term}
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                    <p>
                      <strong className="text-slate-900">What it means (Definition): </strong>
                      {topic.plainDefinition}
                    </p>
                    <p>
                      <strong className="text-sky-900">Everyday analogy: </strong>
                      {topic.analogy}
                    </p>
                    <p>
                      <strong className="text-blue-900">How SurakshaVoice uses it: </strong>
                      {topic.howAppUsesIt}
                    </p>
                  </div>

                  {topic.parameters && topic.parameters.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Sliders className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                        <span>Parameters &amp; Settings Inside This Feature</span>
                      </div>
                      <div className="space-y-2">
                        {topic.parameters.map((param) => (
                          <div
                            key={param.name}
                            className="rounded-xl border border-slate-200/70 bg-slate-50/75 px-3 py-2 text-xs"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <code className="font-mono font-semibold text-slate-900">
                                {param.name}
                              </code>
                              <span className="font-mono text-[11px] text-blue-800">
                                {param.rangeAndDefault}
                              </span>
                            </div>
                            <p className="mt-1 leading-relaxed text-slate-600">{param.whatItDoes}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50/80 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-800">
                    <strong className="text-blue-950">Concrete Example: </strong>
                    {topic.example}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Explicit Confirmation Modal before uploading to Google Drive */}
      {showUploadConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-upload-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/80 glass-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="drive-upload-confirm-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Upload {docMode === 'beginner' ? 'Beginner Guide' : 'Final Report'} to Google Drive?
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadConfirmModal(false)}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              This will create a new Google Doc named{' '}
              <strong className="text-slate-900">“{activeTitle}”</strong> in your Google Drive (
              {driveUser?.email || 'signed-in account'}).
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUploadConfirmModal(false)}
                disabled={isUploading}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmUpload()}
                disabled={isUploading}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                <CloudUpload className="h-4 w-4" aria-hidden="true" />
                <span>{isUploading ? 'Uploading…' : 'Confirm Upload'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
