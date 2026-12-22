# Security Specification — Jagorar Kiwo

## 1. Data Invariants
- `/users/{userId}` holds private account PII (`email`, `displayName`, `photoURL`). Only the owner (`uid == request.auth.uid`) or a verified admin may `get` it; only a verified admin may `list` all users.
- Non-admin users can never self-assign `role: 'admin'`, `isPremium: true`, or alter `accessStatus`.
- Bootstrapped admin (`mkbaialsanibabu@gmail.com` with `request.auth.token.email_verified == true`) and UIDs listed in `/admins/{uid}` are recognized as admins.
- `uid`, `email`, and `createdAt` are immutable after profile creation.
- Timestamps (`createdAt`, `updatedAt`, `lastSeenAt`) must equal `request.time`.
- `/admins/{userId}` can only be read by the user themselves or an admin, and modified only by an admin.
- `/announcements/{announcementId}` can be read by signed-in users (`isSignedIn()` + `resource.data.active == true`, or admins for all), and created/updated/deleted strictly by admins.
- `/aiUsageLogs/{logId}` can be created by signed-in users only for their own `userId == request.auth.uid`, and read/listed/deleted only by admins.
- Document IDs must match `^[a-zA-Z0-9_\-]+$` with max length 128.
- `/api/ai-advisor` verifies a Firebase ID Token (`Authorization: Bearer <token>`) on the server before invoking the Gemini API.

## 2. Adversarial ("Dirty Dozen") Payloads
1. Unauthenticated read of `/users/u1` -> DENIED.
2. User `u2` reading `/users/u1` (PII leak) -> DENIED.
3. User `u1` listing `/users` collection -> DENIED.
4. User `u1` creating `/users/u1` with `role: 'admin'` -> DENIED.
5. User `u1` creating `/users/u1` with `isPremium: true` -> DENIED.
6. User `u1` updating `/users/u1` with shadow field `{ extraHack: true }` -> DENIED.
7. User `u1` updating `/users/u1` to change `role` or `isPremium` or `accessStatus` -> DENIED.
8. User with spoofed email `mkbaialsanibabu@gmail.com` and `email_verified: false` accessing `/admins` -> DENIED.
9. User `u1` creating `/admins/u1` to escalate privileges -> DENIED.
10. User `u1` creating `/announcements/a1` -> DENIED.
11. User `u1` creating `/aiUsageLogs/l1` with `userId: 'u2'` (spoofed identity) -> DENIED.
12. User `u1` writing `/users/u1` with client-forged `createdAt` or 1MB `displayName` -> DENIED.
