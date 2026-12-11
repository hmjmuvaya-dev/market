# MarketingOS — Known Issues & Architectural Notes

1. **Persistence Engine (Cloud Firestore vs PostgreSQL):**
   - Cloud SQL provisioning di lingkungan saat ini mengembalikan status `NO_VALID_PROJECT`. Sesuai konfigurasi infrastruktur aktif, seluruh persistensi produksi (termasuk 6 koleksi Fase 5–7) menggunakan **Cloud Firestore** dengan isolasi multi-tenant, validasi skema `firestore.rules`, dan autentikasi Firebase Auth.
2. **External Ad Platform & CRM Live Connectors:**
   - Belum ada sinkronisasi OAuth live ke Google Ads, Meta Ads Manager, TikTok Ads, atau CRM pihak ketiga karena akses OAuth eksternal belum dikonfigurasi oleh pengguna. Data aktual dapat diunggah melalui **Business Data Repository** (`M01`), diinput pada registri kampanye (`M09`) / KPI (`M11`), atau diunggah dalam format JSON/CSV pada **Customer Behavior Prediction Engine (`M25`)**.
3. **External Action Execution & Autonomous Agent Guardrails (HITL):**
   - Semua usulan aksi eksternal AI (`proposedExternalActions`) dan langkah `Autonomous Campaign Planner (M27)` berstatus `Level 3 - Approved Execution` atau `Level 4 - Restricted` tidak dapat mengeksekusi perubahan nyata di luar aplikasi tanpa persetujuan admin pada **Approval Center (`SET`)**.
4. **Python ML Training Scope (`M25`) & Live Browser Verification:**
   - Pipeline Logistic Regression pada `M25` dijalankan menggunakan Python 3 stdlib untuk menjaga keandalan runtime tanpa dependensi biner eksternal dan menolak melatih model bila dataset `< 30` baris atau kelas minoritas `< 4`. Pemanggilan `/api/ai/*` memerlukan `GEMINI_API_KEY` valid di runtime server.
