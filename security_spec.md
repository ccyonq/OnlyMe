# OnlyMe — Firestore Security Specification

## 1. Data Invariants
1. **Admin-Only Status Mutation**: Only the verified admin (`cc.yonq@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`) may create or update `/status/current`. Public visitors may read (`get`) `/status/current`, never `list`, `create`, `update`, or `delete`.
2. **Bounded Strings & Timeline**: `currentlyDoing` must be 1–120 chars, `mood` must be 1–80 chars, `statusUpdatedAt` must be a non-negative integer, `isMaintenance` (when present) must be a boolean, and `timeline` must be a list with at most 40 entries.
3. **Server Timestamp Integrity**: Every write to `/status/{statusId}` and `/boosts/{dateKey}` must set `updatedAt == request.time`.
4. **Atomic Daily Boost Increment**: Public visitors may only initialize today's `/boosts/{dateKey}` document with `count == 1` and `dateKey == dateKey` (`YYYY-MM-DD`), or increment `count` by exactly `+1` (`incoming.count == existing.count + 1`).
5. **No Client Admin Self-Registration**: `/admins/{userId}` cannot be created, updated, or deleted from the client SDK, and cannot be blanket-listed.
6. **ID Poisoning Guard**: All document IDs (`statusId`, `dateKey`, `userId`) are validated with strict regex and length bounds (`<= 128` chars).

## 2. Adversarial Test Cases ("Dirty Dozen")
1. Unauthenticated write to `/status/current` → `PERMISSION_DENIED`.
2. Non-admin signed-in user write to `/status/current` → `PERMISSION_DENIED`.
3. Unverified admin email spoof (`email_verified: false`) → `PERMISSION_DENIED`.
4. Shadow field injection (`isSuperAdmin: true`) on `/status/current` → `PERMISSION_DENIED`.
5. Oversized string (`> 120` chars) in `currentlyDoing` → `PERMISSION_DENIED`.
6. Empty `mood` or oversized `mood` (`> 80` chars) → `PERMISSION_DENIED`.
7. Unbounded `timeline` array (`> 40` entries) → `PERMISSION_DENIED`.
8. Spoofed client `updatedAt` timestamp → `PERMISSION_DENIED`.
9. Identity spoofing on `updatedBy` (`updatedBy != request.auth.uid`) → `PERMISSION_DENIED`.
10. Boost counter jump / reset (`count: 999999` or `0`) → `PERMISSION_DENIED`.
11. Invalid `dateKey` path format on `/boosts` → `PERMISSION_DENIED`.
12. Privilege escalation write into `/admins/{uid}` → `PERMISSION_DENIED`.
