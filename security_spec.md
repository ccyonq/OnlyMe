# OnlyMe — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin-Only Status Mutation**: Only the verified admin (`cc.yonq@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`) may create or update `/status/current`. Public visitors may read (`get`) `/status/current`, never `list`, `create`, `update`, or `delete`.
2. **Bounded Stats & Strings**: `fullness` and `energy` must always be integers in `[0, 100]`. `currentlyDoing` must be 1–120 chars, `mood` must be 1–80 chars, and `timeline` must be a list with at most 40 entries.
3. **Server Timestamp Integrity**: Every write to `/status/{statusId}` and `/boosts/{dateKey}` must set `updatedAt == request.time`.
4. **Atomic Daily Boost Increment**: Public visitors may only initialize today's `/boosts/{dateKey}` document with `count == 1` and `dateKey == dateKey` (path matching `YYYY-MM-DD`), or increment `count` by exactly `+1` (`incoming.count == existing.count + 1`). Arbitrary jumps, decrements, resets, or extra shadow fields are rejected.
5. **No Client Admin Self-Registration**: `/admins/{userId}` cannot be created, updated, or deleted from the client SDK, and cannot be blanket-listed.
6. **ID Poisoning Guard**: All document IDs (`statusId`, `dateKey`, `userId`) are validated with strict regex and length bounds (`<= 128` chars, `^[a-zA-Z0-9_-]+$`, and `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` for `dateKey`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Status Overwrite**: Anonymous user sends `setDoc(doc(db, 'status', 'current'), validStatus)` → `PERMISSION_DENIED`.
2. **Non-Admin Signed-In User Status Write**: Signed-in user `other@gmail.com` sends `updateDoc(doc(db, 'status', 'current'), { mood: 'hacked' })` → `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token with `email: 'cc.yonq@gmail.com'` and `email_verified: false` attempts write on `/status/current` → `PERMISSION_DENIED`.
4. **Shadow Field Injection on Status**: Admin sends `{ ...validStatus, isSuperAdmin: true }` → `PERMISSION_DENIED`.
5. **Stat Range Overflow**: Admin sends `fullness: 999` or `energy: -20` → `PERMISSION_DENIED`.
6. **Denial-of-Wallet String Bomb**: Admin sends `currentlyDoing` with a 50,000-character string → `PERMISSION_DENIED`.
7. **Unbounded Timeline Array Bomb**: Admin sends `timeline` with 41+ items or non-list type → `PERMISSION_DENIED`.
8. **Fake Client Timestamp**: Admin sends `updatedAt: new Date('2099-01-01')` instead of `serverTimestamp()` → `PERMISSION_DENIED`.
9. **Identity Spoofing on `updatedBy`**: Admin sends `updatedBy: 'some-other-uid'` → `PERMISSION_DENIED`.
10. **Boost Counter Jump / Reset Attack**: Visitor updates `/boosts/2026-11-28` with `{ count: 999999 }` or `{ count: 0 }` → `PERMISSION_DENIED`.
11. **Malformed Boost Date Key / Path Poisoning**: Visitor creates `/boosts/../../hack` or `/boosts/not-a-date` → `PERMISSION_DENIED`.
12. **Privilege Escalation into `/admins`**: Signed-in attacker attempts `setDoc(doc(db, 'admins', attackerUid), { email: 'attacker@example.com' })` → `PERMISSION_DENIED`.
