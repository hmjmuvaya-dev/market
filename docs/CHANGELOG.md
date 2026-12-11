# MarketingOS — Changelog

## [3.0.0] — 2026-12-10
### Added (Phases 5–7 Complete — 30 Modules)
- **Phase 5 — AI War Room & Decision Intelligence (`M13`–`M17`):** Menambahkan *AI Customer War Room* (`syntheticPersonas`, 10 parameter perilaku, 8 jenis penawaran), *Competitive Strategy Simulator* (10 skenario tekanan vs 9 strategi respons), *What-If Marketing Lab* (diminishing returns, Tornado ±15%, Monte Carlo N=400), *Strategy Dependency Map* (graf interaktif hulu-hilir & audit konflik AI), serta *AI Strategic Decision Room* (`decisionCases` MCDA dengan inversi kriteria biaya dan AI Challenge Mode).
- **Phase 6 — Advanced Marketing Intelligence (`M18`–`M23`):** Menambahkan *Marketing Digital Twin* (kalibrasi MAPE), *Campaign Pre-Mortem AI* (7 dimensi kesiapan & Launch Gate), *Market White Space Detector* (`marketOpportunities` 8 kriteria), *Strategy Stress Testing* (10 krisis ekstrem & radar ketahanan 5 dimensi), *Marketing Resource Optimizer* (dengan *Feasibility Gate* eksplisit), dan *Marketing Strategy Control Tower*.
- **Phase 7 — Predictive & Agentic AI (`M24`–`M27`):** Menambahkan *Marketing Strategy Autopsy* (10 kategori penyebab & 5 Whys RCA), *Customer Behavior Prediction Engine* (`predictionModels` Logistic Regression pure-Python dengan *Data Readiness Gate >= 30 baris*), *Brand Perception Simulator* (8 atribut radar & sentimen ulasan tanpa fabrikasi), dan *Autonomous Campaign Planner* (`autonomousWorkflows`, 10-tahap Agentic Loop, papan Kanban 7-kolom & HITL Approval Center wajib).
- **Database, Security Rules & Selective Context:** Penambahan 6 koleksi Firestore baru pada `firebase-blueprint.json` dan `firestore.rules` (lolos `@firebase/eslint-plugin-security-rules` dan terdeploy), serta `buildSelectiveModuleContext` untuk efisiensi konteks lintas modul.

## [2.0.0] — 2026-12-10
### Added & Upgraded
- **15 Navigation Groups & Executive Overview (`M00`–`M12`, `REP`, `SET`):** Restrukturisasi sidebar cockpit dengan pemantauan progres framework, Strategic Insight Feed, Priority Action Center, dan pengelola Multi-Project per workspace.
- **8-Agent Multi-Agent Orchestrator & 17-Section Schema:** Upgrade ke model `gemini-4-hydrogen` dengan 8 spesialisasi agen, validasi Zod `StandardFrameworkOutputSchema` 17 bagian, transformasi per bagian (`/api/ai/transform-section`), dan konsultan kontekstual (`/api/ai/chat`).
- **17 Deterministic Python 3 Calculators & Visualizations:** Penambahan 17 kalkulator deterministik dan komponen Recharts lintas modul Fase 1–4.
