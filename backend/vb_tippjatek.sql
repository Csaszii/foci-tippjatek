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
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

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
