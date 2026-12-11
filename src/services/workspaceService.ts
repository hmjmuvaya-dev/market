import type { User } from 'firebase/auth';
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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ApprovalRequest,
  AssumptionEntry,
  AuditLogEntry,
  AutonomousWorkflowRecord,
  BudgetAllocationItem,
  BusinessContext,
  BusinessObjective,
  CampaignEntity,
  CompetitorEntity,
  DataRecord,
  DecisionCaseRecord,
  FrameworkStatus,
  KpiRecordItem,
  MarketOpportunityRecord,
  MarketingProject,
  ModuleOutputRecord,
  PersonaEntity,
  PredictionModelRecord,
  ProductEntity,
  SimulationRunRecord,
  StandardFrameworkOutput,
  SyntheticPersonaEntity,
  Workspace,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/marketingos';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '_');
}

export function createDefaultBusinessContext(
  companyName = '',
  industry = ''
): Omit<BusinessContext, 'updatedAt' | 'updatedBy'> {
  return {
    companyName,
    businessName: companyName,
    industry,
    businessCategory: industry,
    businessDescription: '',
    businessLocation: 'Jakarta, Indonesia',
    businessCoverage: 'Nasional (Indonesia)',
    businessModel: 'B2B SaaS',
    stage: 'Early Growth',
    businessSize: 'SME (11-50 Karyawan)',
    targetMarket: 'B2B & Mid-Market Indonesia',
    businessVision: '',
    businessMission: '',
    businessObjectivesSummary: '',
    currency: 'IDR',
    valueProposition: '',
    icpSummary: '',
    targetGeography: 'Jabodetabek, Bandung, Surabaya',
    productsSummary: '',
    brandTone: 'Profesional, analitis, berorientasi ROI',
    monthlyMarketingBudget: 50000000,
    currentMonthlyRevenue: 200000000,
    sellingPriceAvg: 1500000,
    productCostAvg: 450000,
    variableCostMonthly: 60000000,
    fixedCostMonthly: 55000000,
    salesTargetMonthly: 250000000,
    currentCac: 650000,
    averageOrderValue: 1500000,
    currentLtv: 4500000,
    grossMarginPct: 70,
    monthlyTraffic: 25000,
    leadToCustomerRatePct: 2.5,
    projectKnowledgeNotes: '',
  };
}

export function normalizeBusinessContext(raw: Partial<BusinessContext> | null): BusinessContext {
  const base = createDefaultBusinessContext(raw?.companyName || '', raw?.industry || '');
  return {
    ...base,
    ...raw,
    currency: raw?.currency === 'USD' ? 'USD' : 'IDR',
    monthlyMarketingBudget: Number(raw?.monthlyMarketingBudget) || 0,
    currentMonthlyRevenue: Number(raw?.currentMonthlyRevenue) || 0,
    sellingPriceAvg: Number(raw?.sellingPriceAvg) || 0,
    productCostAvg: Number(raw?.productCostAvg) || 0,
    variableCostMonthly: Number(raw?.variableCostMonthly) || 0,
    fixedCostMonthly: Number(raw?.fixedCostMonthly) || 0,
    salesTargetMonthly: Number(raw?.salesTargetMonthly) || 0,
    currentCac: Number(raw?.currentCac) || 0,
    averageOrderValue: Number(raw?.averageOrderValue) || 0,
    currentLtv: Number(raw?.currentLtv) || 0,
    grossMarginPct: Number(raw?.grossMarginPct) || 0,
    monthlyTraffic: Number(raw?.monthlyTraffic) || 0,
    leadToCustomerRatePct: Number(raw?.leadToCustomerRatePct) || 0,
  };
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email || 'Pengguna').slice(0, 120);
    const email = (user.email || '').slice(0, 200);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export interface WorkspaceRefItem {
  workspaceId: string;
  name: string;
  industry: string;
  role: WorkspaceRole;
}

