SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS vb_tippjatek
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_hungarian_ci;

USE vb_tippjatek;

-- =========================
-- TÁBLÁK
-- =========================

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

CREATE TABLE matches_ (
  match_id INT AUTO_INCREMENT PRIMARY KEY,
  group_name VARCHAR(10),
  team1 VARCHAR(100) NOT NULL,
  team2 VARCHAR(100) NOT NULL,
  match_date DATETIME NOT NULL,
  stage VARCHAR(50) DEFAULT 'Csoportkör',
  score1 INT DEFAULT NULL,
  score2 INT DEFAULT NULL,
  is_live TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

CREATE TABLE predictions (
  prediction_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  match_id INT NOT NULL,
  score1 INT NOT NULL,
  score2 INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_match (user_id, match_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (match_id) REFERENCES matches_(match_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

-- =========================
-- ALAP MECCSEK
-- =========================

INSERT INTO matches_ (group_name, team1, team2, match_date, stage) VALUES
('A', 'Németország', 'Skócia', '2026-06-11 21:00:00', 'Csoportkör'),
('A', 'Svájc', 'Magyarország', '2026-06-12 15:00:00', 'Csoportkör'),
('A', 'Németország', 'Svájc', '2026-06-15 18:00:00', 'Csoportkör'),
('A', 'Skócia', 'Magyarország', '2026-06-15 21:00:00', 'Csoportkör'),
('A', 'Svájc', 'Skócia', '2026-06-19 21:00:00', 'Csoportkör'),
('A', 'Magyarország', 'Németország', '2026-06-19 21:00:00', 'Csoportkör'),
('B', 'Spanyolország', 'Horvátország', '2026-06-12 18:00:00', 'Csoportkör'),
('B', 'Olaszország', 'Albánia', '2026-06-12 21:00:00', 'Csoportkör'),
('B', 'Horvátország', 'Albánia', '2026-06-16 15:00:00', 'Csoportkör'),
('B', 'Spanyolország', 'Olaszország', '2026-06-16 21:00:00', 'Csoportkör'),
('B', 'Albánia', 'Spanyolország', '2026-06-20 21:00:00', 'Csoportkör'),
('B', 'Horvátország', 'Olaszország', '2026-06-20 21:00:00', 'Csoportkör'),
('C', 'Anglia', 'Szerbia', '2026-06-13 21:00:00', 'Csoportkör'),
('C', 'Dánia', 'Szlovénia', '2026-06-13 18:00:00', 'Csoportkör'),
('C', 'Anglia', 'Dánia', '2026-06-17 18:00:00', 'Csoportkör'),
('C', 'Szlovénia', 'Szerbia', '2026-06-17 15:00:00', 'Csoportkör'),
('D', 'Franciaország', 'Ausztria', '2026-06-14 21:00:00', 'Csoportkör'),
('D', 'Hollandia', 'Lengyelország', '2026-06-14 15:00:00', 'Csoportkör'),
('D', 'Hollandia', 'Franciaország', '2026-06-18 21:00:00', 'Csoportkör'),
('D', 'Lengyelország', 'Ausztria', '2026-06-18 18:00:00', 'Csoportkör');

-- =========================
-- ADMIN USER (jelszó: admin123)
-- =========================

INSERT INTO users (name, password, is_admin) VALUES
('Admin', '$2a$10$8K1p/a0gRNrX1Q3YGxeF6IQFnVcJjKp.RA3m7XZmZdVbT/lMKy', 1);

-- =========================
-- TESZT FELHASZNÁLÓK (jelszó mindegyiknél: jelszo123)
-- =========================

INSERT INTO users (name, password, is_admin) VALUES
('Kovács Béla', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Nagy Petra', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Szabó Gergő', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Tóth Réka', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Horváth Dávid', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Kiss Anna', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Molnár Tamás', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0),
('Varga Zsófi', '$2a$10$QGxVZrKmGz1IVOqJLP6Kc.WfVkJp5s0zN3rGj8mHd0vXuQ1kDJXi6', 0);

-- =========================
-- TIPPEK (user_id 2-9, match_id 1-20)
-- =========================

INSERT INTO predictions (user_id, match_id, score1, score2) VALUES
-- Kovács Béla (user 2)
(2, 1, 2, 0), (2, 2, 1, 1), (2, 3, 2, 1), (2, 4, 0, 2),
(2, 5, 1, 0), (2, 6, 0, 3), (2, 7, 2, 1), (2, 8, 3, 0),
(2, 9, 1, 0), (2, 10, 1, 1), (2, 11, 0, 2), (2, 12, 2, 2),
(2, 13, 2, 0), (2, 14, 1, 1), (2, 15, 1, 0), (2, 16, 0, 1),
(2, 17, 1, 0), (2, 18, 2, 1), (2, 19, 1, 1), (2, 20, 0, 2),

-- Nagy Petra (user 3)
(3, 1, 3, 1), (3, 2, 0, 2), (3, 3, 1, 1), (3, 4, 1, 3),
(3, 5, 2, 0), (3, 6, 1, 2), (3, 7, 1, 0), (3, 8, 2, 1),
(3, 9, 0, 1), (3, 10, 2, 0), (3, 11, 1, 3), (3, 12, 1, 1),
(3, 13, 3, 0), (3, 14, 2, 2), (3, 15, 2, 1), (3, 16, 1, 0),
(3, 17, 2, 0), (3, 18, 1, 0), (3, 19, 0, 1), (3, 20, 1, 1),

-- Szabó Gergő (user 4)
(4, 1, 1, 1), (4, 2, 2, 1), (4, 3, 3, 0), (4, 4, 0, 1),
(4, 5, 0, 0), (4, 6, 1, 4), (4, 7, 3, 2), (4, 8, 1, 0),
(4, 9, 2, 1), (4, 10, 0, 0), (4, 11, 0, 1), (4, 12, 3, 1),
(4, 13, 1, 0), (4, 14, 0, 0), (4, 15, 3, 1), (4, 16, 2, 2),
(4, 17, 0, 1), (4, 18, 3, 2), (4, 19, 2, 0), (4, 20, 2, 1),

-- Tóth Réka (user 5)
(5, 1, 2, 1), (5, 2, 1, 0), (5, 3, 2, 2), (5, 4, 1, 2),
(5, 5, 1, 1), (5, 6, 0, 2), (5, 7, 0, 0), (5, 8, 2, 0),
(5, 9, 1, 1), (5, 10, 1, 2), (5, 11, 2, 3), (5, 12, 0, 1),
(5, 13, 2, 1), (5, 14, 3, 1), (5, 15, 0, 0), (5, 16, 1, 1),
(5, 17, 3, 1), (5, 18, 0, 0), (5, 19, 1, 2), (5, 20, 0, 0),

-- Horváth Dávid (user 6)
(6, 1, 3, 0), (6, 2, 0, 1), (6, 3, 1, 0), (6, 4, 2, 3),
(6, 5, 2, 1), (6, 6, 1, 1), (6, 7, 2, 0), (6, 8, 4, 1),
(6, 9, 0, 0), (6, 10, 3, 1), (6, 11, 1, 2), (6, 12, 2, 0),
(6, 13, 1, 1), (6, 14, 1, 0), (6, 15, 2, 0), (6, 16, 0, 2),
(6, 17, 2, 1), (6, 18, 1, 1), (6, 19, 0, 0), (6, 20, 1, 3),

-- Kiss Anna (user 7)
(7, 1, 2, 2), (7, 2, 1, 2), (7, 3, 0, 1), (7, 4, 0, 0),
(7, 5, 3, 1), (7, 6, 2, 3), (7, 7, 1, 1), (7, 8, 3, 1),
(7, 9, 1, 2), (7, 10, 0, 1), (7, 11, 0, 0), (7, 12, 1, 0),
(7, 13, 0, 1), (7, 14, 2, 1), (7, 15, 1, 2), (7, 16, 3, 0),
(7, 17, 1, 1), (7, 18, 2, 0), (7, 19, 3, 2), (7, 20, 0, 1),

-- Molnár Tamás (user 8)
(8, 1, 1, 0), (8, 2, 2, 0), (8, 3, 2, 1), (8, 4, 1, 1),
(8, 5, 0, 2), (8, 6, 0, 1), (8, 7, 0, 0), (8, 8, 1, 1),
(8, 9, 3, 0), (8, 10, 2, 2), (8, 11, 1, 1), (8, 12, 0, 0),
(8, 13, 3, 1), (8, 14, 0, 1), (8, 15, 0, 0), (8, 16, 1, 2),
(8, 17, 0, 0), (8, 18, 1, 2), (8, 19, 2, 1), (8, 20, 3, 0),

-- Varga Zsófi (user 9)
(9, 1, 0, 1), (9, 2, 3, 1), (9, 3, 1, 2), (9, 4, 2, 0),
(9, 5, 1, 1), (9, 6, 1, 3), (9, 7, 2, 2), (9, 8, 0, 0),
(9, 9, 2, 0), (9, 10, 1, 0), (9, 11, 2, 1), (9, 12, 1, 2),
(9, 13, 1, 0), (9, 14, 1, 1), (9, 15, 2, 2), (9, 16, 0, 0),
(9, 17, 3, 0), (9, 18, 0, 1), (9, 19, 1, 0), (9, 20, 2, 2);