export type ExerciseType =
  | 'AR'
  | 'SQL'
  | 'VINCOLI'
  | 'RISTRUTTURAZIONE'
  | 'TRIGGER'
  | 'PLSQL'
  | 'SQL_DINAMICO';

export type AiProviderId =
  | 'offline'
  | 'agy'
  | 'claude'
  | 'codex'
  | 'opencode'
  | 'gemini'
  | 'ollama'
  | 'lmstudio'
  | 'gemini_api'
  | 'openai_compatible';

export interface AiSettings {
  provider: AiProviderId;
  model: string;
  ollamaUrl: string;
  lmstudioUrl: string;
  geminiApiKey: string;
  openaiBaseUrl: string;
  openaiApiKey: string;
}

export interface DetectedProvider {
  id: AiProviderId;
  label: string;
  category: 'offline' | 'cli' | 'local_server' | 'byok_cloud';
  available: boolean;
  desktopOnly: boolean;
  detail: string;
  binPath?: string | null;
  modelsCount?: number;
}

export interface SchemaColumn {
  name: string;
  pk?: boolean;
  fk?: string;
  nullable?: boolean;
  note?: string;
}

export interface SchemaTable {
  name: string;
  columns: SchemaColumn[];
  pkNote?: string;
}

export interface UmlHierarchySpec {
  id: string;
  parent: string;
  children: string[];
  recommendedKind: 'totale/disgiunta' | 'parziale/disgiunta' | 'totale/overlapping' | 'parziale/overlapping';
  recommendedStrategy: 'S1_FIGLI' | 'S2_PADRE' | 'S3_ASSOC';
  hint: string;
}

export interface UmlSpec {
  summary: string;
  originalMermaid?: string;
  hierarchies: UmlHierarchySpec[];
  redundancies?: string[];
  mnCount?: number;
  minTablesHint?: number;
  referenceMermaid?: string;
}

export interface RubricItem {
  label: string;
  points: number;
}

export interface Exercise {
  id: string;
  number: string;
  part: 'PRIMA' | 'SECONDA';
  type: ExerciseType;
  points: number;
  title: string;
  prompt: string;
  patterns: string[];
  hasAllowedFuncsBox?: boolean;
  reuseNote?: string;
  solution: string;
  referenceSql?: string;
  umlSpec?: UmlSpec;
  rubric: RubricItem[];
  aiLintScore?: number;
}

export type ExamCategory = 'OFFICIAL' | 'COURSE_LAB' | 'SIMULATION' | 'AI';

export interface Exam {
  id: string;
  folder: string;
  category?: ExamCategory;
  title: string;
  realDate: string;
  dateDiscrepancy?: string;
  format: 'COMPLETO_2_5H' | 'SDOPPIATO_4H' | 'SOLO_PRIMA' | 'SOLO_SECONDA';
  durationMinutes: number;
  domainName: string;
  domainSummary: string;
  reuseBadge?: string;
  hasAllowedFuncsBox?: boolean;
  generatedByAI?: boolean;
  generatedKind?: 'exercise' | 'exam';
  generatedDifficulty?: string;
  generatedModelId?: string;
  generatedModelLabel?: string;
  generatedAt?: string;
  linkedStepId?: string;
  sandboxVerified?: boolean;
  schema: SchemaTable[];
  sqlSandboxSeed?: string;
  exercises: Exercise[];
}

export interface LinterFinding {
  severity: 'critical_ai' | 'error' | 'warning' | 'ok';
  ruleId: string;
  title: string;
  detail: string;
  fix: string;
}

export interface ArTraceStep {
  line: number;
  target: string;
  columns: string[];
  rowCount: number;
  previewRows: Record<string, unknown>[];
}

export interface ArExecResult {
  ok: boolean;
  syntheticDataset?: boolean;
  compileError?: { line: number; kind: 'syntax' | 'semantic'; message: string; fix?: string };
  userResult?: SqlTableResult;
  refResult?: SqlTableResult | null;
  comparison?: { checked: boolean; match: boolean | null; note: string };
  trace?: ArTraceStep[];
  warnings?: LinterFinding[];
}

export interface VincoliCompiledItem {
  index: number;
  name: string;
  category: string;
  construct: string;
  target: string;
  ok: boolean;
  rowsFound?: number | null;
  message: string;
}

export interface VincoliExecResult {
  ok: boolean;
  mode: 'VINCOLI';
  expectedCount: number;
  items: VincoliCompiledItem[];
  diagnostics: { severity: string; line: number; title: string; detail: string; fix: string }[];
}

