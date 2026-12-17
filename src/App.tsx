import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AssistantView} from './components/AssistantView';
import {FraudGuidanceView} from './components/FraudGuidanceView';
import {HistoryView} from './components/HistoryView';
import {MobileBottomNav} from './components/MobileBottomNav';
import {SafetyHelpView} from './components/SafetyHelpView';
import {SettingsView} from './components/SettingsView';
import {TopBar} from './components/TopBar';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {useVoiceAgent} from './hooks/useVoiceAgent';
import {
  cancelDemoPendingFreeze,
  createInitialBankDemoState,
  executeDemoFreeze,
} from './lib/bankDemoEngine';
import {
  clearMemoryStores,
  loadReferenceNotes,
  loadUserFacts,
  saveReferenceNotes,
  saveUserFacts,
  summarizeRecentSavedSessions,
} from './lib/memoryStore';
import {fetchProviderCapabilities} from './lib/providers';
import {DEFAULT_LOCAL_QA, type LocalQaEntry} from './lib/localQa';
import {loadRagDocuments, saveRagDocuments} from './lib/ragEngine';
import {
  clearAllLocalData,
  clearLatencyMetrics,
  loadLatencyMetrics,
  loadLocalQaEntries,
  loadSessions,
  loadSettings,
  saveLatencyMetrics,
  saveLocalQaEntries,
  saveSessions,
  saveSettings,
} from './lib/storage';
import type {
  AppSettings,
  AppView,
  ChatMessage,
  ConversationSession,
  DemoBankId,
  DemoBankState,
  LanguageMode,
  LatencyMetricRecord,
  ProviderCapabilities,
  RagDocument,
  ReferenceNote,
  UserFact,
} from './types';

const StudioView = lazy(() =>
  import('./components/StudioView').then((module) => ({default: module.StudioView})),
);

