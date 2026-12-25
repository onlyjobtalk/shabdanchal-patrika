# Security Specification — Shabdanchal Patrika CMS

## 1. Data Invariants
1. Only authenticated, email-verified administrators (`onlyjobtalk@gmail.com` or UIDs listed in `/admins/{uid}`) may create, update, or delete `/articles`, `/issues`, `/editorialBoard`, `/siteSettings`, or `/admins`.
2. Non-admin public visitors can only read `/articles` where `resource.data.status == 'published'`. Draft articles are strictly readable only by admins.
3. `/submissions` and `/messages` contain PII (`email`, `phone`, `name`). Public visitors may ONLY `create` documents with `status == 'new'` and `createdAt == request.time`, and MUST NOT `get`, `list`, `update`, or `delete` them. Only verified admins may read, update status, or delete them.
4. All document IDs are validated against `^[a-zA-Z0-9_\-]+$` (max 128 chars) on single-document operations.
5. All string fields enforce explicit `.size()` upper bounds matching `firebase-blueprint.json`. All arrays enforce `.size() <= MAX` and first-element type validation.
6. Immutable fields (`ownerId`, `createdAt`) cannot be altered after creation. Timestamps must equal `request.time` on creation/update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof**: Auth token `{ email: "onlyjobtalk@gmail.com", email_verified: false }` attempts write to `/articles/test` → `PERMISSION_DENIED`.
2. **Self-Assigned Admin Escalation**: Non-admin authenticated user creates `/admins/{ownUid}` → `PERMISSION_DENIED`.
3. **Draft Article Read Leak**: Unauthenticated user calls `getDoc('/articles/draft-paper')` where `status: 'draft'` → `PERMISSION_DENIED`.
4. **Unscoped Article List Leak**: Unauthenticated user lists `/articles` without `where('status', '==', 'published')` → `PERMISSION_DENIED`.
5. **Shadow Ghost Field on Article Create**: Admin sends `{ ...validArticle, isSuperVerified: true }` → `PERMISSION_DENIED`.
6. **Oversized Content Poisoning**: Admin sends `contentText` of length 80,000 (> 60,000 limit) → `PERMISSION_DENIED`.
7. **ID Poisoning**: Admin targets `/articles/bad$slug!with spaces` → `PERMISSION_DENIED`.
8. **PII Read Leak on Submissions**: Authenticated non-admin calls `getDocs('/submissions')` → `PERMISSION_DENIED`.
9. **PII Read Leak on Contact Messages**: Unauthenticated visitor calls `getDocs('/messages')` → `PERMISSION_DENIED`.
10. **Status Spoofing on Submission Create**: Visitor creates submission with `{ ...validSubmission, status: 'accepted' }` → `PERMISSION_DENIED`.
11. **Client Timestamp Forgery**: Visitor creates message with backdated `createdAt` instead of `serverTimestamp()` → `PERMISSION_DENIED`.
12. **Owner/CreatedAt Tampering on Update**: Admin updates `/articles/x` altering `createdAt` or `ownerId` → `PERMISSION_DENIED`.
