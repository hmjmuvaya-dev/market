# MarketingOS — Database Schema & Security Model

Data persisten dikelola menggunakan Cloud Firestore dengan validasi skema ketat di `firestore.rules` (terverifikasi via `@firebase/eslint-plugin-security-rules`) dan spesifikasi entitas di `firebase-blueprint.json`.

## Root Collections & Subcollections
- `/users/{userId}` — Profil pengguna privat (`uid`, `email`, `displayName`, `createdAt`, `updatedAt`).
- `/users/{userId}/workspaceRefs/{workspaceId}` — Indeks keanggotaan workspace dan peran pengguna.
- `/workspaces/{workspaceId}` — Dokumen induk workspace (`name`, `industry`, `ownerId`, `createdAt`).
  - `/members/{memberUid}` — Daftar anggota dan peran RBAC (`admin`, `strategist`, `analyst`, `viewer`).
  - `/projects/{projectId}` — Proyek pemasaran terisolasi di dalam workspace (`name`, `description`, `status`).
  - `/context/{contextId}` — Konteks bisnis bersama (profil bisnis, visi/misi, model monetisasi, baseline finansial, dan konteks target pasar).
  - `/products/{productId}` — Katalog produk/layanan beserta harga jual, HPP, fitur, manfaat fungsional/emosional, dan diferensiasi.
  - `/objectives/{objectiveId}` — Target SMART & OKR per kategori bisnis.
  - `/assumptions/{assumptionId}` — Registri asumsi dengan klasifikasi (`Actual Data`, `Estimated Assumption`, `AI Hypothesis`, `Simulated Forecast`) dan status validasi.
  - `/competitors/{competitorId}` — Profil kompetitor dan skor benchmarking.
  - `/personas/{personaId}` — Buyer persona dengan pemisahan eksplisit `Actual Data` vs `AI Hypothesis`.
  - `/campaigns/{campaignId}` — Rencana kampanye, workflow status, dan pelacakan Planned vs Actual.
  - `/budgets/{budgetId}` — Rencana anggaran pemasaran beserta status persetujuan (`Pending Approval`, `Approved`, `Rejected`).
  - `/kpis/{kpiId}` — Registri KPI 7 kategori (`Baseline`, `Target`, `Actual`).
  - `/dataRecords/{recordId}` — Repositori ledger epistemik dan data unggahan CSV/JSON tervalidasi.
  - `/moduleOutputs/{outputId}` — Output framework 17-bagian berversi (`version`, `status`, `promptVersion`, `aiModel`, `generationTimeMs`, `userFeedback`).
  - `/approvals/{approvalId}` — Antrean persetujuan Human-in-the-Loop (HITL) untuk aksi eksternal AI dan anggaran.
  - `/auditLogs/{logId}` — Jejak audit permanen bersifat append-only (dilarang update/delete melalui `firestore.rules`).
  - `/syntheticPersonas/{personaId}` *(Fase 5 · M13)* — Persona sintetis dengan 10 parameter perilaku (`0..1`) dan label sumber (`Actual Data` vs `AI Hypothesis`).
  - `/simulationRuns/{runId}` *(Fase 5–7 · M13–M26)* — Arsip eksekusi simulasi (`what_if`, `war_room`, `competitive`, `digital_twin`, `premortem`, `stress_test`, `resource_opt`, `autopsy`, `brand_perception`) lengkap dengan `modelVersion`, `epistemicType`, `pythonMetrics`, `aiAnalysis`, dan status (`Draft`, `Reviewed`, `Approved`, `Archived`).
  - `/decisionCases/{caseId}` *(Fase 5 · M17)* — Kasus keputusan MCDA (`criteria`, `alternatives`, `selectedAlternativeId`, `challengeCritique`, `expectedOutcome`, `actualOutcome`, `status`).
  - `/marketOpportunities/{oppId}` *(Fase 6 · M20)* — Portofolio peluang White Space beserta skor 8 kriteria, bukti kebutuhan belum terpenuhi, rencana validasi MVP, dan status pipeline.
  - `/predictionModels/{modelId}` *(Fase 7 · M25)* — Registri model ML (`LogisticRegression_v1`), jumlah baris dataset, `dataReadinessStatus`, metrik validasi hold-out (`precision`, `recall`, `f1Score`, `rocAuc`, `prAuc`, `calibrationBrier`), dan bobot fitur teratas.
  - `/autonomousWorkflows/{workflowId}` *(Fase 7 · M27)* — Rencana kampanye Agentic Loop (10 tahap), daftar tugas papan Kanban (`tasks`), catatan optimasi, dan status persetujuan manusia (`Pending Approval`, `Approved`, `Rejected`).

## Role-Based Access Control (RBAC)
- **admin**: Akses penuh workspace, manajemen anggota, persetujuan HITL, dan seluruh modul (`M00`–`M27`, `REP`, `SET`).
- **strategist**: Membuat dan memperbarui konteks, produk, objektif, framework AI, simulasi Fase 5–7, kasus MCDA, peluang white space, kampanye, workflow agen, dan anggaran.
- **analyst**: Membaca dan mencatat data ledger, asumsi, kompetitor, persona, persona sintetis, KPI, simulasi, dan model ML.
- **viewer**: Akses baca terbatas pada proyek dalam workspace.
- **Proteksi Payload Firestore**: `firestore.rules` memvalidasi `hasAll`, `hasOnly`, tipe data, batas panjang string, serta memaksa `createdAt == request.time`.