function makeSessionId(): string {
  return `sv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function deriveTitle(messages: ChatMessage[]): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return 'New Voice Conversation';
  const clean = firstUser.text.trim();
  return clean.length > 56 ? `${clean.slice(0, 53)}…` : clean;
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('assistant');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [sessions, setSessions] = useState<ConversationSession[]>(() => loadSessions());
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => makeSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [demoBankState, setDemoBankState] = useState<DemoBankState>(() =>
    createInitialBankDemoState('sbi', true),
  );
  const [ragDocuments, setRagDocuments] = useState<RagDocument[]>(() => loadRagDocuments());
  const [localQaEntries, setLocalQaEntries] = useState<LocalQaEntry[]>(() => loadLocalQaEntries());
  const [userFacts, setUserFacts] = useState<UserFact[]>(() => loadUserFacts());
  const [referenceNotes, setReferenceNotes] = useState<ReferenceNote[]>(() => loadReferenceNotes());
  const [latencyRecords, setLatencyRecords] = useState<LatencyMetricRecord[]>(() =>
    loadLatencyMetrics(),
  );
  const [capabilities, setCapabilities] = useState<ProviderCapabilities>({
    ok: false,
    geminiConfigured: false,
    openaiConfigured: false,
    elevenlabsConfigured: false,
    pythonAvailable: false,
    fasterWhisperAvailable: false,
    piperConfigured: false,
    coquiConfigured: false,
    gttsServerAvailable: false,
  });
  const [showIOSInstallModal, setShowIOSInstallModal] = useState(false);

  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const allLocalQaEntries = useMemo(
    () => [...DEFAULT_LOCAL_QA, ...localQaEntries],
    [localQaEntries],
  );

  const currentSessionIdRef = useRef(currentSessionId);
  currentSessionIdRef.current = currentSessionId;

  useEffect(() => {
    if (settings.localQaMode) return;
    let active = true;
    void fetchProviderCapabilities().then((result) => {
      if (active) setCapabilities(result);
    });
    return () => {
      active = false;
    };
  }, [settings.localQaMode]);

  const llmConfigured = settings.localQaMode
    ? true
    : settings.llmProvider === 'puter-gpt5-nano'
      ? settings.puterConsentGranted
      : capabilities.ok
        ? settings.llmProvider === 'openai-gpt4o-mini'
          ? capabilities.openaiConfigured
          : capabilities.geminiConfigured
        : null;
  const recentSavedContext = useMemo(
    () => (settings.saveHistoryLocally ? summarizeRecentSavedSessions(sessions, currentSessionId) : ''),
    [sessions, currentSessionId, settings.saveHistoryLocally],
  );
  const recentConversationSummary = settings.personalizationMemoryEnabled ? recentSavedContext : '';

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = {...prev, ...patch};
      saveSettings(next);
      return next;
    });
  }, []);

  // Persist current conversation into sessions list when saveHistoryLocally is enabled
  useEffect(() => {
    if (!settings.saveHistoryLocally || messages.length === 0) return;

    const fraudDetected = messages.some(
      (m) => m.fraudCategory && m.fraudCategory !== 'none',
    );
    const title = deriveTitle(messages);

    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === currentSessionIdRef.current);
      const updatedSession: ConversationSession = {
        id: currentSessionIdRef.current,
        title,
        updatedAt: Date.now(),
        language: settings.language,
        fraudDetected,
        messages,
      };
      const next =
        idx >= 0
          ? [updatedSession, ...prev.filter((s) => s.id !== currentSessionIdRef.current)]
          : [updatedSession, ...prev];
      saveSessions(next);
      return next;
    });
  }, [messages, settings.language, settings.saveHistoryLocally]);

  const handleUpdateRagDocuments = useCallback((docs: RagDocument[]) => {
    setRagDocuments(docs);
    saveRagDocuments(docs);
  }, []);

  const handleUpdateLocalQaEntries = useCallback((entries: LocalQaEntry[]) => {
    setLocalQaEntries(entries);
    saveLocalQaEntries(entries);
  }, []);

  const handleUpdateFacts = useCallback((facts: UserFact[]) => {
    setUserFacts(facts);
    saveUserFacts(facts);
  }, []);

  const handleUpdateNotes = useCallback((notes: ReferenceNote[]) => {
    setReferenceNotes(notes);
    saveReferenceNotes(notes);
  }, []);

  const handleRecordLatency = useCallback((record: LatencyMetricRecord) => {
    setLatencyRecords((prev) => {
      const next = [record, ...prev].slice(0, 50);
      saveLatencyMetrics(next);
      return next;
    });
  }, []);

  const handleClearLatency = useCallback(() => {
    clearLatencyMetrics();
    setLatencyRecords([]);
  }, []);

  const {
    voiceState,
    interimTranscript,
    streamingAssistantText,
    errorMessage,
    sensitiveWarning,
    isMuted,
    voiceLevel,
    activeFraudAssessment,
    activeTtsSource,
    speechSupported,
    startListening,
    stopAll,
    toggleMute,
    replayLastAssistant,
    sendUserMessage,
    resetFraudBanner,
    clearError,
  } = useVoiceAgent({
    settings,
    messages,
    demoBankState,
    ragDocuments,
    localQaEntries: allLocalQaEntries,
    userFacts,
    referenceNotes,
    recentConversationSummary,
    onMessagesChange: setMessages,
    onDemoBankStateChange: setDemoBankState,
    onUserFactsChange: handleUpdateFacts,
    onRecordLatency: handleRecordLatency,
  });

  const handleNewConversation = useCallback(() => {
    stopAll();
    resetFraudBanner();
    setCurrentSessionId(makeSessionId());
    setMessages([]);
  }, [resetFraudBanner, stopAll]);

  const handleResumeSession = useCallback(
    (session: ConversationSession) => {
      stopAll();
      resetFraudBanner();
      setCurrentSessionId(session.id);
      setMessages(session.messages);
      setActiveView('assistant');
    },
    [resetFraudBanner, stopAll],
  );

  const handleDeleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSessions(next);
      return next;
    });
    if (currentSessionIdRef.current === id) {
      setCurrentSessionId(makeSessionId());
      setMessages([]);
    }
  }, []);

  const handleClearAllHistory = useCallback(() => {
    clearAllLocalData();
    clearMemoryStores();
    setSessions([]);
    setUserFacts([]);
    setLatencyRecords([]);
    setCurrentSessionId(makeSessionId());
    setMessages([]);
  }, []);

  const handleInstallClick = useCallback(() => {
    if (isIOS) {
      setShowIOSInstallModal(true);
    } else {
      void install();
    }
  }, [install, isIOS]);

  const handleLanguageChange = useCallback(
    (lang: LanguageMode) => {
      updateSettings({language: lang});
    },
    [updateSettings],
  );

  const handleSelectDemoBank = useCallback((bankId: DemoBankId) => {
    setDemoBankState((prev) => createInitialBankDemoState(bankId, prev.enabled));
  }, []);

  const handleToggleDemoEnabled = useCallback(() => {
    setDemoBankState((prev) => ({
      ...prev,
      enabled: !prev.enabled,
      pendingFreeze: false,
    }));
  }, []);

  const handleConfirmDemoFreeze = useCallback(() => {
    setDemoBankState((prev) => executeDemoFreeze(prev));
  }, []);

  const handleCancelDemoFreeze = useCallback(() => {
    setDemoBankState((prev) => cancelDemoPendingFreeze(prev));
  }, []);

  const handleResetDemoBank = useCallback(() => {
    setDemoBankState((prev) => createInitialBankDemoState(prev.bankId, true));
  }, []);

  return (
    <div className="min-h-screen app-canvas text-slate-900 flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstallClick={handleInstallClick}
      />

      <main className="flex-1">
        {activeView === 'assistant' && (
          <AssistantView
            messages={messages}
            language={settings.language}
            voiceState={voiceState}
            interimTranscript={interimTranscript}
            streamingAssistantText={streamingAssistantText}
            errorMessage={errorMessage}
            sensitiveWarning={sensitiveWarning}
            isMuted={isMuted}
            voiceLevel={voiceLevel}
            bargeInEnabled={settings.bargeInEnabled}
            voiceInterruptEnabled={settings.voiceInterruptEnabled}
            speechSupported={speechSupported}
            activeTtsSource={activeTtsSource}
            activeFraudAssessment={activeFraudAssessment}
            demoBankState={demoBankState}
            isOnline={isOnline}
            localQaMode={settings.localQaMode}
            localQaEntries={allLocalQaEntries}
            llmProvider={settings.llmProvider}
            llmConfigured={llmConfigured}
            onLanguageChange={handleLanguageChange}
            onOrbPress={startListening}
            onStopAll={stopAll}
            onToggleMute={toggleMute}
            onReplay={replayLastAssistant}
            onSendMessage={(txt) => void sendUserMessage(txt)}
            onNewConversation={handleNewConversation}
            onOpenFraudGuidance={() => setActiveView('fraud-help')}
            onDismissError={clearError}
            onSelectDemoBank={handleSelectDemoBank}
            onToggleDemoEnabled={handleToggleDemoEnabled}
            onConfirmDemoFreeze={handleConfirmDemoFreeze}
            onCancelDemoFreeze={handleCancelDemoFreeze}
            onResetDemoBank={handleResetDemoBank}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            sessions={sessions}
            activeMessages={messages}
            historyWindowTurns={settings.historyWindowTurns}
            userFacts={userFacts}
            referenceNotes={referenceNotes}
            saveHistoryLocally={settings.saveHistoryLocally}
            recentSavedContext={recentSavedContext}
            personalizationMemoryEnabled={settings.personalizationMemoryEnabled}
            onResumeSession={handleResumeSession}
            onDeleteSession={handleDeleteSession}
            onClearAll={handleClearAllHistory}
            onUpdateFacts={handleUpdateFacts}
            onUpdateNotes={handleUpdateNotes}
            onGoToAssistant={() => setActiveView('assistant')}
          />
        )}

        {activeView === 'fraud-help' && (
          <FraudGuidanceView
            language={settings.language}
            initialCategory={activeFraudAssessment.category}
            onStartVoice={() => setActiveView('assistant')}
          />
        )}

        {activeView === 'studio' && (
          <Suspense
            fallback={
              <div role="status" className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-600">
                Loading the Engineering Studio…
              </div>
            }
          >
            <StudioView
              settings={settings}
              ragDocuments={ragDocuments}
              onUpdateRagDocuments={handleUpdateRagDocuments}
              latencyRecords={latencyRecords}
              onClearLatency={handleClearLatency}
            />
          </Suspense>
        )}

        {activeView === 'safety' && (
          <SafetyHelpView onStartVoice={() => setActiveView('assistant')} />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            capabilities={capabilities}
            localQaEntries={localQaEntries}
            onUpdateLocalQaEntries={handleUpdateLocalQaEntries}
            onUpdateSettings={updateSettings}
            onClearLocalData={handleClearAllHistory}
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            onInstallClick={handleInstallClick}
            savedCount={sessions.length}
          />
        )}
      </main>

      <MobileBottomNav activeView={activeView} onNavigate={setActiveView} />

      {/* iOS Safari Install Instructions Dialog */}
      {showIOSInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/80 glass-surface p-6 shadow-xl">
            <h2 id="ios-install-title" className="font-display text-lg font-semibold text-slate-900">
              Install SurakshaVoice on iOS
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tap the Share icon in Safari’s toolbar, then scroll down and choose Add to Home Screen for instant full-screen voice access.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSInstallModal(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
