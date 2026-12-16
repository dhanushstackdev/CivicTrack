-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: civictrack
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `assignments`
--

DROP TABLE IF EXISTS `assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assignments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_id` bigint NOT NULL,
  `officer_id` bigint NOT NULL,
  `assigned_by` bigint NOT NULL,
  `assigned_at` datetime(6) NOT NULL,
  `due_at` datetime(6) DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `notes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_assign_admin` (`assigned_by`),
  KEY `idx_assign_officer_active` (`officer_id`,`active`),
  KEY `idx_assign_complaint` (`complaint_id`),
  CONSTRAINT `fk_assign_admin` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_assign_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`),
  CONSTRAINT `fk_assign_officer` FOREIGN KEY (`officer_id`) REFERENCES `officers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assignments`
--

LOCK TABLES `assignments` WRITE;
/*!40000 ALTER TABLE `assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `department_id` bigint NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `default_sla_hours` int NOT NULL DEFAULT '72',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_name` (`name`),
  UNIQUE KEY `uk_categories_code` (`code`),
  KEY `idx_categories_department` (`department_id`),
  CONSTRAINT `fk_categories_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,1,'Potholes & Damaged Road','POTHOLE',48,'Potholes, sunken stretches or eroded asphalt',1,'2026-12-05 23:44:11.076239'),(2,2,'Streetlight Outage','STREETLIGHT',24,'Non-functioning or flickering street lamps',1,'2026-12-05 23:44:11.076239'),(3,3,'Blocked Drainage / Overflow','DRAINAGE',24,'Clogged stormwater drain or sewage overflow',1,'2026-12-05 23:44:11.076239'),(4,4,'Water Pipeline Leak / Shortage','WATER_SUPPLY',24,'Burst pipe, contaminated water or supply disruption',1,'2026-12-05 23:44:11.076239'),(5,5,'Garbage Collection Issue','GARBAGE',24,'Uncollected waste or overflowing community bins',1,'2026-12-05 23:44:11.076239'),(6,6,'Public Facility Maintenance','PUBLIC_FACILITY',72,'Damaged bus shelter, park bench or public restroom',1,'2026-12-05 23:44:11.076239');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaint_history`
--

DROP TABLE IF EXISTS `complaint_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaint_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_id` bigint NOT NULL,
  `changed_by` bigint NOT NULL,
  `from_status` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `to_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_history_user` (`changed_by`),
  KEY `idx_history_complaint` (`complaint_id`,`created_at`),
  CONSTRAINT `fk_history_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`),
  CONSTRAINT `fk_history_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaint_history`
--

LOCK TABLES `complaint_history` WRITE;
/*!40000 ALTER TABLE `complaint_history` DISABLE KEYS */;
INSERT INTO `complaint_history` VALUES (1,1,1,NULL,'SUBMITTED','Complaint registered by citizen','2026-12-05 18:25:13.915573');
/*!40000 ALTER TABLE `complaint_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaint_media`
--

DROP TABLE IF EXISTS `complaint_media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaint_media` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_id` bigint NOT NULL,
  `uploaded_by` bigint NOT NULL,
  `media_stage` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size_bytes` bigint NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_media_uploader` (`uploaded_by`),
  KEY `idx_media_complaint` (`complaint_id`),
  CONSTRAINT `fk_media_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`),
  CONSTRAINT `fk_media_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaint_media`
--

