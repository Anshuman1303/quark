-- Quark database schema.
--
-- Load into an empty database:  mysql -u <user> -p <database> < backend/model/schema.sql
--
-- Every crypto value is stored as hex text. The server never stores anything it can
-- use to read messages: secret keys and shared secrets are encrypted in the browser.
-- The sessions table is created automatically by express-mysql-session.

CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50) NOT NULL,
  salt        CHAR(32)      CHARACTER SET ascii NOT NULL,                   -- 16 bytes, for deriving the user's keys
  login_hash  CHAR(60)      CHARACTER SET ascii COLLATE ascii_bin NOT NULL, -- bcrypt of the login key
  public_key  VARCHAR(2368) CHARACTER SET ascii NOT NULL,                   -- Kyber-768 public key, 1184 bytes
  locked_sk   VARCHAR(4832) CHARACTER SET ascii NOT NULL,                   -- Kyber-768 secret key (2400 bytes) + 16-byte GCM tag
  sk_iv       CHAR(24)      CHARACTER SET ascii NOT NULL,                   -- 12 bytes
  UNIQUE KEY username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- One row per conversation. The requester sends the first message; the requestee
-- turns the encapsulation into their own locked copy when they first open the chat.
CREATE TABLE friends (
  pair_key            VARCHAR(23)   CHARACTER SET ascii NOT NULL,  -- "<smaller id>-<larger id>": one conversation per pair
  requester_id        INT NOT NULL,
  requestee_id        INT NOT NULL,
  accepted            TINYINT(1) NOT NULL DEFAULT 0,
  encapsulation       VARCHAR(2176) CHARACTER SET ascii NULL,      -- Kyber ciphertext, 1088 bytes; cleared once accepted
  requester_locked_ss CHAR(96)      CHARACTER SET ascii NOT NULL,  -- shared secret (32 bytes) + 16-byte GCM tag
  requester_iv        CHAR(24)      CHARACTER SET ascii NOT NULL,
  requestee_locked_ss CHAR(96)      CHARACTER SET ascii NULL,
  requestee_iv        CHAR(24)      CHARACTER SET ascii NULL,
  PRIMARY KEY (pair_key),
  KEY requester_id (requester_id),
  KEY requestee_id (requestee_id),
  CONSTRAINT friends_requester FOREIGN KEY (requester_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT friends_requestee FOREIGN KEY (requestee_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE msgs (
  msg_id        INT AUTO_INCREMENT PRIMARY KEY,
  msg_timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sender_id     INT NOT NULL,
  receiver_id   INT NOT NULL,
  ct            MEDIUMTEXT CHARACTER SET ascii NOT NULL,  -- AES-256-GCM ciphertext + tag
  iv            CHAR(24)   CHARACTER SET ascii NOT NULL,
  KEY conversation (sender_id, receiver_id, msg_id),
  KEY receiver_id (receiver_id),
  CONSTRAINT msgs_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT msgs_receiver FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  -- Clients fetch messages newer than the last msg_id they saw, so ids must keep
  -- increasing. TiDB hands out ids in per-server batches unless told otherwise;
  -- MySQL and MariaDB ignore this comment.
  /*T![auto_id_cache] AUTO_ID_CACHE=1 */;
