# Security Specification & Payload TDD — Commonplace Literary Anthology

## 1. Data Invariants
1. **Verification Gate**: No contributor (non-curator) can create or update a story directly into `status: 'published'`. All contributor submissions MUST enter as `status: 'pending'` with `featured: false`, `editorialNote: ''`, `reviewedBy: ''`, `publishedAt: null`, and `reviewedAt: null`.
2. **Identity Integrity**: Every story's `authorId` MUST equal `request.auth.uid` on creation, and `authorId` and `createdAt` are strictly immutable thereafter.
3. **Published Story Lock**: Once a story reaches `status: 'published'` (or `'declined'` / `'archived'`), a non-curator author cannot mutate or delete it without curator review. Authors may only revise stories in `'pending'` or `'revisions_requested'` status, which returns the story to `'pending'`.
4. **PII Isolation**: User email addresses live exclusively in `/users/{userId}` and are readable only by the owning user or the verified curator. Public `/stories/{storyId}` documents contain zero email addresses or private PII.
5. **Email Verification Enforcement**: All writes require `request.auth.token.email_verified == true`. Curator identity requires `email_verified == true` and either the bootstrapped owner email (`kittycatcat334@gmail.com`) or a verified record in `/admins/{uid}`.
6. **Temporal Integrity & Size Bounds**: Every `createdAt` and `updatedAt` MUST match `request.time`. All string fields enforce `maxLength` bounds from `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Publishing Bypass**: Non-curator creates `/stories/s1` with `status: 'published'`.
2. **Feature Hijack**: Non-curator creates `/stories/s1` with `status: 'pending'` and `featured: true`.
3. **Author Spoofing**: User A creates `/stories/s1` with `authorId: 'user_B'`.
4. **Shadow Ghost Field**: Non-curator creates `/stories/s1` with an extra undeclared field `isVerified: true`.
5. **Post-Publish Tampering**: Contributor updates their already-published story `/stories/s1` to inject unauthorized text or change `status`.
6. **Self-Approval Update**: Contributor updates their `pending` story to set `status: 'published'`.
7. **Unverified Email Spoof**: User with `email: 'kittycatcat334@gmail.com'` and `email_verified: false` attempts curator write.
8. **Backdated Timestamp**: Contributor creates `/stories/s1` with client-forged `createdAt` instead of `request.time`.
9. **ID Poisoning**: User attempts to create `/stories/bad$id..with/spaces` or a >128-char document ID.
10. **Denial-of-Wallet Oversized Body**: User submits a 100KB `body` exceeding the `35000`-char cap.
11. **PII Blanket Read**: User A attempts `get` or `list` on `/users/user_B` to read another user's email.
12. **Privilege Escalation**: Non-curator attempts to write `/admins/{myUid}` to grant themselves curator access.
