import {
  Activity,
  BookOpen,
  Database,
  FileText,
  FlaskConical,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {lazy, Suspense, useState} from 'react';
import type {
  AppSettings,
  LatencyMetricRecord,
  RagDocument,
  StudioTab,
} from '../types';
const ProjectReportPanel = lazy(() =>
  import('./studio/ProjectReportPanel').then((module) => ({default: module.ProjectReportPanel})),
);
const RagPanel = lazy(() => import('./studio/RagPanel').then((module) => ({default: module.RagPanel})));
const ToolsPromptsPanel = lazy(() =>
  import('./studio/ToolsPromptsPanel').then((module) => ({default: module.ToolsPromptsPanel})),
);
const NormaliseG2pPanel = lazy(() =>
  import('./studio/NormaliseG2pPanel').then((module) => ({default: module.NormaliseG2pPanel})),
);
const AudioDspPanel = lazy(() =>
  import('./studio/AudioDspPanel').then((module) => ({default: module.AudioDspPanel})),
);
const BenchmarksEvalPanel = lazy(() =>
  import('./studio/BenchmarksEvalPanel').then((module) => ({default: module.BenchmarksEvalPanel})),
);
const TheoryDeckPanel = lazy(() =>
  import('./studio/TheoryDeckPanel').then((module) => ({default: module.TheoryDeckPanel})),
);

interface StudioViewProps {
  settings: AppSettings;
  ragDocuments: RagDocument[];
  onUpdateRagDocuments: (docs: RagDocument[]) => void;
  latencyRecords: LatencyMetricRecord[];
  onClearLatency: () => void;
}

const STUDIO_TABS: Array<{id: StudioTab; label: string; Icon: typeof Database}> = [
  {id: 'report', label: 'Final Report & Drive', Icon: FileText},
  {id: 'rag', label: 'RAG Pipeline', Icon: Database},
  {id: 'tools-prompts', label: 'Tools & Prompts', Icon: Wrench},
  {id: 'normalise-g2p', label: 'Normalise & G2P', Icon: Sparkles},
  {id: 'audio-dsp', label: 'Audio & Mel DSP', Icon: Activity},
  {id: 'benchmarks', label: 'Eval & Latency', Icon: FlaskConical},
  {id: 'theory', label: 'Architecture', Icon: BookOpen},
];

export function StudioView({
  settings,
  ragDocuments,
  onUpdateRagDocuments,
  latencyRecords,
  onClearLatency,
}: StudioViewProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('report');

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-5">
      <div className="space-y-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Final Report & Engineering Lab
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            9-section SIP 2026 report with Google Drive export, plus interactive RAG, DSP, G2P, and evaluation labs.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STUDIO_TABS.map(({id, label, Icon}) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Suspense
        fallback={
          <div role="status" className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-8 text-center text-sm text-slate-600">
            Loading this Studio panel…
          </div>
        }
      >
        {activeTab === 'report' && <ProjectReportPanel />}
        {activeTab === 'rag' && (
          <RagPanel documents={ragDocuments} onUpdateDocuments={onUpdateRagDocuments} />
        )}
        {activeTab === 'tools-prompts' && (
          <ToolsPromptsPanel llmProvider={settings.llmProvider} />
        )}
        {activeTab === 'normalise-g2p' && <NormaliseG2pPanel settings={settings} />}
        {activeTab === 'audio-dsp' && <AudioDspPanel />}
        {activeTab === 'benchmarks' && (
          <BenchmarksEvalPanel
            latencyRecords={latencyRecords}
            onClearLatency={onClearLatency}
          />
        )}
        {activeTab === 'theory' && <TheoryDeckPanel />}
      </Suspense>
    </div>
  );
}
