CREATE DATABASE IF NOT EXISTS lumiere_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Auth tables (user, session, account, verification, rateLimit) and admin columns
-- (user.role, user.banned, user.banReason, user.banExpires, session.impersonatedBy)
-- are created and kept in sync by `npm run db:init` (Better Auth + admin plugin).
--
-- Designated Admin: Aasim Khan <aasimkroc@gmail.com>
-- To promote after registration (also handled automatically by `npm run db:init`):
-- UPDATE `user`
--   SET `name` = 'Aasim Khan',
--       `role` = 'admin',
--       `banned` = 0,
--       `banReason` = NULL,
--       `banExpires` = NULL
--   WHERE LOWER(`email`) = 'aasimkroc@gmail.com';
