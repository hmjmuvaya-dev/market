# MarketingOS — API Documentation

Semua endpoint terlindungi mewajibkan header `Authorization: Bearer <Firebase_ID_Token>`.

## 1. Health Check
- **Endpoint:** `GET /api/health`
- **Auth:** Publik
- **Response `200 OK`:**
  ```json
  { "status": "ok", "service": "MarketingOS" }
  ```

## 2. Deterministic Python Analytics & ML Runner
- **Endpoint:** `POST /api/analytics/run`
- **Auth:** `requireAuth` (Firebase ID Token)
- **Request Body (`RunAnalyticsSchema`):**
  - `calculatorId`: salah satu dari **28 kalkulator**:
    - *Fase 1–4 (17)*: `business_financial_auto`, `financial_model_10`, `weighted_prioritization`, `five_forces_score`, `market_sizing`, `pricing_elasticity`, `aarrr_funnel`, `paid_media_roas`, `viral_k_factor`, `ab_test_power`, `cohort_nps`, `lead_scoring`, `unit_economics`, `budget_allocation`, `revenue_forecast`, `attribution_compare`, `ice_rice_score`
    - *Fase 5–7 (11)*: `war_room_offer_eval`, `competitive_scenario_impact`, `what_if_sensitivity`, `mcda_decision_scoring`, `digital_twin_sim`, `premortem_risk_matrix`, `whitespace_opportunity_score`, `strategy_stress_test`, `resource_optimizer`, `customer_ml_pipeline`, `brand_perception_eval`
  - `params`: objek parameter spesifik kalkulator.
- **Response `200 OK`:** Mengembalikan `summaryMetrics`, `breakdown`, `formulas`, `explicitAssumptions`, dan `epistemicType` (`actual_data`, `simulation`, `forecast`, atau `prediction`).

## 3. Generate 17-Section Strategic Framework (Fase 1–4)
- **Endpoint:** `POST /api/ai/generate-framework`
- **Auth:** `requireAuth`
- **Request Body (`GenerateFrameworkInputSchema`):** Memuat `moduleId`, `moduleTitle`, `submoduleId`, `submoduleTitle`, `focusQuestion`, `deliverableType`, `agentRole`, `supportsExternalAction`, `userObjective`, `businessContext`, `upstreamSummaries`, `relatedRecords`, dan opsional `pythonSimulation`.
- **Response `200 OK`:** Objek tervalidasi `StandardFrameworkOutputSchema` lengkap 17 komponen, ditambah `generationTimeMs`, `promptVersion`, dan `aiModel`.

## 4. Section-Level AI Framework Transformation
- **Endpoint:** `POST /api/ai/transform-section`
- **Auth:** `requireAuth`
- **Request Body (`TransformSectionInputSchema`):**
  - `mode`: `"regenerate_section" | "expand_analysis" | "simplify_explanation" | "alternative_strategy"`
  - `sectionKey`: kunci komponen framework target
  - `currentFramework`: objek framework aktif
  - `userInstruction`: arahan perbaikan pengguna
  - `businessContext`: konteks bisnis bersama
- **Response `200 OK`:** Mengembalikan `framework` tervalidasi ulang dan `generationTimeMs`.

## 5. Contextual AI Marketing Consultant Chat
- **Endpoint:** `POST /api/ai/chat`
- **Auth:** `requireAuth`
- **Request Body (`ConsultantChatInputSchema`):** Memuat `question`, `history` (maksimal 12 pesan), `businessContext`, `savedFrameworkSummaries`, dan `kpiSummaries`.
- **Response `200 OK`:** `{ "ok": true, "reply": "...", "referencedModules": [...], "assumptionsNoted": [...] }`.

## 6. Phase 5–7 Strategic Decision, Simulation & Agentic Intelligence
- **Endpoint:** `POST /api/ai/phase-intelligence`
- **Auth:** `requireAuth`
- **Request Body (`PhaseIntelligenceInputSchema`):** Memuat `moduleId` (`M13`–`M27`), `scenarioTitle`, `userPrompt`, `selectiveContext` (ringkasan proyek selektif lintas koleksi), opsional `pythonMetrics`, dan `extraInputs`.
- **Response `200 OK`:** `{ "ok": true, "intelligence": <ValidatedPhaseIntelligence>, "generationTimeMs": <number>, "aiModel": "gemini-4-hydrogen" }`, mencakup `executiveSummary`, `explanation`, `keyInsights`, `businessImplications`, `recommendations` (`P1`/`P2`/`P3`), `actionPlan` (berlabel `Level 1` s.d. `Level 4`), `kpis`, `assumptions`, `limitations`, `structuredItems`, dan `challengeCritique`.