export interface PlsqlExecResult {
  ok: boolean;
  mode: string;
  objectType: string;
  objectName: string;
  targetTable?: string | null;
  timing?: string | null;
  variables: { name: string; type: string }[];
  cursors: { name: string; kind: string }[];
  tablesAccessed: string[];
  checklist: { label: string; ok: boolean }[];
  diagnostics: { severity: string; line: number; title: string; detail: string; fix: string }[];
}

export interface WatermarkEvent {
  ts: string;
  type: 'ai_help' | 'ai_annotate' | 'ai_skeleton' | 'solution_peek' | 'logic_error' | 'syntax_error' | 'clean_pass';
  detail?: string;
}

export interface StrictTelemetry {
  eligible: boolean;
  hasWatermark: boolean;
  aiRequests: number;
  aiAssisted: boolean;
  aiEdited: boolean;
  compilerAttempts: number;
  syntaxErrors: number;
  logicErrors: number;
  solutionOpened: boolean;
  cleanMastered: boolean;
  watermarkEvents?: WatermarkEvent[];
  reasons: string[];
}

export interface StepMasteryInfo {
  stepId: string;
  stepTitle: string;
  roomId: string | null;
  cleanCount: number;
  requiredCleanVariants: number;
  requirementReason: string;
  requirementUpdatedBy: 'auto' | 'tutor';
  passed: boolean;
  totalAiOnStep: number;
  totalLogicErrsOnStep: number;
}