LOCK TABLES `complaint_media` WRITE;
/*!40000 ALTER TABLE `complaint_media` DISABLE KEYS */;
INSERT INTO `complaint_media` VALUES (1,1,1,'INITIAL','IMG_20230715_163850.jpg','complaints/02139e79-29c9-4f78-b8b5-c3719e2e6cab.jpg','image/jpeg',280216,'2026-12-05 18:25:13.886952');
/*!40000 ALTER TABLE `complaint_media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaint_supports`
--

DROP TABLE IF EXISTS `complaint_supports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaint_supports` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_supports_complaint_user` (`complaint_id`,`user_id`),
  KEY `fk_supports_user` (`user_id`),
  CONSTRAINT `fk_supports_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`),
  CONSTRAINT `fk_supports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaint_supports`
--

LOCK TABLES `complaint_supports` WRITE;
/*!40000 ALTER TABLE `complaint_supports` DISABLE KEYS */;
/*!40000 ALTER TABLE `complaint_supports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaints`
--

DROP TABLE IF EXISTS `complaints`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaints` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_number` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `citizen_id` bigint NOT NULL,
  `category_id` bigint NOT NULL,
  `department_id` bigint NOT NULL,
  `district_id` bigint NOT NULL,
  `town_id` bigint NOT NULL,
  `ward_id` bigint NOT NULL,
  `title` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `address_landmark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `support_count` int NOT NULL DEFAULT '0',
  `ai_suggested_category_id` bigint DEFAULT NULL,
  `ai_suggested_priority` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ai_pothole_detected` tinyint(1) DEFAULT NULL,
  `ai_pothole_confidence` decimal(5,4) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `resolved_at` datetime(6) DEFAULT NULL,
  `closed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_complaints_number` (`complaint_number`),
  KEY `fk_complaints_category` (`category_id`),
  KEY `fk_complaints_department` (`department_id`),
  KEY `fk_complaints_town` (`town_id`),
  KEY `fk_complaints_ward` (`ward_id`),
  KEY `fk_complaints_ai_cat` (`ai_suggested_category_id`),
  KEY `idx_complaints_status` (`status`),
  KEY `idx_complaints_priority` (`priority`),
  KEY `idx_complaints_location` (`district_id`,`town_id`,`ward_id`),
  KEY `idx_complaints_citizen` (`citizen_id`),
  KEY `idx_complaints_created` (`created_at`),
  CONSTRAINT `fk_complaints_ai_cat` FOREIGN KEY (`ai_suggested_category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `fk_complaints_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `fk_complaints_citizen` FOREIGN KEY (`citizen_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_complaints_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_complaints_district` FOREIGN KEY (`district_id`) REFERENCES `districts` (`id`),
  CONSTRAINT `fk_complaints_town` FOREIGN KEY (`town_id`) REFERENCES `towns` (`id`),
  CONSTRAINT `fk_complaints_ward` FOREIGN KEY (`ward_id`) REFERENCES `wards` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaints`
--

LOCK TABLES `complaints` WRITE;
/*!40000 ALTER TABLE `complaints` DISABLE KEYS */;
INSERT INTO `complaints` VALUES (1,'CT-MDU-2026-577961',1,1,1,1,1,2,'deep pothole','pls come fast','vetri theatre',9.8895410,78.1236110,'SUBMITTED','HIGH',0,NULL,NULL,NULL,NULL,'2026-12-05 18:25:13.838394','2026-12-05 18:25:13.838394',NULL,NULL);
/*!40000 ALTER TABLE `complaints` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_departments_name` (`name`),
  UNIQUE KEY `uk_departments_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Roads & Highways','ROADS','Road surface, potholes, footpaths and speed-breaker maintenance',1,'2026-12-05 23:44:11.072582'),(2,'Electrical & Streetlights','ELEC','Streetlight outages, damaged poles and junction lighting',1,'2026-12-05 23:44:11.072582'),(3,'Drainage & Sewerage','DRAIN','Stormwater drains, blocked culverts and sewage overflow',1,'2026-12-05 23:44:11.072582'),(4,'Water Supply','WATER','Drinking water pipelines, leakages and low-pressure zones',1,'2026-12-05 23:44:11.072582'),(5,'Solid Waste Management','WASTE','Garbage collection, overflowing bins and street sweeping',1,'2026-12-05 23:44:11.072582'),(6,'Public Facilities','FACIL','Parks, bus shelters, public toilets and community halls',1,'2026-12-05 23:44:11.072582');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `districts`
--

DROP TABLE IF EXISTS `districts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `districts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_districts_name` (`name`),
  UNIQUE KEY `uk_districts_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `districts`
--

LOCK TABLES `districts` WRITE;
/*!40000 ALTER TABLE `districts` DISABLE KEYS */;
INSERT INTO `districts` VALUES (1,'Madurai','MDU',1,'2026-12-05 23:44:11.059163'),(2,'Tirunelveli','TNV',1,'2026-12-05 23:44:11.059163'),(3,'Thoothukudi','TUT',1,'2026-12-05 23:44:11.059163'),(4,'Kanyakumari','KKM',1,'2026-12-05 23:44:11.059163'),(5,'Virudhunagar','VNR',1,'2026-12-05 23:44:11.059163'),(6,'Tenkasi','TEN',1,'2026-12-05 23:44:11.059163'),(7,'Dindigul','DGL',1,'2026-12-05 23:44:11.059163'),(8,'Theni','THN',1,'2026-12-05 23:44:11.059163'),(9,'Ramanathapuram','RMD',1,'2026-12-05 23:44:11.059163'),(10,'Sivaganga','SVG',1,'2026-12-05 23:44:11.059163');
/*!40000 ALTER TABLE `districts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `complaint_id` bigint NOT NULL,
  `citizen_id` bigint NOT NULL,
  `rating` int NOT NULL,
  `comments` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_feedback_complaint` (`complaint_id`),
  KEY `fk_feedback_citizen` (`citizen_id`),
  CONSTRAINT `fk_feedback_citizen` FOREIGN KEY (`citizen_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_feedback_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','init schema','SQL','V1__init_schema.sql',-1254088266,'root','2026-12-05 18:14:11',856,1),(2,'2','seed south tn data','SQL','V2__seed_south_tn_data.sql',-621222159,'root','2026-12-05 18:14:11',27,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `officers`
--

DROP TABLE IF EXISTS `officers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `officers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `department_id` bigint NOT NULL,
  `district_id` bigint NOT NULL,
  `employee_code` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `designation` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_officers_user` (`user_id`),
  UNIQUE KEY `uk_officers_emp_code` (`employee_code`),
  KEY `fk_officers_district` (`district_id`),
  KEY `idx_officers_dept_dist` (`department_id`,`district_id`),
  CONSTRAINT `fk_officers_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_officers_district` FOREIGN KEY (`district_id`) REFERENCES `districts` (`id`),
  CONSTRAINT `fk_officers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `officers`
--

LOCK TABLES `officers` WRITE;
/*!40000 ALTER TABLE `officers` DISABLE KEYS */;
/*!40000 ALTER TABLE `officers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `towns`
--

DROP TABLE IF EXISTS `towns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `towns` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `district_id` bigint NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `town_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_towns_district_name` (`district_id`,`name`),
  KEY `idx_towns_district` (`district_id`),
  CONSTRAINT `fk_towns_district` FOREIGN KEY (`district_id`) REFERENCES `districts` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `towns`
--

LOCK TABLES `towns` WRITE;
/*!40000 ALTER TABLE `towns` DISABLE KEYS */;
INSERT INTO `towns` VALUES (1,1,'Madurai Corporation','CORPORATION',1,'2026-12-05 23:44:11.064133'),(2,1,'Melur','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(3,2,'Tirunelveli Corporation','CORPORATION',1,'2026-12-05 23:44:11.064133'),(4,2,'Ambasamudram','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(5,3,'Thoothukudi Corporation','CORPORATION',1,'2026-12-05 23:44:11.064133'),(6,3,'Kovilpatti','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(7,4,'Nagercoil Corporation','CORPORATION',1,'2026-12-05 23:44:11.064133'),(8,5,'Sivakasi','CORPORATION',1,'2026-12-05 23:44:11.064133'),(9,6,'Tenkasi','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(10,7,'Dindigul Corporation','CORPORATION',1,'2026-12-05 23:44:11.064133'),(11,8,'Theni-Allinagaram','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(12,9,'Ramanathapuram','MUNICIPALITY',1,'2026-12-05 23:44:11.064133'),(13,10,'Karaikudi','MUNICIPALITY',1,'2026-12-05 23:44:11.064133');
/*!40000 ALTER TABLE `towns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `full_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `preferred_language` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'en',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`),
  UNIQUE KEY `uk_users_phone` (`phone`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'DHANUSH KUMAR','firstyearkare@gmail.com','9494940873','$2a$10$dsFwaIZjr5qc8eE0s/yMZ.ks7fXdXtyf9lHRvoHrn0lezenjdkctW','CITIZEN','en',1,'2026-12-05 18:20:30.889958','2026-12-05 18:20:30.889958');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wards`
--

DROP TABLE IF EXISTS `wards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wards` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `town_id` bigint NOT NULL,
  `ward_number` int NOT NULL,
  `ward_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_wards_town_number` (`town_id`,`ward_number`),
  KEY `idx_wards_town` (`town_id`),
  CONSTRAINT `fk_wards_town` FOREIGN KEY (`town_id`) REFERENCES `towns` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wards`
--

LOCK TABLES `wards` WRITE;
/*!40000 ALTER TABLE `wards` DISABLE KEYS */;
INSERT INTO `wards` VALUES (1,1,1,'Anna Nagar',1,'2026-12-05 23:44:11.068631'),(2,1,2,'KK Nagar',1,'2026-12-05 23:44:11.068631'),(3,1,3,'Tallakulam',1,'2026-12-05 23:44:11.068631'),(4,3,1,'Palayamkottai',1,'2026-12-05 23:44:11.068631'),(5,3,2,'Melapalayam',1,'2026-12-05 23:44:11.068631'),(6,5,1,'Millerpuram',1,'2026-12-05 23:44:11.068631'),(7,5,2,'Bryant Nagar',1,'2026-12-05 23:44:11.068631'),(8,7,1,'Vadasery',1,'2026-12-05 23:44:11.068631'),(9,8,1,'Sivakasi East',1,'2026-12-05 23:44:11.068631'),(10,9,1,'Tenkasi Central',1,'2026-12-05 23:44:11.068631'),(11,10,1,'Dindigul Fort',1,'2026-12-05 23:44:11.068631'),(12,11,1,'Theni Bazaar',1,'2026-12-05 23:44:11.068631'),(13,12,1,'Ramanathapuram Town',1,'2026-12-05 23:44:11.068631'),(14,13,1,'Karaikudi Sekkalai',1,'2026-12-05 23:44:11.068631');
/*!40000 ALTER TABLE `wards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'civictrack'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-06 11:27:29
