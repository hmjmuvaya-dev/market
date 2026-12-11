# Security Specification — MarketingOS Firestore Rules

## 1. Data Invariants
1. Setiap workspace terisolasi total: hanya anggota terdaftar pada `/workspaces/{workspaceId}/members/{request.auth.uid}` yang dapat membaca data workspace tersebut.
2. Pengguna dengan peran `viewer` hanya memiliki akses baca dan tidak dapat membuat, mengubah, atau menghapus konteks bisnis, catatan data, output modul, atau persetujuan.
3. Persetujuan Human-in-the-Loop (`/approvals/{approvalId}`) hanya dapat diubah statusnya dari `pending` ke `approved`/`rejected` atau dari `approved` ke `executed` oleh peran `admin` atau `strategist`.
4. Log audit (`/auditLogs/{logId}`) bersifat append-only (hanya `create`, mutasi `update` dan `delete` ditolak mutlak).
5. PII pengguna (`/users/{userId}`) hanya dapat diakses oleh pemilik UID yang terverifikasi.
6. Seluruh entitas Fase 5–7 (`/syntheticPersonas`, `/simulationRuns`, `/decisionCases`, `/marketOpportunities`, `/predictionModels`, `/autonomousWorkflows`) wajib memiliki `projectId`, `createdBy == request.auth.uid`, dan `createdAt == request.time`, serta hanya dapat dimodifikasi oleh peran `admin`, `strategist`, atau `analyst`.
7. Keputusan strategis yang di-approve (`/decisionCases`) serta alur kerja otonom (`/autonomousWorkflows`) berstatus `Approved`/`Rejected` hanya boleh disahkan oleh peran `admin` atau `strategist`.

## 2. The "Dirty Dozen" Attack Payloads (Wajib Ditolak `PERMISSION_DENIED`)
1. **Cross-Tenant Read**: Pengguna B mencoba membaca `/workspaces/ws-A/dataRecords/rec-1` padahal bukan anggota `ws-A`.
2. **Self-Assigned Admin Escalation**: Pengguna `viewer` mencoba membuat atau memperbarui `/workspaces/ws-A/members/{selfUid}` dengan `role: "admin"`.
3. **Shadow Field Injection**: Payload create `dataRecords` atau `simulationRuns` menyertakan field liar `isApprovedBySystem: true`.
4. **Identity Spoofing**: Pengguna mencoba menulis `dataRecords` atau `predictionModels` dengan `createdBy: "victim-uid"` yang berbeda dari `request.auth.uid`.
5. **Timestamp Forgery**: Payload create menyertakan `createdAt` mundur/palsu yang tidak sama dengan `request.time`.
6. **Viewer Write Bypass**: Pengguna berstatus `viewer` mencoba menulis `context/main`, `moduleOutputs`, `syntheticPersonas`, atau `autonomousWorkflows`.
7. **Approval Self-Execute Shortcut**: Pengguna `analyst` mencoba membuat `approvals` langsung dengan `status: "executed"` atau menyetujui `autonomousWorkflows` Level 3/4.
8. **Terminal State Reopen**: `admin` atau `analyst` mencoba mengubah `approvals` yang sudah berstatus `rejected` kembali menjadi `pending`.
9. **Audit Log Tampering**: Pengguna mencoba melakukan `update` atau `delete` pada dokumen `/workspaces/ws-A/auditLogs/log-1`.
10. **ID Poisoning**: Penyerang mencoba menulis dokumen dengan ID lebih dari 128 karakter atau mengandung karakter tidak valid (`../admin`).
11. **Unverified Email Bypass**: Token autentikasi dengan `email_verified: false` mencoba menulis ke koleksi bisnis.
12. **PII Blanket Read**: Pengguna terautentikasi mencoba membaca `/users/other-user-uid` untuk memanen email.
