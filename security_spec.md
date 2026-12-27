# Security Specification — Bhakhar Khambhu Artist Website

## 1. Data Invariants
1. Only verified admins (`request.auth.token.email == 'ganpatlal8140563519@gmail.com' && request.auth.token.email_verified == true` OR UID present in `/admins/{uid}` with verified email) can write to `/settings/profile`, `/songs/*`, `/gallery/*`, `/testimonials/*`, `/milestones/*`, or `/admins/*`.
2. Public visitors can read (`/get` and `/list`) only non-PII artist content: `/settings/profile` (`get` only), `/songs/*`, `/gallery/*`, `/testimonials/*`, and `/milestones/*`.
3. Visitor booking enquiries (`/enquiries/*`) contain PII (`name`, `email`, `message`). Public visitors may ONLY `create` valid enquiries with `status == 'new'` and `createdAt == request.time`. Only verified admins may `get`, `list`, `update`, or `delete` enquiries.
4. Every document ID on single-doc operations enforces `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
5. Every string field is strictly bounded with `.size()`, every enum is strictly allowlisted, and every `create` enforces `hasAll` + `hasOnly` to block shadow fields.
6. Every `update` starts with its entity validation helper and restricts changed keys via `affectedKeys().hasOnly(...)`.
7. `createdAt` on enquiries is immortal (unchangeable on update) and must equal `request.time` on create. `updatedAt` on content records must equal `request.time` on create and update.
8. Self-escalation via `/admins/{uid}` creation is strictly forbidden for non-admins.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated write to `/settings/profile` (identity bypass).
2. Signed-in non-admin user attempting to create a song in `/songs/hack1`.
3. Email spoof attack: token with `email == 'ganpatlal8140563519@gmail.com'` and `email_verified == false` attempting to update `/settings/profile`.
4. Shadow field injection on `/enquiries/enq1`: adding `"isAdmin": true`.
5. Pre-verified enquiry injection: creating `/enquiries/enq2` with `"status": "resolved"`.
6. Timestamp spoofing on `/enquiries/enq3`: supplying a client timestamp instead of `request.time`.
7. Resource poisoning on `/enquiries/enq4`: supplying a 5,000-char `message` (> 2000 limit).
8. ID poisoning: creating `/enquiries/<200-char invalid id with spaces>`.
9. PII scraping: non-admin signed-in user calling `list` or `get` on `/enquiries`.
10. Privilege escalation: non-admin user writing their own UID to `/admins/{uid}`.
11. Invalid category enum on `/songs/s1`: `"category": "Metal"`.
12. Value poisoning on `/enquiries/enq1` update: admin modifying immortal `createdAt` or `email` instead of only `status`.
