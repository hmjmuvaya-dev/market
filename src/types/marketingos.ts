export type EpistemicType =
  | 'actual_data'
  | 'assumption'
  | 'ai_hypothesis'
  | 'forecast'
  | 'simulation'
  | 'prediction';

export type WorkspaceRole = 'admin' | 'strategist' | 'analyst' | 'viewer';

export type FrameworkStatus =
  | 'Not Started'
  | 'Draft'
  | 'Generating'
  | 'Generated'
  | 'Under Review'
  | 'Approved'
  | 'Needs Revision'
  | 'Archived';

export type AgentRole =
  | 'Business Analyst'
  | 'Market Researcher'
  | 'Customer Analyst'
  | 'Competitor Analyst'
  | 'Marketing Strategist'
  | 'Campaign Planner'
  | 'Financial Analyst'
  | 'Performance Analyst';

export type NavGroupId =
  | 'overview'
  | 'business_foundation'
  | 'market_intelligence'
  | 'customer_intelligence'
  | 'competitive_intelligence'
  | 'marketing_strategy'
  | 'marketing_mix'
  | 'brand_comm'
  | 'digital_marketing'
  | 'campaign_management'
  | 'financial_planning'
  | 'analytics'
  | 'ai_intelligence'
  | 'phase5_war_decision'
  | 'phase6_advanced_intel'
  | 'phase7_predictive_agentic'
  | 'reporting'
  | 'settings';

export type CalculatorId =
  | 'business_financial_auto'
  | 'market_sizing'
  | 'pricing_elasticity'
  | 'aarrr_funnel'
  | 'paid_media_roas'
  | 'viral_k_factor'
  | 'ab_test_power'
  | 'cohort_nps'
  | 'lead_scoring'
  | 'unit_economics'
  | 'financial_model_10'
  | 'budget_allocation'
  | 'revenue_forecast'
  | 'attribution_compare'
  | 'ice_rice_score'
  | 'weighted_prioritization'
  | 'five_forces_score'
  // Phase 5–7 Calculators & ML Pipeline
  | 'war_room_offer_eval'
  | 'competitive_scenario_impact'
  | 'what_if_sensitivity'
  | 'mcda_decision_scoring'
  | 'digital_twin_sim'
  | 'premortem_risk_matrix'
  | 'whitespace_opportunity_score'
  | 'strategy_stress_test'
  | 'resource_optimizer'
  | 'customer_ml_pipeline'
  | 'brand_perception_eval';

export interface SubmoduleDefinition {
  id: string;
  title: string;
  focusQuestion: string;
  deliverableType: string;
  visualizationType?:
    | 'none'
    | 'tam_sam_som'
    | 'pestel'
    | 'five_forces'
    | 'swot_tows'
    | 'perceptual_map'
    | 'journey_flow'
    | 'value_prop_canvas'
    | 'ansoff'
    | 'blue_ocean'
    | 'mix_7p'
    | 'funnel_chart'
    | 'budget_chart'
    | 'forecast_chart'
    | 'cohort_heatmap'
    | 'campaign_calendar'
    | 'war_room_matrix'
    | 'dependency_graph'
    | 'tornado_chart'
    | 'risk_heatmap'
    | 'control_tower'
    | 'ml_roc_metrics'
    | 'brand_radar'
    | 'workflow_board';
}

export interface ModuleDefinition {
  id: string;
  code: string; // M00..M27, REP, SET
  phase: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  groupId: NavGroupId;
  groupLabel: string;
  title: string;
  shortTitle: string;
  description: string;
  agentRole: AgentRole;
  dependsOn: string[];
  submodules: SubmoduleDefinition[];
  calculators: CalculatorId[];
  supportsExternalAction: boolean;
}

export interface StrategicInsightItem {
  whatHappened: string;
  whyItMatters: string;
  businessImplication: string;
  strategicOpportunity: string;
  recommendedAction: string;
}

export interface StrategicRecommendation {
  title: string;
  rationale: string;
  impact: 'tinggi' | 'sedang' | 'rendah';
}

export interface ActionPlanItem {
  step: string;
  ownerRole: string;
  timeline: string;
  priority: 'P1' | 'P2' | 'P3';
}

export interface KpiTarget {
  metric: string;
  baseline: string;
  target: string;
  measurementMethod: string;
}

export interface RiskItem {
  risk: string;
  severity: 'tinggi' | 'sedang' | 'rendah';
  mitigation: string;
}

export interface ModuleDeliverable {
  label: string;
  value: string;
  category: string;
}

