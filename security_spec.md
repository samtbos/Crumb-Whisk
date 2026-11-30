# Crumb & Whisk — Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **User Profile (`/users/{userId}`)**:
   - Strictly private to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
   - Stores zero PII (only `userId`, `displayName` <= 80 chars, `preferredUnits` in `['us', 'metric']`, and server timestamps).
   - No `list` queries allowed on `/users` (prevents user directory enumeration).

2. **Baking History (`/users/{userId}/bakingHistory/{logId}`)**:
   - Strictly private to the verified owner (`request.auth.uid == userId && existing().userId == request.auth.uid`).
   - `bakedOn` must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`; `batchScale` in `['0.5x', '1x', '2x']`; `outcome` in the 3 valid outcomes; `rating` int 1..5; `notes` <= 500 chars.
   - `userId`, `recipeId`, `recipeSlug`, `recipeTitle`, `category`, and `createdAt` are immutable after creation; updates strictly limited to `['bakedOn', 'batchScale', 'outcome', 'rating', 'notes', 'updatedAt']`.

3. **Saved Recipes (`/users/{userId}/savedRecipes/{recipeId}`)**:
   - Strictly private to verified owner; `userId` & `recipeId` must match path variables; `note` <= 400 chars.

4. **Recipe Reviews (`/recipeReviews/{reviewId}`)**:
   - Publicly readable community reviews containing zero PII (`isPublic == true`).
   - Create/update/delete restricted to verified author (`authorId == request.auth.uid`); `rating` 1..5, `comment` 5..600 chars.

5. **Contact Inquiries (`/contactInquiries/{inquiryId}`)**:
   - Contains reader email PII; strictly owner-isolated (`existing().userId == request.auth.uid`), initial `status == 'submitted'`, immutable after creation.

---

## 2. Adversarial Payloads (All Must Return PERMISSION_DENIED)

1. Unauthenticated write to `/users/alice/bakingHistory/log-1`.
2. Cross-user read (IDOR) of `/users/alice/bakingHistory/log-1` by authenticated `bob`.
3. User directory scraping (`list` on `/users`).
4. Shadow field (`role: "admin"`) injected into `/users/alice` or `/users/alice/bakingHistory/log-1`.
5. Invalid date string (`bakedOn: "yesterday"`) or invalid `batchScale: "10x"` on `bakingHistory`.
6. Unverified email user (`email_verified: false`) writing to `bakingHistory`, `savedRecipes`, or `recipeReviews`.
7. Identity spoofing (`authorId: "alice"` written by `bob`) on `recipeReviews`.
8. Out-of-range rating (`rating: 99`) on `bakingHistory` or `recipeReviews`.
9. Resource exhaustion (50,000-char string in `notes` or `comment`).
10. Immutable field tampering (`recipeId` or `createdAt`) on `bakingHistory` update.
11. PII leak via `contactInquiries` read by non-owner `bob`.
12. Path variable ID poisoning (`/users/alice/bakingHistory/bad$id!chars`).
