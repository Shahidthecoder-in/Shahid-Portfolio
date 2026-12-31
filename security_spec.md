# Portfolio Resume Security Specification

## 1. Data Invariants
- `/portfolios/{portfolioId}` is publicly readable via single-document `get` only when `isValidId(portfolioId)` passes (`^[a-zA-Z0-9_-]+$`, length `<= 128`). Collection listing (`list`) is denied so documents cannot be scraped.
- Only a verified administrator (`request.auth != null && request.auth.token.email_verified == true` matching the bootstrapped owner email `shahidali7862006@gmail.com` or possessing a trusted `/admins/{uid}` record) may `create` or `update` `/portfolios/{portfolioId}`.
- Deletes on `/portfolios/{portfolioId}` are denied from client SDKs to prevent accidental loss of the live portfolio.
- Every write must satisfy `isValidPortfolio(incoming())`: exact allowed/required keys on `create`, strict `affectedKeys().hasOnly(...)` on `update`, `updatedBy == request.auth.uid`, `createdAt == request.time` on `create` and immutable on `update`, `updatedAt == request.time` on both `create` and `update`, bounded array sizes, type checks on nested `profile` fields, and string length limits.
- `/admins/{adminId}` is self-`get` only for signed-in users matching `adminId`, with `list`, `create`, `update`, and `delete` completely denied from client SDKs.

## 2. Dirty Dozen Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Write**: Anonymous visitor tries to `setDoc('/portfolios/main', validPortfolio)`.
2. **Non-Owner Signed-In Write**: Different Google user (`attacker@gmail.com`, `email_verified: true`) tries to update `/portfolios/main`.
3. **Unverified Email Spoofing**: Token has `email: 'shahidali7862006@gmail.com'` with `email_verified: false`.
4. **Shadow Ghost Field Injection**: Owner sends `isAdmin: true` or `shadowField: 'x'` on `create`/`update`.
5. **Poisoned Document ID**: Owner writes to `/portfolios/bad id with spaces!!!` or a 200-char ID.
6. **Spoofed `updatedBy`**: Owner sets `updatedBy: 'some-other-uid'`.
7. **Forged `createdAt` Timestamp**: Owner sets `createdAt` to a client-chosen past timestamp on `create` or changes `createdAt` on `update`.
8. **Forged `updatedAt` Timestamp**: Owner sets `updatedAt` to a stale client timestamp instead of `request.time`.
9. **Array Overflow DoW**: Owner sends 25 projects (exceeds max of 20) or 15 skill groups (exceeds max of 12).
10. **Value Poisoning**: Owner sets `profile.name` to a number `12345` or a 10KB string exceeding `maxLength`.
11. **Collection Enumeration (`list`)**: Visitor or attacker runs `getDocs(collection(db, 'portfolios'))` or `getDocs(collection(db, 'admins'))`.
12. **Privilege Escalation**: Any signed-in user attempts to `setDoc('/admins/<their-uid>', { email: 'x', role: 'admin' })`.