export interface ProposedExternalAction {
  actionType: string;
  targetSystem: string;
  summary: string;
  riskLevel: 'rendah' | 'sedang' | 'tinggi';
  payloadPreview: string;
}

/**
 * 17-Section Standard AI Framework Output
 */
export interface StandardFrameworkOutput {
  title: string;
  epistemicLabel: 'ai_hypothesis';
  agentRole: AgentRole;
  frameworkOverview: string;
  frameworkObjective: string;
  businessContextSummary: string;
  methodology: string;
  inputDataUsed: string[];
  analysis: string;
  keyFindings: string[];
  strategicInsight: StrategicInsightItem;
  businessImplications: string[];
  recommendations: StrategicRecommendation[];
  actionPlans: ActionPlanItem[];
  kpis: KpiTarget[];
  riskAssessment: RiskItem[];
  assumptions: string[];
  sourceAndEvidence: string[];
  confidenceLevel: 'tinggi' | 'sedang' | 'rendah';
  limitations: string[];
  moduleDeliverables: ModuleDeliverable[];
  proposedExternalActions: ProposedExternalAction[];
}

export interface BusinessContext {
  companyName: string;
  businessName: string;
  industry: string;
  businessCategory: string;
  businessDescription: string;
  businessLocation: string;
  businessCoverage: string;
  businessModel: string;
  stage: string;
  businessSize: string;
  targetMarket: string;
  businessVision: string;
  businessMission: string;
  businessObjectivesSummary: string;
  currency: 'IDR' | 'USD';
  valueProposition: string;
  icpSummary: string;
  targetGeography: string;
  productsSummary: string;
  brandTone: string;
  monthlyMarketingBudget: number;
  currentMonthlyRevenue: number;
  sellingPriceAvg: number;
  productCostAvg: number;
  variableCostMonthly: number;
  fixedCostMonthly: number;
  salesTargetMonthly: number;
  currentCac: number;
  averageOrderValue: number;
  currentLtv: number;
  grossMarginPct: number;
  monthlyTraffic: number;
  leadToCustomerRatePct: number;
  projectKnowledgeNotes: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface MarketingProject {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'planning' | 'paused' | 'completed';
  createdBy: string;
  createdAt?: unknown;
}

export interface ProductEntity {
  id: string;
  projectId: string;
  name: string;
  category: string;
  description: string;
  features: string;
  functionalBenefits: string;
  emotionalBenefits: string;
  problemsSolved: string;
  differentiation: string;
  sellingPrice: number;
  productCost: number;
  grossMarginPct: number;
  lifecycleStage: 'Introduction' | 'Growth' | 'Maturity' | 'Decline';
  targetCustomer: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface BusinessObjective {
  id: string;
  projectId: string;
  frameworkType: 'SMART' | 'OKR';
  category: 'Revenue' | 'Market Share' | 'Acquisition' | 'Brand Awareness' | 'Retention' | 'Growth';
  name: string;
  description: string;
  baseline: number;
  target: number;
  unit: string;
  timeHorizon: string;
  kpi: string;
  owner: string;
  status: 'On Track' | 'At Risk' | 'Behind' | 'Achieved' | 'Planned';
  createdBy: string;
  createdAt?: unknown;
}

export type AssumptionClassification =
  | 'User Provided'
  | 'Derived from Data'
  | 'AI Generated'
  | 'External Research'
  | 'Unverified Hypothesis';

export interface AssumptionEntry {
  id: string;
  projectId: string;
  name: string;
  description: string;
  relatedModule: string;
  valueText: string;
  source: string;
  classification: AssumptionClassification;
  confidence: 'Tinggi' | 'Sedang' | 'Rendah';
  validationStatus: 'Validated' | 'Pending Validation' | 'Invalidated';
  createdBy: string;
  createdAt?: unknown;
}

export interface CompetitorEntity {
  id: string;
  projectId: string;
  name: string;
  tier: 'Direct' | 'Indirect' | 'Substitute' | 'Emerging';
  businessModel: string;
  pricingPosition: string;
  valueProposition: string;
  priceScore: number; // 1-10
  qualityScore: number; // 1-10
  brandScore: number; // 1-10
  digitalScore: number; // 1-10
  notes: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface PersonaEntity {
  id: string;
  projectId: string;
  name: string;
  sourceType: 'Actual Data' | 'AI Hypothesis';
  demographics: string;
  location: string;
  goals: string;
  painPoints: string;
  buyingMotivation: string;
  priceSensitivity: 'Rendah' | 'Sedang' | 'Tinggi';
  preferredChannels: string;
  objections: string;
  decisionCriteria: string;
  createdBy: string;
  createdAt?: unknown;
}

export type CampaignStatus =
  | 'Draft'
  | 'Planned'
  | 'In Review'
  | 'Approved'
  | 'Scheduled'
  | 'Active'
  | 'Completed'
  | 'Cancelled';

export interface CampaignEntity {
  id: string;
  projectId: string;
  name: string;
  objective: string;
  channel: string;
  targetAudience: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  plannedBudget: number;
  actualBudget: number;
  plannedReach: number;
  actualReach: number;
  plannedLeads: number;
  actualLeads: number;
  plannedConversions: number;
  actualConversions: number;
  plannedRevenue: number;
  actualRevenue: number;
  createdBy: string;
  createdAt?: unknown;
}

export interface BudgetAllocationItem {
  id: string;
  projectId: string;
  period: 'Monthly' | 'Quarterly' | 'Annual';
  category: 'Channel' | 'Campaign' | 'Content Production' | 'Agency & Vendor' | 'Martech & Ops';
  name: string;
  plannedAmount: number;
  actualAmount: number;
  approvalStatus: 'Draft' | 'Submitted' | 'Under Review' | 'Approved' | 'Rejected' | 'Revised';
  owner: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface KpiRecordItem {
  id: string;
  projectId: string;
  category:
    | 'Awareness'
    | 'Engagement'
    | 'Acquisition'
    | 'Conversion'
    | 'Revenue'
    | 'Retention'
    | 'Loyalty';
  name: string;
  formula: string;
  unit: string;
  baseline: number;
  target: number;
  actual: number;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly';
  source: string;
  owner: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface Workspace {
  id: string;
  name: string;
  industry: string;
  ownerId: string;
  createdAt?: unknown;
}

export interface WorkspaceMember {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: WorkspaceRole;
  addedAt?: unknown;
}

export interface DataRecord {
  id: string;
  projectId?: string;
  moduleId: string;
  submoduleId: string;
  epistemicType: EpistemicType;
  title: string;
  metricKey: string;
  numericValue: number;
  unit: string;
  notes: string;
  sourceLabel: string;
  createdBy: string;
  createdByEmail: string;
  createdAt?: unknown;
}

export interface ModuleOutputRecord {
  id: string;
  projectId?: string;
  moduleId: string;
  submoduleId: string;
  submoduleTitle: string;
  epistemicType: 'ai_hypothesis' | 'simulation' | 'forecast';
  status: FrameworkStatus;
  version: number;
  promptContext: string;
  promptVersion: string;
  aiModel: string;
  generationTimeMs: number;
  userFeedback?: 'helpful' | 'needs_revision' | null;
  framework: StandardFrameworkOutput;
  pythonResult?: Record<string, unknown> | null;
  createdBy: string;
  createdByEmail: string;
  createdAt?: unknown;
}

export interface ApprovalRequest {
  id: string;
  projectId?: string;
  moduleId: string;
  submoduleId: string;
  actionType: string;
  targetSystem: string;
  summary: string;
  riskLevel: 'rendah' | 'sedang' | 'tinggi';
  payloadPreview: string;
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  requestedBy: string;
  requestedByEmail: string;
  reviewedBy?: string;
  reviewedByEmail?: string;
  reviewNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  moduleId: string;
  epistemicType: string;
  summary: string;
  createdAt?: unknown;
}

// ==========================================
// PHASE 5–7 ENTITIES
// ==========================================

export interface SyntheticPersonaBehavioralParams {
  priceSensitivity: number; // 0..1
  qualityPreference: number; // 0..1
  brandAffinity: number; // 0..1
  promotionResponsiveness: number; // 0..1
  purchaseMotivation: number; // 0..1
  perceivedRisk: number; // 0..1
  conveniencePreference: number; // 0..1
  purchaseFrequency: number; // 0..1
  switchingTendency: number; // 0..1
  customerLoyalty: number; // 0..1
}

export interface SyntheticPersonaEntity {
  id: string;
  projectId: string;
  linkedPersonaId?: string;
  name: string;
  segment: string;
  archetype: string;
  painPoints: string;
  preferredChannels: string;
  purchaseObjection: string;
  sourceType: 'Actual Data' | 'AI Hypothesis';
  behavioralParameters: SyntheticPersonaBehavioralParams;
  createdBy: string;
  createdAt?: unknown;
}

export interface SimulationRunRecord {
  id: string;
  projectId: string;
  moduleId: string; // M13..M26
  scenarioName: string;
  scenarioType: string;
  modelVersion: string;
  epistemicType: EpistemicType;
  parameters: Record<string, unknown>;
  pythonMetrics?: Record<string, unknown> | null;
  aiAnalysis?: Record<string, unknown> | null;
  assumptionsSummary: string;
  status: 'Draft' | 'Completed' | 'Calibrated' | 'Archived';
  createdBy: string;
  createdByEmail: string;
  createdAt?: unknown;
}

export interface DecisionCriterion {
  id: string;
  label: string;
  weight: number; // 0..100
  isCostCriterion: boolean;
}

export interface DecisionAlternative {
  id: string;
  title: string;
  description: string;
  scores: Record<string, number>; // 1..10 per criterion
  weightedScore: number;
  whatWeGain: string;
  whatWeSacrifice: string;
  whatCouldGoWrong: string;
  requiredResources: string;
  assumptionsToHold: string;
}

export interface DecisionCaseRecord {
  id: string;
  projectId: string;
  title: string;
  marketingProblem: string;
  budgetConstraint: number;
  riskTolerance: 'Rendah' | 'Sedang' | 'Tinggi';
  timeHorizon: string;
  criteria: DecisionCriterion[];
  alternatives: DecisionAlternative[];
  selectedAlternativeId: string;
  recommendedSummary: string;
  challengeCritique?: string;
  expectedOutcome: string;
  actualOutcome: string;
  status: 'Evaluating' | 'Approved' | 'Executed' | 'Reviewed';
  createdBy: string;
  createdByEmail: string;
  createdAt?: unknown;
}

export type OpportunityStatus =
  | 'Identified'
  | 'Under Research'
  | 'Validation'
  | 'Validated'
  | 'Rejected'
  | 'Ready for Execution';

export interface MarketOpportunityRecord {
  id: string;
  projectId: string;
  title: string;
  targetSegment: string;
  unmetNeedEvidence: string;
  competitorGap: string;
  valueProposition: string;
  opportunityScore: number;
  scores: {
    marketDemand: number;
    painSeverity: number;
    competitiveGap: number;
    revenuePotential: number;
    profitability: number;
    businessCapability: number;
    feasibility: number;
    strategicFit: number;
  };
  validationPlan: string;
  mvpRecommendation: string;
  status: OpportunityStatus;
  createdBy: string;
  createdAt?: unknown;
}

export interface PredictionModelRecord {
  id: string;
  projectId: string;
  modelName: string;
  modelType: 'Logistic Regression (Churn)' | 'Repeat Purchase Propensity' | 'Predictive CLV' | 'Demand Forecast';
  modelVersion: string;
  datasetRows: number;
  positiveRatePct: number;
  featureColumns: string[];
  evaluationMetrics: {
    precision: number;
    recall: number;
    f1Score: number;
    rocAuc: number;
    prAuc: number;
    calibrationBrier: number;
    mae: number;
    rmse: number;
    confusionMatrix: { tp: number; fp: number; tn: number; fn: number };
  };
  dataReadinessStatus: 'Ready' | 'Insufficient Data';
  driftStatus: 'Nominal' | 'Monitor Drift';
  topFeatures: { feature: string; weight: number }[];
  recommendationsSummary: string;
  createdBy: string;
  createdAt?: unknown;
}

export type WorkflowTaskStatus =
  | 'Backlog'
  | 'Planned'
  | 'In Progress'
  | 'Review'
  | 'Approved'
  | 'Completed'
  | 'Blocked';

export interface AutonomousTaskItem {
  id: string;
  title: string;
  description: string;
  priority: 'P1' | 'P2' | 'P3';
  ownerRole: string;
  dueDate: string;
  estimatedDays: number;
  dependsOnTaskIds: string[];
  dependencyType: 'Finish-to-Start' | 'Start-to-Start' | 'Finish-to-Finish';
  deliverable: string;
  status: WorkflowTaskStatus;
  approvalLevel: 'Level 1 - Advisory' | 'Level 2 - Drafting' | 'Level 3 - Approved Execution' | 'Level 4 - Restricted';
}

export interface AutonomousWorkflowRecord {
  id: string;
  projectId: string;
  campaignName: string;
  objective: string;
  channelMix: string;
  budget: number;
  launchDate: string;
  completionDate: string;
  loopStage:
    | 'OBSERVE'
    | 'ANALYZE'
    | 'IDENTIFY OPPORTUNITY'
    | 'GENERATE PLAN'
    | 'VALIDATE'
    | 'REQUEST APPROVAL'
    | 'EXECUTE AUTHORIZED ACTION'
    | 'MONITOR'
    | 'EVALUATE'
    | 'OPTIMIZE';
  tasks: AutonomousTaskItem[];
  optimizationNotes: string;
  approvalStatus: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';
  createdBy: string;
  createdByEmail: string;
  createdAt?: unknown;
}