export async function listUserWorkspaces(uid: string): Promise<WorkspaceRefItem[]> {
  const path = `users/${uid}/workspaceRefs`;
  try {
    const q = query(collection(db, 'users', uid, 'workspaceRefs'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        workspaceId: String(data.workspaceId || d.id),
        name: String(data.name || 'Workspace'),
        industry: String(data.industry || ''),
        role: (data.role as WorkspaceRole) || 'viewer',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function appendAuditLog(
  workspaceId: string,
  user: User,
  entry: Omit<AuditLogEntry, 'id' | 'actorUid' | 'actorEmail' | 'createdAt'>
): Promise<void> {
  const path = `workspaces/${workspaceId}/auditLogs`;
  try {
    await addDoc(collection(db, 'workspaces', workspaceId, 'auditLogs'), {
      actorUid: user.uid,
      actorEmail: (user.email || '').slice(0, 200),
      action: entry.action.slice(0, 120),
      moduleId: entry.moduleId.slice(0, 20),
      epistemicType: entry.epistemicType.slice(0, 40),
      summary: entry.summary.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function createWorkspace(
  user: User,
  params: {
    name: string;
    industry: string;
    initialContext: Omit<BusinessContext, 'updatedAt' | 'updatedBy'>;
  }
): Promise<WorkspaceRefItem> {
  const workspaceId = makeId('ws');
  const cleanName = params.name.trim().slice(0, 120);
  const cleanIndustry = params.industry.trim().slice(0, 120);

  try {
    await setDoc(doc(db, 'workspaces', workspaceId), {
      name: cleanName,
      industry: cleanIndustry,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'workspaces', workspaceId, 'members', user.uid), {
      uid: user.uid,
      email: (user.email || '').slice(0, 200),
      displayName: (user.displayName || user.email || 'Admin').slice(0, 120),
      role: 'admin',
      addedBy: user.uid,
      addedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'workspaces', workspaceId, 'projects', 'proj_default'), {
      name: `${cleanName} — Core Growth`,
      description: 'Proyek utama marketing intelligence dan perencanaan strategis bisnis.',
      status: 'active',
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });

    const normalizedCtx = normalizeBusinessContext({
      ...params.initialContext,
      companyName: (params.initialContext.companyName || cleanName).slice(0, 160),
      businessName: (params.initialContext.businessName || cleanName).slice(0, 160),
      industry: (params.initialContext.industry || cleanIndustry).slice(0, 160),
    });

    await setDoc(doc(db, 'workspaces', workspaceId, 'context', 'main'), {
      ...normalizedCtx,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'users', user.uid, 'workspaceRefs', workspaceId), {
      workspaceId,
      name: cleanName,
      industry: cleanIndustry,
      role: 'admin',
      createdAt: serverTimestamp(),
    });

    await appendAuditLog(workspaceId, user, {
      action: 'CREATE_WORKSPACE',
      moduleId: 'SET',
      epistemicType: 'actual_data',
      summary: `Workspace "${cleanName}" dibuat dengan proyek default dan peran Admin.`,
    });

    return {
      workspaceId,
      name: cleanName,
      industry: cleanIndustry,
      role: 'admin',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `workspaces/${workspaceId}`);
  }
}

export async function joinWorkspaceById(user: User, workspaceIdInput: string): Promise<WorkspaceRefItem> {
  const workspaceId = workspaceIdInput.trim();
  const memberPath = `workspaces/${workspaceId}/members/${user.uid}`;
  try {
    const memberSnap = await getDoc(doc(db, 'workspaces', workspaceId, 'members', user.uid));
    if (!memberSnap.exists()) {
      throw new Error('UID Anda belum terdaftar sebagai anggota pada workspace ini. Hubungi Admin workspace.');
    }
    const wsSnap = await getDoc(doc(db, 'workspaces', workspaceId));
    if (!wsSnap.exists()) {
      throw new Error('Workspace tidak ditemukan.');
    }
    const wsData = wsSnap.data() as Workspace;
    const memberData = memberSnap.data() as WorkspaceMember;

    await setDoc(doc(db, 'users', user.uid, 'workspaceRefs', workspaceId), {
      workspaceId,
      name: wsData.name,
      industry: wsData.industry,
      role: memberData.role,
      createdAt: serverTimestamp(),
    });

    return {
      workspaceId,
      name: wsData.name,
      industry: wsData.industry,
      role: memberData.role,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, memberPath);
  }
}

export async function listProjects(workspaceId: string): Promise<MarketingProject[]> {
  const path = `workspaces/${workspaceId}/projects`;
  try {
    const q = query(collection(db, 'workspaces', workspaceId, 'projects'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MarketingProject, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createProject(
  workspaceId: string,
  user: User,
  input: { name: string; description: string; status?: MarketingProject['status'] }
): Promise<MarketingProject> {
  const projectId = makeId('proj');
  const path = `workspaces/${workspaceId}/projects/${projectId}`;
  try {
    const payload = {
      name: input.name.trim().slice(0, 140),
      description: input.description.trim().slice(0, 1000),
      status: input.status || 'active',
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'workspaces', workspaceId, 'projects', projectId), payload);
    await appendAuditLog(workspaceId, user, {
      action: 'CREATE_PROJECT',
      moduleId: 'M00',
      epistemicType: 'actual_data',
      summary: `Membuat proyek baru "${payload.name}".`,
    });
    return { id: projectId, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getWorkspaceContext(workspaceId: string): Promise<BusinessContext | null> {
  const path = `workspaces/${workspaceId}/context/main`;
  try {
    const snap = await getDoc(doc(db, 'workspaces', workspaceId, 'context', 'main'));
    if (!snap.exists()) return null;
    return normalizeBusinessContext(snap.data() as Partial<BusinessContext>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveBusinessContext(
  workspaceId: string,
  user: User,
  ctx: BusinessContext
): Promise<void> {
  const path = `workspaces/${workspaceId}/context/main`;
  try {
    const payload = {
      companyName: (ctx.companyName || ctx.businessName || 'Perusahaan').slice(0, 160),
      businessName: (ctx.businessName || ctx.companyName || 'Perusahaan').slice(0, 160),
      industry: ctx.industry.slice(0, 160),
      businessCategory: (ctx.businessCategory || ctx.industry).slice(0, 160),
      businessDescription: (ctx.businessDescription || '').slice(0, 2000),
      businessLocation: (ctx.businessLocation || '').slice(0, 200),
      businessCoverage: (ctx.businessCoverage || '').slice(0, 200),
      businessModel: ctx.businessModel.slice(0, 80),
      stage: ctx.stage.slice(0, 80),
      businessSize: (ctx.businessSize || '').slice(0, 100),
      targetMarket: (ctx.targetMarket || '').slice(0, 300),
      businessVision: (ctx.businessVision || '').slice(0, 1000),
      businessMission: (ctx.businessMission || '').slice(0, 1000),
      businessObjectivesSummary: (ctx.businessObjectivesSummary || '').slice(0, 1000),
      currency: ctx.currency === 'USD' ? 'USD' : 'IDR',
      valueProposition: ctx.valueProposition.slice(0, 2000),
      icpSummary: ctx.icpSummary.slice(0, 2000),
      targetGeography: ctx.targetGeography.slice(0, 500),
      productsSummary: ctx.productsSummary.slice(0, 2000),
      brandTone: ctx.brandTone.slice(0, 500),
      monthlyMarketingBudget: Math.max(0, Number(ctx.monthlyMarketingBudget) || 0),
      currentMonthlyRevenue: Math.max(0, Number(ctx.currentMonthlyRevenue) || 0),
      sellingPriceAvg: Math.max(0, Number(ctx.sellingPriceAvg) || 0),
      productCostAvg: Math.max(0, Number(ctx.productCostAvg) || 0),
      variableCostMonthly: Math.max(0, Number(ctx.variableCostMonthly) || 0),
      fixedCostMonthly: Math.max(0, Number(ctx.fixedCostMonthly) || 0),
      salesTargetMonthly: Math.max(0, Number(ctx.salesTargetMonthly) || 0),
      currentCac: Math.max(0, Number(ctx.currentCac) || 0),
      averageOrderValue: Math.max(0, Number(ctx.averageOrderValue) || 0),
      currentLtv: Math.max(0, Number(ctx.currentLtv) || 0),
      grossMarginPct: Math.min(100, Math.max(0, Number(ctx.grossMarginPct) || 0)),
      monthlyTraffic: Math.max(0, Number(ctx.monthlyTraffic) || 0),
      leadToCustomerRatePct: Math.min(100, Math.max(0, Number(ctx.leadToCustomerRatePct) || 0)),
      projectKnowledgeNotes: ctx.projectKnowledgeNotes.slice(0, 4000),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'workspaces', workspaceId, 'context', 'main'), payload);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_BUSINESS_CONTEXT',
      moduleId: 'M01',
      epistemicType: 'actual_data',
      summary: `Memperbarui Konteks Bisnis & Profil SSOT untuk ${payload.companyName}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

async function listScopedCollection<T>(workspaceId: string, colName: string): Promise<T[]> {
  const path = `workspaces/${workspaceId}/${colName}`;
  try {
    const q = query(
      collection(db, 'workspaces', workspaceId, colName),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

async function createScopedDoc(
  workspaceId: string,
  colName: string,
  user: User,
  payload: Record<string, unknown>,
  audit: { action: string; moduleId: string; epistemicType: string; summary: string }
): Promise<string> {
  const path = `workspaces/${workspaceId}/${colName}`;
  try {
    const docRef = await addDoc(collection(db, 'workspaces', workspaceId, colName), {
      ...payload,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
    await appendAuditLog(workspaceId, user, audit);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

async function deleteScopedDoc(
  workspaceId: string,
  colName: string,
  id: string,
  user: User,
  audit: { action: string; moduleId: string; summary: string }
): Promise<void> {
  const path = `workspaces/${workspaceId}/${colName}/${id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, colName, id));
    await appendAuditLog(workspaceId, user, {
      ...audit,
      epistemicType: 'actual_data',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Products (M01)
export const listProducts = (workspaceId: string) =>
  listScopedCollection<ProductEntity>(workspaceId, 'products');

export async function createProduct(
  workspaceId: string,
  user: User,
  input: Omit<ProductEntity, 'id' | 'createdBy' | 'createdAt' | 'grossMarginPct'>
) {
  const sellingPrice = Math.max(0, Number(input.sellingPrice) || 0);
  const productCost = Math.max(0, Number(input.productCost) || 0);
  const grossMarginPct =
    sellingPrice > 0 ? Number((((sellingPrice - productCost) / sellingPrice) * 100).toFixed(2)) : 0;

  return createScopedDoc(
    workspaceId,
    'products',
    user,
    {
      projectId: input.projectId,
      name: input.name.slice(0, 160),
      category: input.category.slice(0, 100),
      description: input.description.slice(0, 1000),
      features: input.features.slice(0, 1000),
      functionalBenefits: input.functionalBenefits.slice(0, 1000),
      emotionalBenefits: input.emotionalBenefits.slice(0, 1000),
      problemsSolved: input.problemsSolved.slice(0, 1000),
      differentiation: input.differentiation.slice(0, 1000),
      sellingPrice,
      productCost,
      grossMarginPct,
      lifecycleStage: input.lifecycleStage,
      targetCustomer: input.targetCustomer.slice(0, 300),
    },
    {
      action: 'CREATE_PRODUCT',
      moduleId: 'M01',
      epistemicType: 'actual_data',
      summary: `Menambahkan produk/layanan "${input.name}" (Gross Margin ${grossMarginPct}%).`,
    }
  );
}

export const deleteProduct = (workspaceId: string, user: User, item: ProductEntity) =>
  deleteScopedDoc(workspaceId, 'products', item.id, user, {
    action: 'DELETE_PRODUCT',
    moduleId: 'M01',
    summary: `Menghapus produk "${item.name}".`,
  });

// Objectives (M01)
export const listObjectives = (workspaceId: string) =>
  listScopedCollection<BusinessObjective>(workspaceId, 'objectives');

export const createObjective = (
  workspaceId: string,
  user: User,
  input: Omit<BusinessObjective, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'objectives',
    user,
    {
      projectId: input.projectId,
      frameworkType: input.frameworkType,
      category: input.category,
      name: input.name.slice(0, 200),
      description: input.description.slice(0, 1000),
      baseline: Number(input.baseline) || 0,
      target: Number(input.target) || 0,
      unit: input.unit.slice(0, 40),
      timeHorizon: input.timeHorizon.slice(0, 60),
      kpi: input.kpi.slice(0, 120),
      owner: input.owner.slice(0, 100),
      status: input.status,
    },
    {
      action: 'CREATE_OBJECTIVE',
      moduleId: 'M01',
      epistemicType: 'actual_data',
      summary: `Menambahkan target ${input.frameworkType} (${input.category}): "${input.name}".`,
    }
  );

export const deleteObjective = (workspaceId: string, user: User, item: BusinessObjective) =>
  deleteScopedDoc(workspaceId, 'objectives', item.id, user, {
    action: 'DELETE_OBJECTIVE',
    moduleId: 'M01',
    summary: `Menghapus objektif "${item.name}".`,
  });

// Assumptions (M01)
export const listAssumptions = (workspaceId: string) =>
  listScopedCollection<AssumptionEntry>(workspaceId, 'assumptions');

export const createAssumption = (
  workspaceId: string,
  user: User,
  input: Omit<AssumptionEntry, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'assumptions',
    user,
    {
      projectId: input.projectId,
      name: input.name.slice(0, 200),
      description: input.description.slice(0, 1000),
      relatedModule: input.relatedModule.slice(0, 20),
      valueText: input.valueText.slice(0, 200),
      source: input.source.slice(0, 200),
      classification: input.classification,
      confidence: input.confidence,
      validationStatus: input.validationStatus,
    },
    {
      action: 'CREATE_ASSUMPTION',
      moduleId: 'M01',
      epistemicType: 'assumption',
      summary: `Mencatat asumsi "${input.name}" (${input.classification}).`,
    }
  );

export async function updateAssumptionStatus(
  workspaceId: string,
  user: User,
  item: AssumptionEntry,
  validationStatus: AssumptionEntry['validationStatus']
): Promise<void> {
  const path = `workspaces/${workspaceId}/assumptions/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'assumptions', item.id), {
      validationStatus,
    });
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_ASSUMPTION_STATUS',
      moduleId: 'M01',
      epistemicType: 'assumption',
      summary: `Status validasi asumsi "${item.name}" diubah menjadi ${validationStatus}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteAssumption = (workspaceId: string, user: User, item: AssumptionEntry) =>
  deleteScopedDoc(workspaceId, 'assumptions', item.id, user, {
    action: 'DELETE_ASSUMPTION',
    moduleId: 'M01',
    summary: `Menghapus asumsi "${item.name}".`,
  });

// Competitors (M04)
export const listCompetitors = (workspaceId: string) =>
  listScopedCollection<CompetitorEntity>(workspaceId, 'competitors');

export const createCompetitor = (
  workspaceId: string,
  user: User,
  input: Omit<CompetitorEntity, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'competitors',
    user,
    {
      projectId: input.projectId,
      name: input.name.slice(0, 160),
      tier: input.tier,
      businessModel: input.businessModel.slice(0, 120),
      pricingPosition: input.pricingPosition.slice(0, 120),
      valueProposition: input.valueProposition.slice(0, 1000),
      priceScore: Math.min(10, Math.max(1, Number(input.priceScore) || 5)),
      qualityScore: Math.min(10, Math.max(1, Number(input.qualityScore) || 5)),
      brandScore: Math.min(10, Math.max(1, Number(input.brandScore) || 5)),
      digitalScore: Math.min(10, Math.max(1, Number(input.digitalScore) || 5)),
      notes: input.notes.slice(0, 1000),
    },
    {
      action: 'CREATE_COMPETITOR',
      moduleId: 'M04',
      epistemicType: 'actual_data',
      summary: `Menambahkan profil kompetitor "${input.name}" (${input.tier}).`,
    }
  );

export const deleteCompetitor = (workspaceId: string, user: User, item: CompetitorEntity) =>
  deleteScopedDoc(workspaceId, 'competitors', item.id, user, {
    action: 'DELETE_COMPETITOR',
    moduleId: 'M04',
    summary: `Menghapus kompetitor "${item.name}".`,
  });

// Personas (M03)
export const listPersonas = (workspaceId: string) =>
  listScopedCollection<PersonaEntity>(workspaceId, 'personas');

export const createPersona = (
  workspaceId: string,
  user: User,
  input: Omit<PersonaEntity, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'personas',
    user,
    {
      projectId: input.projectId,
      name: input.name.slice(0, 160),
      sourceType: input.sourceType,
      demographics: input.demographics.slice(0, 400),
      location: input.location.slice(0, 200),
      goals: input.goals.slice(0, 800),
      painPoints: input.painPoints.slice(0, 800),
      buyingMotivation: input.buyingMotivation.slice(0, 600),
      priceSensitivity: input.priceSensitivity,
      preferredChannels: input.preferredChannels.slice(0, 400),
      objections: input.objections.slice(0, 600),
      decisionCriteria: input.decisionCriteria.slice(0, 600),
    },
    {
      action: 'CREATE_PERSONA',
      moduleId: 'M03',
      epistemicType: input.sourceType === 'Actual Data' ? 'actual_data' : 'ai_hypothesis',
      summary: `Menambahkan persona "${input.name}" (${input.sourceType}).`,
    }
  );

export const deletePersona = (workspaceId: string, user: User, item: PersonaEntity) =>
  deleteScopedDoc(workspaceId, 'personas', item.id, user, {
    action: 'DELETE_PERSONA',
    moduleId: 'M03',
    summary: `Menghapus persona "${item.name}".`,
  });

// Campaigns (M09)
export const listCampaigns = (workspaceId: string) =>
  listScopedCollection<CampaignEntity>(workspaceId, 'campaigns');

export const createCampaign = (
  workspaceId: string,
  user: User,
  input: Omit<CampaignEntity, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'campaigns',
    user,
    {
      projectId: input.projectId,
      name: input.name.slice(0, 200),
      objective: input.objective.slice(0, 300),
      channel: input.channel.slice(0, 120),
      targetAudience: input.targetAudience.slice(0, 300),
      startDate: input.startDate.slice(0, 20),
      endDate: input.endDate.slice(0, 20),
      status: input.status,
      plannedBudget: Math.max(0, Number(input.plannedBudget) || 0),
      actualBudget: Math.max(0, Number(input.actualBudget) || 0),
      plannedReach: Math.max(0, Number(input.plannedReach) || 0),
      actualReach: Math.max(0, Number(input.actualReach) || 0),
      plannedLeads: Math.max(0, Number(input.plannedLeads) || 0),
      actualLeads: Math.max(0, Number(input.actualLeads) || 0),
      plannedConversions: Math.max(0, Number(input.plannedConversions) || 0),
      actualConversions: Math.max(0, Number(input.actualConversions) || 0),
      plannedRevenue: Math.max(0, Number(input.plannedRevenue) || 0),
      actualRevenue: Math.max(0, Number(input.actualRevenue) || 0),
    },
    {
      action: 'CREATE_CAMPAIGN',
      moduleId: 'M09',
      epistemicType: 'actual_data',
      summary: `Menambahkan kampanye "${input.name}" pada kanal ${input.channel}.`,
    }
  );

export async function updateCampaignExecution(
  workspaceId: string,
  user: User,
  item: CampaignEntity,
  patch: Partial<
    Pick<
      CampaignEntity,
      'status' | 'actualBudget' | 'actualReach' | 'actualLeads' | 'actualConversions' | 'actualRevenue'
    >
  >
): Promise<void> {
  const path = `workspaces/${workspaceId}/campaigns/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'campaigns', item.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_CAMPAIGN_EXECUTION',
      moduleId: 'M09',
      epistemicType: 'actual_data',
      summary: `Memperbarui realisasi/status kampanye "${item.name}".`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteCampaign = (workspaceId: string, user: User, item: CampaignEntity) =>
  deleteScopedDoc(workspaceId, 'campaigns', item.id, user, {
    action: 'DELETE_CAMPAIGN',
    moduleId: 'M09',
    summary: `Menghapus kampanye "${item.name}".`,
  });

// Budgets (M10)
export const listBudgets = (workspaceId: string) =>
  listScopedCollection<BudgetAllocationItem>(workspaceId, 'budgets');

export const createBudgetItem = (
  workspaceId: string,
  user: User,
  input: Omit<BudgetAllocationItem, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'budgets',
    user,
    {
      projectId: input.projectId,
      period: input.period,
      category: input.category,
      name: input.name.slice(0, 200),
      plannedAmount: Math.max(0, Number(input.plannedAmount) || 0),
      actualAmount: Math.max(0, Number(input.actualAmount) || 0),
      approvalStatus: input.approvalStatus,
      owner: input.owner.slice(0, 120),
    },
    {
      action: 'CREATE_BUDGET_LINE',
      moduleId: 'M10',
      epistemicType: 'forecast',
      summary: `Menambahkan pos anggaran "${input.name}" (${input.period}).`,
    }
  );

export async function updateBudgetApproval(
  workspaceId: string,
  user: User,
  item: BudgetAllocationItem,
  approvalStatus: BudgetAllocationItem['approvalStatus'],
  actualAmount?: number
): Promise<void> {
  const path = `workspaces/${workspaceId}/budgets/${item.id}`;
  try {
    const patch: Record<string, unknown> = { approvalStatus };
    if (typeof actualAmount === 'number') {
      patch.actualAmount = Math.max(0, actualAmount);
    }
    await updateDoc(doc(db, 'workspaces', workspaceId, 'budgets', item.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_BUDGET_STATUS',
      moduleId: 'M10',
      epistemicType: 'actual_data',
      summary: `Status anggaran "${item.name}" diubah menjadi ${approvalStatus}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteBudgetItem = (workspaceId: string, user: User, item: BudgetAllocationItem) =>
  deleteScopedDoc(workspaceId, 'budgets', item.id, user, {
    action: 'DELETE_BUDGET_LINE',
    moduleId: 'M10',
    summary: `Menghapus pos anggaran "${item.name}".`,
  });

// KPIs (M11)
export const listKpis = (workspaceId: string) =>
  listScopedCollection<KpiRecordItem>(workspaceId, 'kpis');

export const createKpiItem = (
  workspaceId: string,
  user: User,
  input: Omit<KpiRecordItem, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'kpis',
    user,
    {
      projectId: input.projectId,
      category: input.category,
      name: input.name.slice(0, 160),
      formula: input.formula.slice(0, 300),
      unit: input.unit.slice(0, 40),
      baseline: Number(input.baseline) || 0,
      target: Number(input.target) || 0,
      actual: Number(input.actual) || 0,
      frequency: input.frequency,
      source: input.source.slice(0, 160),
      owner: input.owner.slice(0, 120),
    },
    {
      action: 'CREATE_KPI',
      moduleId: 'M11',
      epistemicType: 'actual_data',
      summary: `Menambahkan KPI "${input.name}" (${input.category}).`,
    }
  );

export async function updateKpiActual(
  workspaceId: string,
  user: User,
  item: KpiRecordItem,
  actual: number
): Promise<void> {
  const path = `workspaces/${workspaceId}/kpis/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'kpis', item.id), {
      actual: Number(actual) || 0,
    });
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_KPI_ACTUAL',
      moduleId: 'M11',
      epistemicType: 'actual_data',
      summary: `Memperbarui realisasi KPI "${item.name}" menjadi ${actual} ${item.unit}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteKpiItem = (workspaceId: string, user: User, item: KpiRecordItem) =>
  deleteScopedDoc(workspaceId, 'kpis', item.id, user, {
    action: 'DELETE_KPI',
    moduleId: 'M11',
    summary: `Menghapus KPI "${item.name}".`,
  });

// Data Records (All modules + CSV/JSON upload)
export const listWorkspaceDataRecords = (workspaceId: string) =>
  listScopedCollection<DataRecord>(workspaceId, 'dataRecords');

export async function createDataRecord(
  workspaceId: string,
  user: User,
  input: Omit<DataRecord, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>
): Promise<string> {
  const path = `workspaces/${workspaceId}/dataRecords`;
  try {
    const payload: Record<string, unknown> = {
      moduleId: input.moduleId.slice(0, 16),
      submoduleId: input.submoduleId.slice(0, 32),
      epistemicType: input.epistemicType,
      title: input.title.slice(0, 200),
      metricKey: input.metricKey.slice(0, 100),
      numericValue: Number(input.numericValue) || 0,
      unit: input.unit.slice(0, 40),
      notes: input.notes.slice(0, 2000),
      sourceLabel: input.sourceLabel.slice(0, 200),
      createdBy: user.uid,
      createdByEmail: (user.email || '').slice(0, 200),
      createdAt: serverTimestamp(),
    };
    if (input.projectId) {
      payload.projectId = input.projectId;
    }
    const docRef = await addDoc(collection(db, 'workspaces', workspaceId, 'dataRecords'), payload);
    await appendAuditLog(workspaceId, user, {
      action: 'CREATE_DATA_RECORD',
      moduleId: input.moduleId,
      epistemicType: input.epistemicType,
      summary: `Mencatat ${input.epistemicType}: "${input.title}" (${input.numericValue} ${input.unit}).`,
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeDataRecord(
  workspaceId: string,
  user: User,
  record: DataRecord
): Promise<void> {
  const path = `workspaces/${workspaceId}/dataRecords/${record.id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'dataRecords', record.id));
    await appendAuditLog(workspaceId, user, {
      action: 'DELETE_DATA_RECORD',
      moduleId: record.moduleId,
      epistemicType: record.epistemicType,
      summary: `Menghapus catatan "${record.title}".`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Module Outputs (Versioned 17-Part Frameworks)
export const listModuleOutputs = (workspaceId: string) =>
  listScopedCollection<ModuleOutputRecord>(workspaceId, 'moduleOutputs');

export async function saveModuleOutput(
  workspaceId: string,
  user: User,
  input: Omit<ModuleOutputRecord, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>
): Promise<string> {
  const path = `workspaces/${workspaceId}/moduleOutputs`;
  try {
    const payload: Record<string, unknown> = {
      moduleId: input.moduleId.slice(0, 16),
      submoduleId: input.submoduleId.slice(0, 32),
      submoduleTitle: input.submoduleTitle.slice(0, 200),
      epistemicType: input.epistemicType,
      status: input.status || 'Generated',
      version: Math.max(1, Number(input.version) || 1),
      promptContext: input.promptContext.slice(0, 2500),
      promptVersion: (input.promptVersion || 'marketingos-v2.0-17sec').slice(0, 60),
      aiModel: (input.aiModel || 'gemini-4-hydrogen').slice(0, 80),
      generationTimeMs: Math.max(0, Number(input.generationTimeMs) || 0),
      userFeedback: input.userFeedback ?? null,
      framework: input.framework,
      createdBy: user.uid,
      createdByEmail: (user.email || '').slice(0, 200),
      createdAt: serverTimestamp(),
    };
    if (input.projectId) {
      payload.projectId = input.projectId;
    }
    if (input.pythonResult) {
      payload.pythonResult = input.pythonResult;
    }
    const docRef = await addDoc(collection(db, 'workspaces', workspaceId, 'moduleOutputs'), payload);
    await appendAuditLog(workspaceId, user, {
      action: 'SAVE_MODULE_OUTPUT',
      moduleId: input.moduleId,
      epistemicType: input.epistemicType,
      summary: `Menyimpan versi v${payload.version} (${payload.status}) untuk ${input.submoduleTitle}.`,
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateModuleOutputRecord(
  workspaceId: string,
  user: User,
  record: ModuleOutputRecord,
  patch: {
    status?: FrameworkStatus;
    userFeedback?: 'helpful' | 'needs_revision' | null;
    framework?: StandardFrameworkOutput;
  }
): Promise<void> {
  const path = `workspaces/${workspaceId}/moduleOutputs/${record.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'moduleOutputs', record.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_FRAMEWORK_OUTPUT',
      moduleId: record.moduleId,
      epistemicType: record.epistemicType,
      summary: `Memperbarui ${record.submoduleTitle} v${record.version}${
        patch.status ? ` (Status: ${patch.status})` : ''
      }.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// Approvals (HITL)
export const listApprovals = (workspaceId: string) =>
  listScopedCollection<ApprovalRequest>(workspaceId, 'approvals');

export async function createApprovalRequest(
  workspaceId: string,
  user: User,
  input: Omit<
    ApprovalRequest,
    'id' | 'status' | 'requestedBy' | 'requestedByEmail' | 'createdAt' | 'updatedAt'
  >
): Promise<string> {
  const path = `workspaces/${workspaceId}/approvals`;
  try {
    const payload: Record<string, unknown> = {
      moduleId: input.moduleId.slice(0, 16),
      submoduleId: input.submoduleId.slice(0, 32),
      actionType: input.actionType.slice(0, 120),
      targetSystem: input.targetSystem.slice(0, 160),
      summary: input.summary.slice(0, 1000),
      riskLevel: input.riskLevel,
      payloadPreview: input.payloadPreview.slice(0, 4000),
      status: 'pending',
      requestedBy: user.uid,
      requestedByEmail: (user.email || '').slice(0, 200),
      createdAt: serverTimestamp(),
    };
    if (input.projectId) {
      payload.projectId = input.projectId;
    }
    const docRef = await addDoc(collection(db, 'workspaces', workspaceId, 'approvals'), payload);
    await appendAuditLog(workspaceId, user, {
      action: 'REQUEST_HUMAN_APPROVAL',
      moduleId: input.moduleId,
      epistemicType: 'ai_hypothesis',
      summary: `Mengajukan persetujuan manusia untuk aksi "${input.actionType}" pada ${input.targetSystem}.`,
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function reviewApprovalRequest(
  workspaceId: string,
  user: User,
  approval: ApprovalRequest,
  decision: 'approved' | 'rejected' | 'executed',
  reviewNote: string
): Promise<void> {
  const path = `workspaces/${workspaceId}/approvals/${approval.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'approvals', approval.id), {
      status: decision,
      reviewedBy: user.uid,
      reviewedByEmail: (user.email || '').slice(0, 200),
      reviewNote: reviewNote.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
    await appendAuditLog(workspaceId, user, {
      action: `APPROVAL_${decision.toUpperCase()}`,
      moduleId: approval.moduleId,
      epistemicType: 'actual_data',
      summary: `Keputusan ${decision} oleh ${user.email || user.uid} untuk "${approval.actionType}".`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// Members & Audit Logs
export async function listWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const path = `workspaces/${workspaceId}/members`;
  try {
    const q = query(collection(db, 'workspaces', workspaceId, 'members'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WorkspaceMember, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertWorkspaceMember(
  workspaceId: string,
  actor: User,
  member: { uid: string; email: string; displayName: string; role: WorkspaceRole },
  isUpdate: boolean
): Promise<void> {
  const cleanUid = member.uid.trim().replace(/[^a-zA-Z0-9_\-]/g, '');
  const path = `workspaces/${workspaceId}/members/${cleanUid}`;
  try {
    const ref = doc(db, 'workspaces', workspaceId, 'members', cleanUid);
    if (isUpdate) {
      await updateDoc(ref, {
        role: member.role,
        displayName: member.displayName.slice(0, 120),
      });
    } else {
      await setDoc(ref, {
        uid: cleanUid,
        email: member.email.slice(0, 200),
        displayName: member.displayName.slice(0, 120),
        role: member.role,
        addedBy: actor.uid,
        addedAt: serverTimestamp(),
      });
    }
    await appendAuditLog(workspaceId, actor, {
      action: isUpdate ? 'UPDATE_MEMBER_ROLE' : 'ADD_WORKSPACE_MEMBER',
      moduleId: 'SET',
      epistemicType: 'actual_data',
      summary: `${isUpdate ? 'Mengubah peran' : 'Menambahkan'} ${member.email} sebagai ${member.role}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export const listAuditLogs = (workspaceId: string) =>
  listScopedCollection<AuditLogEntry>(workspaceId, 'auditLogs');

// ==========================================
// PHASE 5–7 PERSISTENCE CRUD
// ==========================================

// Synthetic Personas (M13)
export const listSyntheticPersonas = (workspaceId: string) =>
  listScopedCollection<SyntheticPersonaEntity>(workspaceId, 'syntheticPersonas');

export const createSyntheticPersona = (
  workspaceId: string,
  user: User,
  input: Omit<SyntheticPersonaEntity, 'id' | 'createdBy' | 'createdAt'>
) => {
  const payload: Record<string, unknown> = {
    projectId: input.projectId,
    name: input.name.slice(0, 160),
    segment: input.segment.slice(0, 160),
    archetype: input.archetype.slice(0, 300),
    painPoints: input.painPoints.slice(0, 800),
    preferredChannels: input.preferredChannels.slice(0, 400),
    purchaseObjection: input.purchaseObjection.slice(0, 600),
    sourceType: input.sourceType,
    behavioralParameters: input.behavioralParameters,
  };
  if (input.linkedPersonaId) {
    payload.linkedPersonaId = input.linkedPersonaId;
  }
  return createScopedDoc(workspaceId, 'syntheticPersonas', user, payload, {
    action: 'CREATE_SYNTHETIC_PERSONA',
    moduleId: 'M13',
    epistemicType: input.sourceType === 'Actual Data' ? 'actual_data' : 'ai_hypothesis',
    summary: `Membuat persona sintetis "${input.name}" (${input.segment}) untuk Customer War Room.`,
  });
};

export const deleteSyntheticPersona = (
  workspaceId: string,
  user: User,
  item: SyntheticPersonaEntity
) =>
  deleteScopedDoc(workspaceId, 'syntheticPersonas', item.id, user, {
    action: 'DELETE_SYNTHETIC_PERSONA',
    moduleId: 'M13',
    summary: `Menghapus persona sintetis "${item.name}".`,
  });

// Simulation Runs (M13–M26)
export const listSimulationRuns = (workspaceId: string) =>
  listScopedCollection<SimulationRunRecord>(workspaceId, 'simulationRuns');

export const createSimulationRun = (
  workspaceId: string,
  user: User,
  input: Omit<SimulationRunRecord, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'simulationRuns',
    user,
    {
      projectId: input.projectId,
      moduleId: input.moduleId.slice(0, 16),
      scenarioName: input.scenarioName.slice(0, 200),
      scenarioType: input.scenarioType.slice(0, 120),
      modelVersion: (input.modelVersion || 'sim-v1.0').slice(0, 40),
      epistemicType: input.epistemicType,
      parameters: input.parameters,
      pythonMetrics: input.pythonMetrics ?? null,
      aiAnalysis: input.aiAnalysis ?? null,
      assumptionsSummary: input.assumptionsSummary.slice(0, 1500),
      status: input.status,
      createdByEmail: (user.email || '').slice(0, 200),
    },
    {
      action: 'SAVE_SIMULATION_RUN',
      moduleId: input.moduleId,
      epistemicType: input.epistemicType,
      summary: `Menyimpan skenario simulasi "${input.scenarioName}" (${input.moduleId}).`,
    }
  );

export async function updateSimulationStatus(
  workspaceId: string,
  user: User,
  item: SimulationRunRecord,
  patch: Partial<Pick<SimulationRunRecord, 'status' | 'pythonMetrics' | 'aiAnalysis'>>
): Promise<void> {
  const path = `workspaces/${workspaceId}/simulationRuns/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'simulationRuns', item.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_SIMULATION_RUN',
      moduleId: item.moduleId,
      epistemicType: item.epistemicType,
      summary: `Memperbarui simulasi "${item.scenarioName}" (${patch.status || item.status}).`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteSimulationRun = (
  workspaceId: string,
  user: User,
  item: SimulationRunRecord
) =>
  deleteScopedDoc(workspaceId, 'simulationRuns', item.id, user, {
    action: 'DELETE_SIMULATION_RUN',
    moduleId: item.moduleId,
    summary: `Menghapus log simulasi "${item.scenarioName}".`,
  });

// Decision Cases (M17)
export const listDecisionCases = (workspaceId: string) =>
  listScopedCollection<DecisionCaseRecord>(workspaceId, 'decisionCases');

export const createDecisionCase = (
  workspaceId: string,
  user: User,
  input: Omit<DecisionCaseRecord, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'decisionCases',
    user,
    {
      projectId: input.projectId,
      title: input.title.slice(0, 200),
      marketingProblem: input.marketingProblem.slice(0, 1200),
      budgetConstraint: Math.max(0, Number(input.budgetConstraint) || 0),
      riskTolerance: input.riskTolerance,
      timeHorizon: input.timeHorizon.slice(0, 80),
      criteria: input.criteria,
      alternatives: input.alternatives,
      selectedAlternativeId: input.selectedAlternativeId.slice(0, 120),
      recommendedSummary: input.recommendedSummary.slice(0, 1500),
      challengeCritique: (input.challengeCritique || '').slice(0, 2500),
      expectedOutcome: input.expectedOutcome.slice(0, 1000),
      actualOutcome: input.actualOutcome.slice(0, 1000),
      status: input.status,
      createdByEmail: (user.email || '').slice(0, 200),
    },
    {
      action: 'CREATE_DECISION_CASE',
      moduleId: 'M17',
      epistemicType: 'simulation',
      summary: `Mencatat kasus keputusan strategis MCDA "${input.title}".`,
    }
  );

export async function updateDecisionCaseOutcome(
  workspaceId: string,
  user: User,
  item: DecisionCaseRecord,
  patch: Partial<
    Pick<
      DecisionCaseRecord,
      'status' | 'actualOutcome' | 'selectedAlternativeId' | 'challengeCritique' | 'recommendedSummary'
    >
  >
): Promise<void> {
  const path = `workspaces/${workspaceId}/decisionCases/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'decisionCases', item.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_DECISION_CASE',
      moduleId: 'M17',
      epistemicType: 'actual_data',
      summary: `Memperbarui keputusan "${item.title}" (${patch.status || item.status}).`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// Market Opportunities / White Space (M20)
export const listMarketOpportunities = (workspaceId: string) =>
  listScopedCollection<MarketOpportunityRecord>(workspaceId, 'marketOpportunities');

export const createMarketOpportunity = (
  workspaceId: string,
  user: User,
  input: Omit<MarketOpportunityRecord, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'marketOpportunities',
    user,
    {
      projectId: input.projectId,
      title: input.title.slice(0, 200),
      targetSegment: input.targetSegment.slice(0, 200),
      unmetNeedEvidence: input.unmetNeedEvidence.slice(0, 1000),
      competitorGap: input.competitorGap.slice(0, 1000),
      valueProposition: input.valueProposition.slice(0, 1000),
      opportunityScore: Math.min(100, Math.max(0, Number(input.opportunityScore) || 0)),
      scores: input.scores,
      validationPlan: input.validationPlan.slice(0, 1200),
      mvpRecommendation: input.mvpRecommendation.slice(0, 1000),
      status: input.status,
    },
    {
      action: 'CREATE_WHITE_SPACE_OPPORTUNITY',
      moduleId: 'M20',
      epistemicType: 'ai_hypothesis',
      summary: `Mencatat peluang white space "${input.title}" (Skor ${input.opportunityScore}/100).`,
    }
  );

export async function updateMarketOpportunityStatus(
  workspaceId: string,
  user: User,
  item: MarketOpportunityRecord,
  status: MarketOpportunityRecord['status']
): Promise<void> {
  const path = `workspaces/${workspaceId}/marketOpportunities/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'marketOpportunities', item.id), { status });
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_OPPORTUNITY_STATUS',
      moduleId: 'M20',
      epistemicType: 'actual_data',
      summary: `Status peluang "${item.title}" diubah menjadi ${status}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export const deleteMarketOpportunity = (
  workspaceId: string,
  user: User,
  item: MarketOpportunityRecord
) =>
  deleteScopedDoc(workspaceId, 'marketOpportunities', item.id, user, {
    action: 'DELETE_WHITE_SPACE_OPPORTUNITY',
    moduleId: 'M20',
    summary: `Menghapus peluang white space "${item.title}".`,
  });

// Prediction Models (M25)
export const listPredictionModels = (workspaceId: string) =>
  listScopedCollection<PredictionModelRecord>(workspaceId, 'predictionModels');

export const createPredictionModel = (
  workspaceId: string,
  user: User,
  input: Omit<PredictionModelRecord, 'id' | 'createdBy' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'predictionModels',
    user,
    {
      projectId: input.projectId,
      modelName: input.modelName.slice(0, 160),
      modelType: input.modelType,
      modelVersion: input.modelVersion.slice(0, 40),
      datasetRows: Math.max(0, Number(input.datasetRows) || 0),
      positiveRatePct: Math.max(0, Number(input.positiveRatePct) || 0),
      featureColumns: input.featureColumns,
      evaluationMetrics: input.evaluationMetrics,
      dataReadinessStatus: input.dataReadinessStatus,
      driftStatus: input.driftStatus,
      topFeatures: input.topFeatures,
      recommendationsSummary: input.recommendationsSummary.slice(0, 1500),
    },
    {
      action: 'REGISTER_PREDICTION_MODEL',
      moduleId: 'M25',
      epistemicType: 'prediction',
      summary: `Mendaftarkan model ML "${input.modelName}" (${input.dataReadinessStatus}, ${input.datasetRows} baris).`,
    }
  );

// Autonomous Workflows (M27)
export const listAutonomousWorkflows = (workspaceId: string) =>
  listScopedCollection<AutonomousWorkflowRecord>(workspaceId, 'autonomousWorkflows');

export const createAutonomousWorkflow = (
  workspaceId: string,
  user: User,
  input: Omit<AutonomousWorkflowRecord, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>
) =>
  createScopedDoc(
    workspaceId,
    'autonomousWorkflows',
    user,
    {
      projectId: input.projectId,
      campaignName: input.campaignName.slice(0, 200),
      objective: input.objective.slice(0, 600),
      channelMix: input.channelMix.slice(0, 300),
      budget: Math.max(0, Number(input.budget) || 0),
      launchDate: input.launchDate.slice(0, 20),
      completionDate: input.completionDate.slice(0, 20),
      loopStage: input.loopStage,
      tasks: input.tasks,
      optimizationNotes: input.optimizationNotes.slice(0, 1500),
      approvalStatus: input.approvalStatus,
      createdByEmail: (user.email || '').slice(0, 200),
    },
    {
      action: 'CREATE_AUTONOMOUS_WORKFLOW',
      moduleId: 'M27',
      epistemicType: 'ai_hypothesis',
      summary: `Membuat workflow kampanye terkelola "${input.campaignName}" (${input.tasks.length} tugas).`,
    }
  );

export async function updateAutonomousWorkflow(
  workspaceId: string,
  user: User,
  item: AutonomousWorkflowRecord,
  patch: Partial<
    Pick<AutonomousWorkflowRecord, 'tasks' | 'loopStage' | 'approvalStatus' | 'optimizationNotes'>
  >
): Promise<void> {
  const path = `workspaces/${workspaceId}/autonomousWorkflows/${item.id}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'autonomousWorkflows', item.id), patch);
    await appendAuditLog(workspaceId, user, {
      action: 'UPDATE_AUTONOMOUS_WORKFLOW',
      moduleId: 'M27',
      epistemicType: 'actual_data',
      summary: `Memperbarui workflow "${item.campaignName}" (Tahap: ${patch.loopStage || item.loopStage}).`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Selective Project-Scoped Context Builder (M13–M27)
 * Mencegah overload token dengan hanya mengambil ringkasan terkurasi per modul.
 */
export function buildSelectiveModuleContext(params: {
  moduleId: string;
  projectId: string;
  businessContext: BusinessContext | null;
  products: ProductEntity[];
  objectives: BusinessObjective[];
  assumptions: AssumptionEntry[];
  competitors: CompetitorEntity[];
  personas: PersonaEntity[];
  syntheticPersonas: SyntheticPersonaEntity[];
  campaigns: CampaignEntity[];
  budgets: BudgetAllocationItem[];
  kpis: KpiRecordItem[];
  outputs: ModuleOutputRecord[];
}): Record<string, unknown> {
  const byProject = <T extends { projectId?: string }>(items: T[]) =>
    items.filter((i) => !i.projectId || i.projectId === params.projectId);

  const products = byProject(params.products).slice(0, 6);
  const objectives = byProject(params.objectives).slice(0, 6);
  const assumptions = byProject(params.assumptions).slice(0, 8);
  const competitors = byProject(params.competitors).slice(0, 6);
  const personas = byProject(params.personas).slice(0, 6);
  const syntheticPersonas = byProject(params.syntheticPersonas).slice(0, 8);
  const campaigns = byProject(params.campaigns).slice(0, 8);
  const budgets = byProject(params.budgets).slice(0, 8);
  const kpis = byProject(params.kpis).slice(0, 10);
  const approvedOutputs = byProject(params.outputs)
    .filter((o) => o.status === 'Approved' || o.status === 'Generated')
    .slice(0, 6)
    .map((o) => ({
      moduleId: o.moduleId,
      title: o.submoduleTitle,
      status: o.status,
      keyFindings: o.framework.keyFindings.slice(0, 3),
    }));

  return {
    moduleId: params.moduleId,
    projectId: params.projectId,
    businessProfile: params.businessContext
      ? {
          companyName: params.businessContext.companyName,
          industry: params.businessContext.industry,
          businessModel: params.businessContext.businessModel,
          stage: params.businessContext.stage,
          currency: params.businessContext.currency,
          valueProposition: params.businessContext.valueProposition,
          icpSummary: params.businessContext.icpSummary,
          monthlyMarketingBudget: params.businessContext.monthlyMarketingBudget,
          currentMonthlyRevenue: params.businessContext.currentMonthlyRevenue,
          currentCac: params.businessContext.currentCac,
          currentLtv: params.businessContext.currentLtv,
          grossMarginPct: params.businessContext.grossMarginPct,
          leadToCustomerRatePct: params.businessContext.leadToCustomerRatePct,
        }
      : null,
    products: products.map((p) => ({
      name: p.name,
      sellingPrice: p.sellingPrice,
      grossMarginPct: p.grossMarginPct,
      differentiation: p.differentiation,
    })),
    objectives: objectives.map((o) => ({
      name: o.name,
      baseline: o.baseline,
      target: o.target,
      unit: o.unit,
      status: o.status,
    })),
    assumptions: assumptions.map((a) => ({
      name: a.name,
      classification: a.classification,
      validationStatus: a.validationStatus,
    })),
    competitors: competitors.map((c) => ({
      name: c.name,
      tier: c.tier,
      pricingPosition: c.pricingPosition,
      priceScore: c.priceScore,
      qualityScore: c.qualityScore,
    })),
    personas: personas.map((p) => ({
      name: p.name,
      sourceType: p.sourceType,
      priceSensitivity: p.priceSensitivity,
      painPoints: p.painPoints,
    })),
    syntheticPersonas: syntheticPersonas.map((sp) => ({
      name: sp.name,
      segment: sp.segment,
      sourceType: sp.sourceType,
      behavioralParameters: sp.behavioralParameters,
    })),
    campaigns: campaigns.map((c) => ({
      name: c.name,
      channel: c.channel,
      status: c.status,
      plannedBudget: c.plannedBudget,
      actualBudget: c.actualBudget,
      plannedRevenue: c.plannedRevenue,
      actualRevenue: c.actualRevenue,
    })),
    budgets: budgets.map((b) => ({
      name: b.name,
      category: b.category,
      plannedAmount: b.plannedAmount,
      actualAmount: b.actualAmount,
      approvalStatus: b.approvalStatus,
    })),
    kpis: kpis.map((k) => ({
      name: k.name,
      category: k.category,
      baseline: k.baseline,
      target: k.target,
      actual: k.actual,
    })),
    upstreamOutputs: approvedOutputs,
  };
}

