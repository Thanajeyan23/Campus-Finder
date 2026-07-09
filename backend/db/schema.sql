-- ============================================================
--  Campus Navigator — MySQL Schema
--  Run this file once, or let seed.js create it automatically.
--  Database: campus_navigator
-- ============================================================

-- Create the database if it doesn't already exist
CREATE DATABASE IF NOT EXISTS campus_navigator
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_navigator;

-- ── Buildings ─────────────────────────────────────────────────────────────
-- Each row represents one physical location on campus.
-- svg_x / svg_y are pixel coordinates on the 860×640 SVG canvas.
DROP TABLE IF EXISTS roads;       -- drop child first (foreign-key safe)
DROP TABLE IF EXISTS buildings;

CREATE TABLE buildings (
  id                INT          AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(100) NOT NULL UNIQUE,
  category          ENUM(
                      'academic','hostel','canteen','atm',
                      'parking','medical','library','lab',
                      'gate','exit','admin'
                    )            NOT NULL,
  latitude          DECIMAL(10,8) DEFAULT 0.00000000,
  longitude         DECIMAL(11,8) DEFAULT 0.00000000,
  svg_x             INT          NOT NULL,
  svg_y             INT          NOT NULL,
  is_emergency_exit TINYINT(1)   NOT NULL DEFAULT 0,
  description       TEXT,
  created_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── Roads ─────────────────────────────────────────────────────────────────
-- Each row is a BIDIRECTIONAL road between two buildings.
-- The application logic treats A→B and B→A as the same edge.
-- blocked = 1 means the road is closed and excluded from routing.
-- congestion 1 (clear) … 5 (severe) acts as a weight multiplier.
CREATE TABLE roads (
  id                    INT         AUTO_INCREMENT PRIMARY KEY,
  from_building         VARCHAR(100) NOT NULL,
  to_building           VARCHAR(100) NOT NULL,
  distance              INT         NOT NULL COMMENT 'Distance in metres',
  blocked               TINYINT(1)  NOT NULL DEFAULT 0,
  wheelchair_accessible TINYINT(1)  NOT NULL DEFAULT 1,
  congestion            TINYINT     NOT NULL DEFAULT 1
                        CHECK (congestion BETWEEN 1 AND 5),
  created_at            TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_road (from_building, to_building)
);
