# MarketingOS — System Architecture

## 1. High-Level Architecture
MarketingOS memisahkan tanggung jawab secara ketat antara antarmuka React/Vite, API server Express, mesin AI terstruktur, mesin kalkulasi & ML deterministik Python 3, serta persistensi multi-tenant Cloud Firestore.

1. **Frontend SPA (`src/`)**
   - Dibangun menggunakan React 19, TypeScript, Tailwind CSS v4 (Deep Navy Executive Cockpit `#0F1A2C`), dan Recharts 3.
   - Navigasi terorganisir menjadi **18 grup (`NAV_GROUPS`)** yang memetakan seluruh **30 modul (`M00`–`M27`, `REP`, `SET`)** pada Fase 1–7.
   - Mendukung isolasi multi-workspace dan multi-project di dalam satu akun pengguna, lengkap dengan `buildSelectiveModuleContext(...)` untuk meringkas konteks hulu ke modul Fase 5–7 tanpa membebani jendela token AI.
2. **Backend API & Auth Proxy (`server.ts`, `server/middleware/auth.ts`)**
   - Express 4 berjalan pada port 3000 (`vite.middlewares` di dev, `dist/` statis di production).
   - Seluruh endpoint kalkulasi dan AI (`/api/analytics/*`, `/api/ai/*`) dilindungi middleware `requireAuth` yang memverifikasi Firebase ID Token melalui `firebase-admin`.
3. **Deterministic Quantitative & ML Engine (`server/analytics/engine.py`, `runner.ts`)**
   - Express memanggil `python3` sebagai subprocess (`stdin`/`stdout` JSON) dengan validator parameter Zod.
   - Mengoperasikan **28 kalkulator deterministik & pipeline ML** di Fase 1–7 tanpa ketergantungan pada angka karangan LLM:
     - Fase 1–4: `business_financial_auto`, `financial_model_10`, `weighted_prioritization`, `five_forces_score`, dan 13 kalkulator growth/strategis lainnya.
     - Fase 5–7: `war_room_offer_eval`, `competitive_scenario_impact`, `what_if_sensitivity` (seed Monte Carlo = 42), `mcda_decision_scoring`, `digital_twin_sim`, `premortem_risk_matrix`, `whitespace_opportunity_score`, `strategy_stress_test`, `resource_optimizer` (dengan *Feasibility Gate*), `customer_ml_pipeline` (Regresi Logistik pure-Python dengan *Data Readiness Gate >= 30 baris*), dan `brand_perception_eval`.
4. **Multi-Agent & Strategic Decision AI Orchestrator (`server/ai/orchestrator.ts`)**
   - Menggunakan `@google/genai` (`gemini-4-hydrogen`) dengan `responseSchema` terstruktur dan validasi pasca-respons menggunakan Zod (`StandardFrameworkOutputSchema` & `PhaseIntelligenceOutputSchema`).
   - Memetakan 8 peran spesialis untuk Fase 1–4 serta 15 direktif intelijen keputusan (`M13`–`M27`) termasuk *AI Challenge Mode* (devil's advocate) dan tingkat otorisasi tindakan Level 1–4.
5. **Persistence & Governance (Cloud Firestore + `firestore.rules`)**
   - Single source of truth tersimpan di koleksi terisolasi `/workspaces/{workspaceId}/...` dengan RBAC (`admin`, `strategist`, `analyst`, `viewer`), Human-in-the-Loop approvals, dan append-only audit log.
