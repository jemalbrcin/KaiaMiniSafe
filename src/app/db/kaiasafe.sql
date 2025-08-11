-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema kaiasafe
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS kaiasafe DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE kaiasafe;

-- -----------------------------------------------------
-- Table kaiasafe.users
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.users (
  userID INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  email VARCHAR(45) NOT NULL,
  balance VARCHAR(45) NULL DEFAULT NULL,
  walletType VARCHAR(45) NULL DEFAULT NULL,
  address VARCHAR(45) NOT NULL,
  publicKey VARCHAR(150) NOT NULL,
  privateKey VARCHAR(100) NOT NULL,
  PRIMARY KEY (userID),
  UNIQUE INDEX userID_UNIQUE (userID ASC) VISIBLE,
  UNIQUE INDEX address_UNIQUE (address ASC) VISIBLE,
  UNIQUE INDEX publicKey_UNIQUE (publicKey ASC) VISIBLE,
  UNIQUE INDEX privateKey_UNIQUE (privateKey ASC) VISIBLE
) ENGINE = InnoDB AUTO_INCREMENT = 2 DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.addressbook
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.addressbook (
  addressBookID INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  address VARCHAR(45) NOT NULL,
  userID INT NOT NULL,
  PRIMARY KEY (addressBookID),
  UNIQUE INDEX addressBookID_UNIQUE (addressBookID ASC) VISIBLE,
  INDEX fk_addressBook_users1_idx (userID ASC) VISIBLE,
  CONSTRAINT fk_addressBook_users1
    FOREIGN KEY (userID)
    REFERENCES kaiasafe.users (userID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.mswallet
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.mswallet (
  walletID INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  address VARCHAR(45) NOT NULL,
  threshold INT NOT NULL,
  userID INT NOT NULL,
  status VARCHAR(45) NULL DEFAULT NULL,
  privateKey VARCHAR(70) NOT NULL,
  PRIMARY KEY (walletID),
  UNIQUE INDEX walletID_UNIQUE (walletID ASC) VISIBLE,
  UNIQUE INDEX address_UNIQUE (address ASC) VISIBLE,
  UNIQUE INDEX privateKey_UNIQUE (privateKey ASC) VISIBLE,
  INDEX fk_MSWallet_users1_idx (userID ASC) VISIBLE,
  CONSTRAINT fk_MSWallet_users1
    FOREIGN KEY (userID)
    REFERENCES kaiasafe.users (userID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.assets
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.assets (
  assetID INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  walletID INT NOT NULL,
  PRIMARY KEY (assetID),
  UNIQUE INDEX assetID_UNIQUE (assetID ASC) VISIBLE,
  INDEX fk_assets_MSWallet1_idx (walletID ASC) VISIBLE,
  CONSTRAINT fk_assets_MSWallet1
    FOREIGN KEY (walletID)
    REFERENCES kaiasafe.mswallet (walletID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.invitations
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.invitations (
  invitationID INT NOT NULL AUTO_INCREMENT,
  publicKey VARCHAR(200) NOT NULL,
  email VARCHAR(45) NOT NULL,
  status VARCHAR(45) NOT NULL,
  walletID INT NOT NULL,
  ownerID VARCHAR(45) NOT NULL,
  inviteeID VARCHAR(45) NOT NULL,
  PRIMARY KEY (invitationID),
  UNIQUE INDEX invitationID_UNIQUE (invitationID ASC) VISIBLE,
  INDEX fk_invitations_MSWallet1_idx (walletID ASC) VISIBLE,
  CONSTRAINT fk_invitations_MSWallet1
    FOREIGN KEY (walletID)
    REFERENCES kaiasafe.mswallet (walletID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.notifications
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.notifications (
  notificationID INT NOT NULL AUTO_INCREMENT,
  description VARCHAR(45) NOT NULL,
  walletID INT NOT NULL,
  PRIMARY KEY (notificationID),
  UNIQUE INDEX notificationID_UNIQUE (notificationID ASC) VISIBLE,
  INDEX fk_notifications_MSWallet1_idx (walletID ASC) VISIBLE,
  CONSTRAINT fk_notifications_MSWallet1
    FOREIGN KEY (walletID)
    REFERENCES kaiasafe.mswallet (walletID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- -----------------------------------------------------
-- Table kaiasafe.transactionhistory
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS kaiasafe.transactionhistory (
  transactionID INT NOT NULL AUTO_INCREMENT,
  transactionType VARCHAR(45) NOT NULL,
  transactionDateTime VARCHAR(45) NOT NULL,
  transactionAmount VARCHAR(45) NOT NULL,
  walletID INT NOT NULL,
  PRIMARY KEY (transactionID),
  UNIQUE INDEX transactionID_UNIQUE (transactionID ASC) VISIBLE,
  INDEX fk_transactionHistory_MSWallet1_idx (walletID ASC) VISIBLE,
  CONSTRAINT fk_transactionHistory_MSWallet1
    FOREIGN KEY (walletID)
    REFERENCES kaiasafe.mswallet (walletID)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
