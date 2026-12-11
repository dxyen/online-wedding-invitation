-- data.sql -- intentionally contains NO INSERT statements and NO password hash.
-- The admin accounts (yendx / trucvtt, both password 08102002) and the seed weddings
-- (Thanh Truc & Xuan Yen, slugs thanh-truc-xuan-yen-2712 / thanh-truc-xuan-yen-0101)
-- are created at runtime by
-- com.wedding.config.DataSeeder (a CommandLineRunner) only when the DB is empty.
-- Seeding in code lets the password be hashed with BCrypt PasswordEncoder at
-- runtime instead of hardcoding / fabricating a hash in SQL. Do not add a
-- plaintext password or a hand-written hash here.
SELECT 1;