export interface CoachNote {
  id: string;
  topic: string;
  title: string;
  content: string;
  author: 'tutor' | 'student';
  exerciseKey: string | null;
  roomId: string | null;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CoachMission {
  id: string;
  title: string;
  reason: string;
  topic: string;
  targetStepId: string | null;
  targetExerciseKey: string | null;
  priority: 'alta' | 'media' | 'bassa';
  done: boolean;
  createdBy: 'tutor' | 'student';
  createdAt: string;
  completedAt: string | null;
}

export interface StepRequirement {
  requiredCleanVariants: number;
  reason: string;
  updatedBy: 'auto' | 'tutor';
  updatedAt: string | null;
}

export interface EditorAnnotation {
  line: number;
  severity: 'error' | 'warn' | 'tip';
  message: string;
}

export interface CoachData {
  notes: CoachNote[];
  missions: CoachMission[];
  stepRequirements: Record<string, StepRequirement>;
  editorAnnotations: Record<
    string,
    { items: EditorAnnotation[]; modelLabel: string | null; updatedAt: string }
  >;
  roomPriorities: Record<
    string,
    { level: 'urgente' | 'normale' | 'consolidato'; note: string; updatedAt: string }
  >;
  coachSummary: {
    headline: string | null;
    recommendedPlan: '7d' | '14d' | '30d' | null;
    updatedAt: string | null;
  };
  updatedAt: string | null;
}

export interface TutorExecutedAction {
  type: string;
  ok: boolean;
  label: string;
  detail: string;
  payload?: Record<string, unknown>;
}

export interface LinterResult {
  score: number;
  summary: { criticalAi: number; errors: number; warnings: number };
  findings: LinterFinding[];
  arExec?: ArExecResult | null;
  sqlExec?: SqlRunResult | null;
  vincoliExec?: VincoliExecResult | null;
  plsqlExec?: PlsqlExecResult | null;
  solvedOk?: boolean;
  telemetry?: StrictTelemetry | null;
  exerciseProgress?: ExerciseProgress | null;
  progress?: ProgressState | null;
  coachData?: CoachData | null;
  stepInfo?: StepMasteryInfo | null;
  suggestAutoVariant?: boolean;
}

export interface SqlTableResult {
  columns: string[];
  rows: Record<string, unknown>[];
  autoSelectedView?: string;
  viewTrace?: { name: string; columns: string[]; rowCount: number; previewRows: Record<string, unknown>[] }[];
  error?: string;
}

export interface SqlRunResult {
  ok: boolean;
  error?: string;
  userResult?: SqlTableResult;
  refResult?: SqlTableResult | null;
  comparison?: { checked: boolean; match: boolean | null; note: string };
  lint?: LinterResult;
  solvedOk?: boolean;
  telemetry?: StrictTelemetry | null;
  exerciseProgress?: ExerciseProgress | null;
  progress?: ProgressState | null;
  coachData?: CoachData | null;
  stepInfo?: StepMasteryInfo | null;
  suggestAutoVariant?: boolean;
}

export interface HierarchyChoice {
  id: string;
  parent: string;
  children: string[];
  kind: 'totale/disgiunta' | 'parziale/disgiunta' | 'totale/overlapping' | 'parziale/overlapping';
  strategy: 'S1_FIGLI' | 'S2_PADRE' | 'S3_ASSOC';
  constraints: string;
}

export interface RestructuringState {
  hierarchies: HierarchyChoice[];
  motivations: string;
  logicalSchemaText: string;
  paperChecklist?: Record<string, boolean>;
}

export interface ExerciseProgress {
  status: 'todo' | 'in_progress' | 'needs_review' | 'mastered';
  draft: string;
  previousDraftBeforeAi?: string | null;
  restructuringState?: RestructuringState;
  lastScore?: number;
  lastLinterScore?: number;
  lastCompiledOk?: boolean;
  attempts: number;
  compilerAttempts?: number;
  syntaxErrors?: number;
  logicErrors?: number;
  aiRequests?: number;
  aiAssisted?: boolean;
  aiEdited?: boolean;
  solutionOpened?: boolean;
  cleanMastered?: boolean;
  watermarkEvents?: WatermarkEvent[];
  updatedAt?: string;
}

export interface ErrorLogEntry {
  id: string;
  exerciseKey: string;
  ruleId: string;
  severity: string;
  title: string;
  fix: string;
  source?: string;
  createdAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface SimulationRecord {
  id: string;
  examId: string;
  examTitle: string;
  part: 'COMPLETO' | 'PRIMA' | 'SECONDA';
  durationSec: number;
  finishedAt: string;
  selfScore: number;
  maxPoints: number;
  linterAvg: number;
}

export interface GuidedQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GuidedStep {
  id: string;
  kind: 'theory' | 'quiz' | 'lab' | 'boss';
  title: string;
  estimatedMin: number;
  xp: number;
  difficulty: 'Base' | 'Intermedio' | 'Esame' | '30L';
  plans: ('7d' | '14d' | '30d')[];
  dayByPlan: Record<'7d' | '14d' | '30d', string>;
  content?: string;
  questions?: GuidedQuizQuestion[];
  exerciseKey?: string;
  examId?: string;
  description?: string;
}

export interface GuidedRoom {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  examPart: string;
  playbookSlug: string;
  steps: GuidedStep[];
}

export interface GuidedProgress {
  completedSteps: string[];
  quizAnswers: Record<string, number>;
  currentStepByPlan: Partial<Record<'7d' | '14d' | '30d', string>>;
}

export interface ProgressState {
  studyPlan: '7d' | '14d' | '30d';
  completedModules: string[];
  guidedPath?: GuidedProgress;
  exercises: Record<string, ExerciseProgress>;
  errorLog: ErrorLogEntry[];
  simulations: SimulationRecord[];
  updatedAt?: string | null;
}

export interface CurriculumModule {
  id: string;
  order: number;
  title: string;
  examPart: string;
  estimatedHours: string;
  playbookSlug: string;
  slidesRef: string;
  goal: string;
  keyRules: string[];
  quickChecklist: string[];
  recommendedExercises: string[];
}

export interface StudyPlan {
  id: '7d' | '14d' | '30d';
  name: string;
  hoursPerDay: string;
  totalHours: string;
  description: string;
  schedule: { day: string; modules: string[]; focus: string; target: string }[];
}

export interface AntiAiCard {
  area: string;
  forbidden: string;
  allowed: string;
}

export interface ReportMeta {
  slug: string;
  title: string;
  category: string;
  rel: string;
  exists: boolean;
  size: number;
}

export interface AgyModelInfo {
  id: string;
  label: string;
  baseLabel?: string;
  effort?: string | null;
  tier?: string;
}

export interface TutorAttemptEntry {
  id: string;
  ts: string;
  source: string;
  score: number | null;
  compiledOk: boolean | null;
  logicMatch: boolean | null;
  errorSummary: string | null;
  codeSnippet?: string;
  repeatCount?: number;
}

export interface TutorChatMessage {
  id: string;
  ts?: string;
  role: 'user' | 'assistant';
  mode?: string;
  text: string;
  modelLabel?: string;
  elapsedSec?: string;
  actions?: TutorExecutedAction[];
}

export interface ExerciseTutorMemory {
  attempts: TutorAttemptEntry[];
  messages: TutorChatMessage[];
}

export interface TutorStatus {
  available: boolean;
  runtime: 'desktop' | 'web';
  activeProvider: AiProviderId;
  activeProviderLabel: string;
  binPath: string | null;
  knowledgeBaseReady: boolean;
  defaultModelId: string;
  defaultModelLabel: string;
  modelsCount: number;
  providers: DetectedProvider[];
}

export interface FullBackupBundle {
  schemaVersion: number;
  app: string;
  exportedAt: string;
  progress: ProgressState | null;
  coachData: CoachData | null;
  tutorMemory: unknown;
  generatedExams: Exam[];
}
