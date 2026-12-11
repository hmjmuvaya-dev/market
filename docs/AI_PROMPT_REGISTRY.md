# MarketingOS — AI Prompt & Multi-Agent Registry

**Active Model:** `gemini-4-hydrogen`  
**Prompt Versions:** `marketingos-v2.0-17sec` (M01–M12) & `marketingos-v3.0-phase5-7` (M13–M27)  
**Schema Enforcement:** Gemini `responseSchema` + Zod (`StandardFrameworkOutputSchema`, `PhaseIntelligenceOutputSchema`)

## 1. Eight Specialist Agent Roles (Fase 1–4)
| Agent Role | Active Modules | Analytical Focus |
| :--- | :--- | :--- |
| `Business Analyst` | `M01`, `SET` | Ekonomi unit bisnis, struktur biaya, kapabilitas internal, dan deteksi gap konteks. |
| `Market Researcher` | `M02` | Sizing pasar TAM/SAM/SOM, PESTEL, Porter Five Forces, dan validasi kebutuhan riset primer. |
| `Customer Analyst` | `M03` | Segmentasi 7 dimensi, Persona (aktual vs hipotesis), JTBD, dan Customer Journey 7 tahap. |
| `Competitor Analyst` | `M04` | Pembandingan objektif kompetitor & Perceptual Map tanpa mengarang metrik internal pesaing. |
| `Marketing Strategist` | `M05`–`M08`, `M12` | Penyelarasan STP, USP, Value Proposition, 7P, Brand/IMC, dan arsitektur kanal digital. |
| `Campaign Planner` | `M09` | Translasi strategi menjadi 15-Part Campaign Brief, kalender eksekusi, dan rencana eksperimen A/B. |
| `Financial Analyst` | `M10` | Model 10 formula keuangan, ROMI berbasis gross profit, Break-Even ROAS, dan alokasi anggaran. |
| `Performance Analyst` | `M00`, `M11`, `REP` | Diagnosis 7-pertanyaan berbasis data aktual, perbandingan 6 model atribusi, dan kohort retensi. |

## 2. Phase 5–7 Strategic & Agentic Directives (`M13`–`M27`)
- **`M13` AI Customer War Room:** Evaluasi reaksi persona sintetis & keberatan penawaran tanpa mengklaim skor simulasi sebagai probabilitas empiris.
- **`M14` Competitive Strategy Simulator:** Pemodelan respons kompetitor dan pertahanan margin.
- **`M15` What-If Marketing Lab:** Interpretasi kuantitatif 7 poin atas sensitivitas Tornado, diminishing returns, dan rentang Monte Carlo P10–P90.
- **`M16` Strategy Dependency Map:** Audit sinkronisasi strategi hulu-hilir dan deteksi konflik antar-modul.
- **`M17` AI Strategic Decision Room:** Evaluasi trade-off MCDA (Gain vs Sacrifice) dan *AI Challenge Mode* (devil's advocate critique).
- **`M18` Marketing Digital Twin:** Interpretasi sebab-akibat sistem pemasaran dan celah kalibrasi MAPE vs data aktual.
- **`M19` Campaign Pre-Mortem AI:** Simulasi failure modes sebelum peluncuran & syarat wajib Launch Gate.
- **`M20` Market White Space Detector:** Analisis celah pasar & rencana smoke-test validasi demand nyata.
- **`M21` Strategy Stress Testing:** Skenario krisis ekstrem & Crisis Contingency Playbook.
- **`M22` Marketing Resource Optimizer:** Trade-off alokasi anggaran terkendala & bottleneck kapasitas tim.
- **`M23` Marketing Strategy Control Tower:** Ringkasan briefing mingguan eksekutif (anomali KPI, deviasi kampanye, dan HITL).
- **`M24` Marketing Strategy Autopsy:** Root Cause Analysis (5 Whys), kategorisasi 10 akar penyebab kegagalan, dan Recovery Plan.
- **`M25` Customer Behavior Prediction Engine:** Translasi bobot fitur Logistic Regression menjadi playbook retensi berbasis segmen risiko.
- **`M26` Brand Perception Simulator:** Pergeseran persepsi 8 atribut merek & pesan penyelarasan.
- **`M27` Autonomous Campaign Planner:** Penyusunan workflow 10-tahap Agentic Loop dengan penandaan otomatis aksi `Level 3 - Approved Execution` / `Level 4 - Restricted` untuk persetujuan manusia.

## 3. Epistemic Honesty Guardrail
Instruksi sistem melarang keras fabrikasi survei eksternal, data finansial kompetitor, maupun metrik akurasi ML tanpa dataset memadai. Model wajib memisahkan **Data Aktual**, **Hasil Python Deterministik**, **Asumsi**, **Simulasi/Prediksi**, dan **Hipotesis AI**.
