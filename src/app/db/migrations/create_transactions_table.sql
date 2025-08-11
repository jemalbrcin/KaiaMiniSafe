-- Migration: Create transactions table for normal (non-multisig) transactions
CREATE TABLE IF NOT EXISTS kaiasafe.transactions (
  id INT NOT NULL AUTO_INCREMENT,
  from_address VARCHAR(45) NOT NULL,
  to_address VARCHAR(45) NOT NULL,
  value VARCHAR(45) NOT NULL,
  data TEXT,
  status VARCHAR(45) NOT NULL,
  transactionType VARCHAR(45) NOT NULL,
  hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
