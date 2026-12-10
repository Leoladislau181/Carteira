# Carteira — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every `/users/{userId}` document and subcollection document (`/accounts`, `/cards`, `/transactions`, `/goals`) is strictly private to the authenticated, email-verified user whose `request.auth.uid == userId`. No blanket `isSignedIn()` reads or lists are allowed anywhere.
2. **Identity Integrity**: Every document must declare `uid` (for `/users`) or `ownerId` (for subcollections) matching `request.auth.uid` on creation and remain immutable on update (`incoming().ownerId == existing().ownerId`).
3. **Strict Schema & Shadow Field Rejection**: All writes must satisfy `keys().hasAll(...) && keys().hasOnly(...)` on creation and action-specific `affectedKeys().hasOnly(...)` on updates.
4. **Path Variable Hardening**: Every document ID (`userId`, `accountId`, `cardId`, `transactionId`, `goalId`) must pass `isValidId(id)` (`<= 128` chars matching `^[a-zA-Z0-9_\-]+$`) on single-document operations (`get`, `create`, `update`, `delete`).
5. **Relational Integrity (Master Gate & existsAfter)**:
   - Every subcollection document requires the parent `/users/{userId}` profile to exist (`existsAfter(...)` on create, `exists(...)` on update/delete) so orphaned subcollection records cannot exist without a user profile.
   - Any non-empty `accountId`, `toAccountId`, `cardId`, or `linkedAccountId` must reference an existing document owned by `userId` (`existsAfter(...)`).
   - Transfers (`type == 'transfer'`) must provide distinct non-empty `accountId` and `toAccountId`.
6. **Temporal Integrity**: `createdAt == request.time` on creation and `createdAt == existing().createdAt` on update; `updatedAt == request.time` on both creation and update.
7. **Numeric Bounds**: Monetary fields in integer cents (`balanceCents`, `amountCents`, `limitCents`, `usedCents`, `targetCents`, `currentCents`) must be `int` and strictly bounded (`amountCents > 0`, `limitCents >= 0`, `usedCents >= 0`, `targetCents > 0`, `currentCents >= 0`). Card `closingDay` and `dueDay` must be integers in `1..31`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Read (`get /users/victimUid/accounts/acc1`)**: Authenticated attacker requests victim's account -> `PERMISSION_DENIED`.
2. **Cross-User List (`list /users/victimUid/transactions`)**: Attacker queries victim's transactions -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Authenticated user with `email_verified == false` attempts to create an account -> `PERMISSION_DENIED`.
4. **Identity Spoofing (`ownerId != auth.uid`)**: Attacker creates `/users/{attackerUid}/accounts/acc1` with `ownerId: "victimUid"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: User creates account with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: User attempts `setDoc` with document ID exceeding 128 chars or containing invalid characters -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: User submits hardcoded past `createdAt` or `updatedAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: User attempts to update `ownerId` or `createdAt` on an existing transaction -> `PERMISSION_DENIED`.
9. **Negative / Zero Transaction Amount**: User creates transaction with `amountCents: -500` or `0` -> `PERMISSION_DENIED`.
10. **String Size Exhaustion**: User submits `notes` with 5000 characters (`> 300`) -> `PERMISSION_DENIED`.
11. **Orphaned Relational Reference**: User creates transaction referencing a nonexistent `accountId` -> `PERMISSION_DENIED`.
12. **PII Leak via Root Collection Scan**: User attempts `list /users` -> `PERMISSION_DENIED`.
