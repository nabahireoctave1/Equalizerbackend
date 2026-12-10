-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 24, 2026 at 07:02 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `equalizer_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `agent`
--

CREATE TABLE `agent` (
  `id` bigint(20) NOT NULL,
  `agent_id` bigint(20) NOT NULL,
  `permision_id` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `phone` varchar(255) NOT NULL,
  `status` enum('active','suspended') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `agent`
--

INSERT INTO `agent` (`id`, `agent_id`, `permision_id`, `name`, `email`, `location`, `phone`, `status`) VALUES
(0, 520057, '520057', 'Nabahire octave', 'nabahireoctave@gmail.com', 'kampala', '0782761859', 'active'),
(0, 905467, '905467', 'kemirembe peace', 'kemp0872@gmail.com', 'Nyagatare', '0789665345', 'active');

-- --------------------------------------------------------

--
-- Table structure for table `agent_log`
--

CREATE TABLE `agent_log` (
  `id` bigint(20) NOT NULL,
  `agent_id` bigint(20) DEFAULT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `paid_amount` varchar(255) DEFAULT NULL,
  `agent_fee` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `billing`
--

CREATE TABLE `billing` (
  `id` bigint(20) NOT NULL,
  `bill_id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `started_date` datetime DEFAULT current_timestamp(),
  `activation_type` varchar(120) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expire_at` datetime(6) DEFAULT current_timestamp(6) ON UPDATE current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `billing`
--

INSERT INTO `billing` (`id`, `bill_id`, `company_id`, `amount`, `started_date`, `activation_type`, `created_at`, `expire_at`) VALUES
(1, 89488576, 108012, 100000.00, '2026-07-23 13:45:07', 'monthly_activation', '2026-07-21 11:45:07', '2026-08-27 13:25:24.336146');

-- --------------------------------------------------------

--
-- Table structure for table `branch`
--

CREATE TABLE `branch` (
  `id` int(11) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_name` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `branch`
--

INSERT INTO `branch` (`id`, `branch_id`, `company_id`, `branch_name`, `location`) VALUES
(1, 890765, 108012, 'Rugano ', 'Hoima'),
(2, 6574658, 108012, 'gungu', 'Kampala'),
(3, 9875664, 284573, 'gasani', 'nyanza'),
(4, 9889765, 284573, 'HavestTech', 'Rwanda');

-- --------------------------------------------------------

--
-- Table structure for table `cashier`
--

CREATE TABLE `cashier` (
  `id` bigint(20) NOT NULL,
  `cashier_id` varchar(255) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `cashier_name` varchar(255) NOT NULL,
  `cashier_contact` varchar(255) NOT NULL,
  `cashier_email` varchar(255) DEFAULT NULL,
  `cashier_location` varchar(255) DEFAULT NULL,
  `status` enum('active','suspended') DEFAULT 'active',
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cashier`
--

INSERT INTO `cashier` (`id`, `cashier_id`, `company_id`, `branch_id`, `cashier_name`, `cashier_contact`, `cashier_email`, `cashier_location`, `status`, `created_at`, `updated_at`) VALUES
(1, '8503289', 108012, 6574658, 'Jonathan David', '0798124546', 'jonathan015@gmail.com', 'Nyagatare', 'active', '2026-10-08 13:54:21.407153', '2026-10-09 14:00:06.649000'),
(2, '4823394', 108012, 890765, 'Ishimwe Precious', '0732789551', 'preciouswebale@gmail.com', 'Uganda', 'active', '2026-10-16 08:03:36.760460', '2026-10-20 19:47:24.902000');

-- --------------------------------------------------------

--
-- Table structure for table `cashier_notification`
--

CREATE TABLE `cashier_notification` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `message` varchar(255) NOT NULL,
  `notification_title` varchar(255) NOT NULL,
  `notification_type` varchar(255) NOT NULL,
  `status` enum('read','unread') DEFAULT 'unread',
  `created_at` date NOT NULL DEFAULT curdate()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cashier_notification`
--

INSERT INTO `cashier_notification` (`id`, `branch_id`, `message`, `notification_title`, `notification_type`, `status`, `created_at`) VALUES
(0, 890765, 'notication.you_have_receive_amount', 'notification.receipt', 'branch_operation', 'unread', '2026-11-22');

-- --------------------------------------------------------

--
-- Table structure for table `client`
--

CREATE TABLE `client` (
  `id` int(10) UNSIGNED NOT NULL,
  `client_id` bigint(20) NOT NULL,
  `national_id` varchar(255) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `client_name` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL,
  `client_address` varchar(255) NOT NULL,
  `bussiness_type` varchar(255) NOT NULL,
  `bussiness_location` varchar(255) NOT NULL,
  `client_bussinessName` varchar(255) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `client`
--

INSERT INTO `client` (`id`, `client_id`, `national_id`, `company_id`, `branch_id`, `client_name`, `phone`, `client_address`, `bussiness_type`, `bussiness_location`, `client_bussinessName`, `created_at`, `updated_at`) VALUES
(1, 805989, '1200523673636353', 108012, 6574658, 'ishimwe precious', '0734567845', 'mubende', 'sole properiator ship', 'mubende', 'IT', '2026-10-01 18:48:57', NULL),
(2, 786467, '1234567886778987', 108012, 6574658, 'jane hanet', '0798724546', 'Hoima', 'Limited Liablities', 'Entebe', 'Equalizer company', '2026-07-24 09:59:35', '2026-06-25 12:34:39'),
(3, 213644, '1234567891012341', 108012, 6574658, 'Mugabo edison', '0798124549', 'Hoima', 'sole properiator ship', 'Kampala', 'coffeshop', '2026-10-01 18:42:43', NULL),
(4, 7873765, '1234567891012345', 108012, 6574658, 'Kampire Joy', '0783734567', 'Bugesera', 'Sole properiotor ship', 'kampala', 'coffeeshop', '2026-07-27 10:20:21', '2026-07-28 09:10:59'),
(5, 781230, '1234567891012346', 108012, 6574658, 'nabahire octave', '0798124544', 'Hoima', 'sole properiator ship', 'Kampala', 'coffeshop', '2026-10-01 18:35:02', NULL),
(6, 761556, '1234567891102346', 108012, 6574658, 'umutesi jane', '0798763554', 'kigali', 'Limited liabilities', 'Rubavu', 'Fishing', '2026-10-03 10:49:40', NULL),
(7, 481944, '4490001888773245', 108012, 6574658, 'Tumusime Eddy', '0787345620', 'Hoima', 'sole properiator ship', 'Ryatonde', 'restuarant', '2026-10-01 18:56:11', NULL),
(8, 923392, '9000888888123456', 108012, 6574658, 'bugingo blaise', '0798124540', 'kampala', 'Limited liabilities', 'Kampala', 'bubber', '2026-10-01 18:46:44', NULL),
(9, 712068, '1234567886778987', 108012, 890765, 'jane hanet', '0798724546', 'Bugesera', 'sole properiator ship', 'rwanda', 'coffeshop', '2026-10-16 10:48:24', NULL),
(10, 997121, '1234567891012345', 108012, 890765, 'kampire joy', '0783734567', 'Rwanda', 'Limited liabilities', 'Bugesera', 'IT company', '2026-10-16 10:52:28', NULL),
(11, 639060, '1234567891012346', 108012, 890765, 'nabahire octave', '0782761859', 'Hoima', 'sole properiator ship', 'kampala', 'restuarant', '2026-10-16 10:54:02', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `client_flag`
--

CREATE TABLE `client_flag` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `client_name` varchar(255) DEFAULT NULL,
  `reported_by` varchar(255) DEFAULT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `date` datetime DEFAULT current_timestamp(),
  `status` enum('rejected','approved','pending') DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `client_flag`
--

INSERT INTO `client_flag` (`id`, `company_id`, `branch_id`, `client_name`, `reported_by`, `reason`, `date`, `status`) VALUES
(1, 284573, 9875664, 'Nyarugabo james', 'jane Hanet', 'froud suspension ', '2026-08-14 08:34:32', 'rejected'),
(2, 284573, 9875664, 'Bugingo Eddy', 'Jane Hanet', 'multiple loans in defferent company', '2026-08-14 08:36:36', 'rejected'),
(3, 284573, 9875664, 'cyusa dan', 'shema dan', 'loan approve request ', '2026-08-14 08:38:49', 'rejected'),
(4, 284573, 6574658, 'mugisha sam', 'cyusa emma', 'bad payment behaviors', '2026-08-14 18:37:27', 'approved'),
(5, 284573, NULL, 'bugingo Blaise', 'precious ishimwe', 'has overdue loans', '2026-08-14 18:42:28', 'rejected'),
(6, 284573, 6574658, 'mugabo Eddy', 'mugabo Emma', 'froud suspecious', '2026-08-14 18:43:47', 'approved');

-- --------------------------------------------------------

--
-- Table structure for table `collateral_stocknotification`
--

CREATE TABLE `collateral_stocknotification` (
  `id` int(10) UNSIGNED NOT NULL,
  `company_id` bigint(70) NOT NULL,
  `branch_id` bigint(70) NOT NULL,
  `collateralname` varchar(255) NOT NULL,
  `client_Id` bigint(70) NOT NULL,
  `loan_id` varchar(70) NOT NULL,
  `collateral_status` enum('released','received') DEFAULT 'received',
  `status` enum('unread','read') DEFAULT 'unread'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `collateral_stocknotification`
--

INSERT INTO `collateral_stocknotification` (`id`, `company_id`, `branch_id`, `collateralname`, `client_Id`, `loan_id`, `collateral_status`, `status`) VALUES
(1, 108012, 6574658, 'Land', 213644, 'LN1388', 'received', 'unread'),
(2, 108012, 6574658, 'Computer', 7873765, 'LN3796', 'received', 'unread'),
(3, 108012, 6574658, 'Land Details', 7873765, 'LN4429', 'received', 'unread'),
(4, 108012, 6574658, 'Computer', 481944, 'LN1246', 'received', 'unread');

-- --------------------------------------------------------

--
-- Table structure for table `company`
--

CREATE TABLE `company` (
  `company_id` bigint(20) NOT NULL,
  `admin_sys_Id` bigint(70) NOT NULL,
  `agent_id` bigint(20) DEFAULT NULL,
  `company_name` varchar(255) NOT NULL,
  `admin_name` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `admin_id` bigint(20) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `status` enum('activated','inactivated','suspended','overdue') DEFAULT 'inactivated',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `unpdate_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `company`
--

INSERT INTO `company` (`company_id`, `admin_sys_Id`, `agent_id`, `company_name`, `admin_name`, `phone`, `admin_id`, `location`, `status`, `created_at`, `unpdate_at`) VALUES
(108012, 230551, 888988, 'Technova', 'Mugisha Dan', '0798724546', 8888888888888888, 'Rwamagana', 'inactivated', '2026-07-09 09:05:24', '2026-09-17 10:04:44'),
(218490, 441916, 888988, 'xcurrency', 'james willlock', '0732782595', 1234567891012346, 'Uganda,Kampala', 'inactivated', '2026-07-09 09:22:27', '2026-07-09 09:22:27'),
(284573, 584211, 888988, 'NOvoCamp', 'kemirembe Joyce', '0798724540', 1234567891012345, 'Rwanda', 'inactivated', '2026-07-09 09:11:53', '2026-08-17 10:48:30'),
(357151, 156571, 89866, 'TurnLake', 'bugingo Blaise', '0787345640', 1111111111111111, 'Kigali', 'inactivated', '2026-07-09 09:10:10', '2026-07-09 09:10:10');

-- --------------------------------------------------------

--
-- Table structure for table `company_auto_notification`
--

CREATE TABLE `company_auto_notification` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `company_id` bigint(70) NOT NULL,
  `Reminder` varchar(255) NOT NULL,
  `overdue` varchar(255) NOT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `updated_at` datetime(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `company_auto_notification`
--

INSERT INTO `company_auto_notification` (`id`, `company_id`, `Reminder`, `overdue`, `created_at`, `updated_at`) VALUES
(0, 284573, 'hello your payment is due to day', 'hello your payment is overdue to day', '2026-07-18 09:26:00.600499', '2026-08-18 11:44:14.000000'),
(1, 108012, 'the reminder message is available here ', 'the overdue message is now available', '2026-07-14 07:52:54.186612', '2026-08-09 12:12:31.000000');

-- --------------------------------------------------------

--
-- Table structure for table `company_sms_balance`
--

CREATE TABLE `company_sms_balance` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `messages` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `company_sms_balance`
--

INSERT INTO `company_sms_balance` (`id`, `company_id`, `messages`, `created_at`, `updated_at`) VALUES
(1, 108012, '120', '2026-08-05 15:01:29', '2026-08-08 07:49:36');

-- --------------------------------------------------------

--
-- Table structure for table `company_sms_usage`
--

CREATE TABLE `company_sms_usage` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `usage_date` date NOT NULL,
  `sms_used` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `company_sms_usage`
--

INSERT INTO `company_sms_usage` (`id`, `company_id`, `usage_date`, `sms_used`, `created_at`, `updated_at`) VALUES
(1, 108012, '2026-08-19', 2000, '2026-08-06 10:15:57', '2026-08-06 17:46:29');

-- --------------------------------------------------------

--
-- Table structure for table `demand`
--

CREATE TABLE `demand` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `client_id` bigint(20) NOT NULL,
  `client_name` varchar(255) NOT NULL,
  `contact` varchar(255) NOT NULL,
  `amount` decimal(30,2) NOT NULL,
  `businesstype` varchar(255) DEFAULT NULL,
  `businessName` varchar(255) NOT NULL,
  `businesslocation` varchar(255) NOT NULL,
  `loan_taken` bigint(20) UNSIGNED NOT NULL,
  `client_location` varchar(255) NOT NULL,
  `status` enum('approved','pending','rejected','confirmed') DEFAULT 'pending',
  `guarantor` varchar(255) NOT NULL,
  `guarantor_contact` varchar(255) NOT NULL,
  `guarantor_address` varchar(255) NOT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `demand`
--

INSERT INTO `demand` (`id`, `company_id`, `branch_id`, `client_id`, `client_name`, `contact`, `amount`, `businesstype`, `businessName`, `businesslocation`, `loan_taken`, `client_location`, `status`, `guarantor`, `guarantor_contact`, `guarantor_address`, `created_at`) VALUES
(1, 108012, 6574658, 805989, 'ishimwe precious', '0734567845', 300000.00, 'sole properiator ship', 'IT', 'mubende', 0, 'mubende', 'pending', 'kampire joy', '0798724546', 'nyagatare', '2026-10-11 11:10:12.307156'),
(2, 108012, 6574658, 213644, 'Mugabo edison', '0798124549', 100000.00, 'sole properiator ship', 'coffeshop', 'Kampala', 1, 'Hoima', 'pending', 'jonathan davis', '0798724546', 'nyagatare', '2026-10-11 11:18:54.181849'),
(3, 108012, 6574658, 781230, 'nabahire octave', '0798124544', 5000000.00, 'sole properiator ship', 'coffeshop', 'Kampala', 0, 'Hoima', 'pending', 'jonathan davis', '0798724546', 'nyagatare', '2026-10-11 11:21:03.253287'),
(4, 108012, 6574658, 761556, 'umutesi jane', '0798763554', 50000.00, 'Limited liabilities', 'Fishing', 'Rubavu', 0, 'kigali', 'pending', 'jonathan davis', '0798724546', 'nyagatare', '2026-10-11 11:22:58.089473'),
(6, 108012, 6574658, 786467, 'jane hanet', '0798724546', 9000000.00, 'Limited Liablities', 'Equalizer company', 'Entebe', 0, 'Hoima', 'pending', 'jonathan davis', '0798724546', 'Kampala', '2026-10-11 12:18:39.496905');

-- --------------------------------------------------------

--
-- Table structure for table `expense`
--

CREATE TABLE `expense` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `expenses_amount` decimal(30,2) NOT NULL,
  `description` varchar(255) NOT NULL,
  `created_at` date NOT NULL DEFAULT curdate()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `field_officer`
--

CREATE TABLE `field_officer` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `field_officer_id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `field_officer_name` varchar(255) NOT NULL,
  `contact` varchar(255) NOT NULL,
  `field_location` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `linktoken`
--

CREATE TABLE `linktoken` (
  `userid` bigint(70) NOT NULL,
  `Token` varchar(255) NOT NULL,
  `isused` tinyint(1) NOT NULL DEFAULT 0,
  `expiration` datetime(6) NOT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `linktoken`
--

INSERT INTO `linktoken` (`userid`, `Token`, `isused`, `expiration`, `created_at`) VALUES
(156571, 'c71e84887d66397ccfa6a3a2c07f4c0a01e23722e1cc6ef4e6d0b0f55b902f5d', 1, '2026-07-09 09:25:11.000000', '2026-07-09 07:10:11.004438'),
(230551, '303b25825fb5ff7aa0190694cfe75064a06db5d5129662f895c1391aa90b844f', 1, '2026-07-09 09:20:27.000000', '2026-07-09 07:05:27.024980'),
(441916, 'f9569e6e538f2df8ea4bac17826221efc1da031770e3eeff0701986bc6c886f3', 0, '2026-07-09 09:37:28.000000', '2026-07-09 07:22:28.168810'),
(584211, '8c0ccbc809fa272a2827ed963c8ff26ed8ad7a7cf986e300a5f8bc326d67965b', 1, '2026-07-09 09:26:53.000000', '2026-07-09 07:11:53.293851'),
(619587, '85753184550642fdd855624620c74a817b0376347c5d698f97c88ba7a89b3a2d', 1, '2026-06-27 08:40:26.000000', '2026-06-27 06:25:26.069000'),
(624780, '76dd1ba520b3aa09520d1557edcbb2f597e662086db9e035938fa1864811bc6a', 1, '2026-06-27 09:01:03.000000', '2026-06-27 06:46:03.134047'),
(874625, '443b533d6caa88042df07912b517baf1b067a71212cf09b2caa30276219d7605', 0, '2026-06-27 08:54:23.000000', '2026-06-27 06:39:23.921318'),
(4823394, '03b486c2b6e5b35b5bc910b7847e98347ebe1b976db809768daddb93393a37c8', 1, '2026-10-16 10:18:36.000000', '2026-10-16 08:03:36.837088'),
(8503289, '49dfd5c04d0f0c21ed6aa655170d967badf6db3fc6463fbb08c8036a150b9329', 1, '2026-09-17 10:13:27.000000', '2026-09-17 07:58:27.652259');

-- --------------------------------------------------------

--
-- Table structure for table `loan`
--

CREATE TABLE `loan` (
  `id` bigint(20) NOT NULL,
  `loan_id` varchar(70) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `client_name` varchar(255) NOT NULL,
  `national_id` varchar(255) NOT NULL,
  `client_address` varchar(255) NOT NULL,
  `client_contact` varchar(255) NOT NULL,
  `bussiness_location` varchar(255) NOT NULL,
  `bussiness_Type` varchar(255) NOT NULL,
  `client_bussinessName` varchar(255) NOT NULL,
  `guarantor_name` varchar(255) NOT NULL,
  `guarantor_address` varchar(255) NOT NULL,
  `guarantor_contacts` varchar(20) NOT NULL,
  `amount_given` decimal(65,2) NOT NULL DEFAULT 0.00,
  `Balance` decimal(65,2) NOT NULL DEFAULT 0.00,
  `DailyInstallment` decimal(65,2) NOT NULL DEFAULT 0.00,
  `amountAfterOfficeCharge` decimal(65,2) NOT NULL DEFAULT 0.00,
  `chargeAmount` decimal(65,2) NOT NULL DEFAULT 0.00,
  `totalpay` decimal(65,2) DEFAULT 0.00,
  `status` enum('active','paid') DEFAULT 'active',
  `fees` int(20) NOT NULL,
  `loan_closingDate` date NOT NULL,
  `pay_frequency` enum('daily','monthly','weekly') DEFAULT 'daily',
  `security_name` varchar(250) NOT NULL,
  `sec_pic` varchar(255) DEFAULT NULL,
  `approved` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `loan`
--

INSERT INTO `loan` (`id`, `loan_id`, `company_id`, `branch_id`, `client_id`, `client_name`, `national_id`, `client_address`, `client_contact`, `bussiness_location`, `bussiness_Type`, `client_bussinessName`, `guarantor_name`, `guarantor_address`, `guarantor_contacts`, `amount_given`, `Balance`, `DailyInstallment`, `amountAfterOfficeCharge`, `chargeAmount`, `totalpay`, `status`, `fees`, `loan_closingDate`, `pay_frequency`, `security_name`, `sec_pic`, `approved`) VALUES
(1, 'LN1246', 108012, 6574658, 481944, 'Tumusime Eddy', '4490001888773245', 'Hoima', '0787345620', 'Ryatonde', 'sole properiator ship', 'restuarant', 'kayesu Joy', 'Kampala', '0798724546', 800000.00, 800000.00, 45000.00, 800000.00, 0.00, 800000.00, 'active', 0, '2026-11-08', 'daily', 'Computer', 'collateral-LN1246-1792742949489.jpg', 'jonathan david'),
(2, 'LN4429', 108012, 6574658, 7873765, 'Kampire Joy', '1234567891012345', 'Bugesera', '0783734567', 'kampala', 'Sole properiotor ship', 'coffeeshop', 'jane Hanet', 'Hoima', '0798724546', 120000.00, 94000.00, 30000.00, 114000.00, 6000.00, 120000.00, 'active', 0, '2026-10-24', 'daily', 'Land Details', 'collateral-LN4429-1792742900487.jpg', 'nabahire octave'),
(3, 'LN3202', 108012, 890765, 997121, 'kampire joy', '1234567891012345', 'Rwanda', '0783734567', 'Bugesera', 'Limited liabilities', 'IT company', 'jonathan david', 'Kampala', '0798724546', 400000.00, 400000.00, 60000.00, 400000.00, 0.00, 400000.00, 'active', 0, '2026-10-30', 'daily', 'Television', NULL, 'ishimwe precious'),
(4, 'LN3506', 108012, 6574658, 761556, 'umutesi jane', '1234567891102346', 'kigali', '0798763554', 'Rubavu', 'Limited liabilities', 'Fishing', 'kobusinge sarah', 'kigali', '0787345640', 1000000.00, 1000000.00, 50000.00, 1000000.00, 0.00, 1000000.00, 'active', 0, '2026-12-13', 'daily', 'House', NULL, 'jonathan david');

-- --------------------------------------------------------

--
-- Table structure for table `location`
--

CREATE TABLE `location` (
  `id` bigint(20) NOT NULL,
  `location_id` bigint(20) NOT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `longitude` decimal(50,4) DEFAULT NULL,
  `latitude` decimal(50,4) DEFAULT NULL,
  `last_longotude` decimal(50,4) DEFAULT NULL,
  `last_latitude` decimal(50,4) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification`
--

CREATE TABLE `notification` (
  `notification_id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `notification` varchar(255) NOT NULL,
  `status` enum('unread','read') DEFAULT 'unread',
  `read_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `office`
--

CREATE TABLE `office` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `charge` varchar(255) NOT NULL,
  `balance` varchar(255) DEFAULT NULL,
  `loan_amount` varchar(255) DEFAULT NULL,
  `pay_location` varchar(255) DEFAULT NULL CHECK (`pay_location` in ('office','field')),
  `pay_date` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `office_charge`
--

CREATE TABLE `office_charge` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `interest_percentage` decimal(12,2) NOT NULL,
  `startup_amount` bigint(20) NOT NULL,
  `end_amount` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `office_charge`
--

INSERT INTO `office_charge` (`id`, `company_id`, `branch_id`, `interest_percentage`, `startup_amount`, `end_amount`) VALUES
(2, 108012, 6574658, 13.00, 300000, 5000),
(3, 108012, 6574658, 5.00, 9000, 140000),
(6, 108012, 890765, 5.00, 12000, 150000),
(7, 108012, 890765, 13.00, 300000, 5000),
(8, 108012, 890765, 5.00, 9000, 140000),
(9, 108012, 890765, 13.00, 300000, 5000),
(12, 284573, 9875664, 5.00, 4000, 30000),
(13, 284573, 9875664, 5.00, 15000, 100000);

-- --------------------------------------------------------

--
-- Table structure for table `operations`
--

CREATE TABLE `operations` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `receiver_branch_id` bigint(70) NOT NULL,
  `sender_branch_id` bigint(70) NOT NULL,
  `amount` decimal(30,2) NOT NULL,
  `op_status` enum('pending','received') DEFAULT 'pending',
  `received_at` datetime(6) DEFAULT NULL,
  `create_at` date NOT NULL DEFAULT curdate()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `operations`
--

INSERT INTO `operations` (`id`, `company_id`, `receiver_branch_id`, `sender_branch_id`, `amount`, `op_status`, `received_at`, `create_at`) VALUES
(5, 108012, 890765, 6574658, 80000.00, 'pending', NULL, '2026-11-22');

-- --------------------------------------------------------

--
-- Table structure for table `payment_schedule`
--

CREATE TABLE `payment_schedule` (
  `id` bigint(20) NOT NULL,
  `loan_id` varchar(70) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `due_date` date DEFAULT NULL,
  `expected_amount` decimal(30,2) NOT NULL,
  `paid_amount` decimal(30,2) NOT NULL,
  `status` enum('pending','partial_paid','paid','overdue','advance') DEFAULT 'pending',
  `status_History` enum('partial_paid','paid','advance','overdue','pending') DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payment_schedule`
--

INSERT INTO `payment_schedule` (`id`, `loan_id`, `due_date`, `expected_amount`, `paid_amount`, `status`, `status_History`) VALUES
(1, 'LN1246', '2026-10-22', 45000.00, 0.00, 'pending', 'pending'),
(2, 'LN1246', '2026-10-23', 45000.00, 0.00, 'pending', 'pending'),
(3, 'LN1246', '2026-10-24', 45000.00, 0.00, 'pending', 'pending'),
(4, 'LN1246', '2026-10-25', 45000.00, 0.00, 'pending', 'pending'),
(5, 'LN1246', '2026-10-26', 45000.00, 0.00, 'pending', 'pending'),
(6, 'LN1246', '2026-10-27', 45000.00, 0.00, 'pending', 'pending'),
(7, 'LN1246', '2026-10-28', 45000.00, 0.00, 'pending', 'pending'),
(8, 'LN1246', '2026-10-29', 45000.00, 0.00, 'pending', 'pending'),
(9, 'LN1246', '2026-10-30', 45000.00, 0.00, 'pending', 'pending'),
(10, 'LN1246', '2026-10-31', 45000.00, 0.00, 'pending', 'pending'),
(11, 'LN1246', '2026-11-01', 45000.00, 0.00, 'pending', 'pending'),
(12, 'LN1246', '2026-11-02', 45000.00, 0.00, 'pending', 'pending'),
(13, 'LN1246', '2026-11-03', 45000.00, 0.00, 'pending', 'pending'),
(14, 'LN1246', '2026-11-04', 45000.00, 0.00, 'pending', 'pending'),
(15, 'LN1246', '2026-11-05', 45000.00, 0.00, 'pending', 'pending'),
(16, 'LN1246', '2026-11-06', 45000.00, 0.00, 'pending', 'pending'),
(17, 'LN1246', '2026-11-07', 45000.00, 0.00, 'pending', 'pending'),
(18, 'LN1246', '2026-11-08', 35000.00, 0.00, 'pending', 'pending'),
(19, 'LN4429', '2026-10-22', 45000.00, 4000.00, 'paid', 'pending'),
(20, 'LN4429', '2026-10-23', 45000.00, 4000.00, 'paid', 'pending'),
(21, 'LN4429', '2026-10-24', 30000.00, 4000.00, 'paid', 'pending'),
(22, 'LN3202', '2026-10-24', 60000.00, 0.00, 'pending', 'pending'),
(23, 'LN3202', '2026-10-25', 60000.00, 0.00, 'pending', 'pending'),
(24, 'LN3202', '2026-10-26', 60000.00, 0.00, 'pending', 'pending'),
(25, 'LN3202', '2026-10-27', 60000.00, 0.00, 'pending', 'pending'),
(26, 'LN3202', '2026-10-28', 60000.00, 0.00, 'pending', 'pending'),
(27, 'LN3202', '2026-10-29', 60000.00, 0.00, 'pending', 'pending'),
(28, 'LN3202', '2026-10-30', 40000.00, 0.00, 'pending', 'pending'),
(29, 'LN3506', '2026-11-24', 50000.00, 0.00, 'pending', 'pending'),
(30, 'LN3506', '2026-11-25', 50000.00, 0.00, 'pending', 'pending'),
(31, 'LN3506', '2026-11-26', 50000.00, 0.00, 'pending', 'pending'),
(32, 'LN3506', '2026-11-27', 50000.00, 0.00, 'pending', 'pending'),
(33, 'LN3506', '2026-11-28', 50000.00, 0.00, 'pending', 'pending'),
(34, 'LN3506', '2026-11-29', 50000.00, 0.00, 'pending', 'pending'),
(35, 'LN3506', '2026-11-30', 50000.00, 0.00, 'pending', 'pending'),
(36, 'LN3506', '2026-12-01', 50000.00, 0.00, 'pending', 'pending'),
(37, 'LN3506', '2026-12-02', 50000.00, 0.00, 'pending', 'pending'),
(38, 'LN3506', '2026-12-03', 50000.00, 0.00, 'pending', 'pending'),
(39, 'LN3506', '2026-12-04', 50000.00, 0.00, 'pending', 'pending'),
(40, 'LN3506', '2026-12-05', 50000.00, 0.00, 'pending', 'pending'),
(41, 'LN3506', '2026-12-06', 50000.00, 0.00, 'pending', 'pending'),
(42, 'LN3506', '2026-12-07', 50000.00, 0.00, 'pending', 'pending'),
(43, 'LN3506', '2026-12-08', 50000.00, 0.00, 'pending', 'pending'),
(44, 'LN3506', '2026-12-09', 50000.00, 0.00, 'pending', 'pending'),
(45, 'LN3506', '2026-12-10', 50000.00, 0.00, 'pending', 'pending'),
(46, 'LN3506', '2026-12-11', 50000.00, 0.00, 'pending', 'pending'),
(47, 'LN3506', '2026-12-12', 50000.00, 0.00, 'pending', 'pending'),
(48, 'LN3506', '2026-12-13', 50000.00, 0.00, 'pending', 'pending');

-- --------------------------------------------------------

--
-- Table structure for table `repayment`
--

CREATE TABLE `repayment` (
  `id` bigint(20) NOT NULL,
  `loan_id` varchar(70) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `client_name` varchar(255) NOT NULL,
  `client_amount` decimal(65,2) NOT NULL DEFAULT 0.00,
  `date` datetime DEFAULT current_timestamp(),
  `status` enum('done') DEFAULT 'done',
  `payment_status` enum('partial_paid','paid','advance') DEFAULT NULL,
  `payment_field` enum('office','field') DEFAULT NULL,
  `signed_by` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `repayment`
--

INSERT INTO `repayment` (`id`, `loan_id`, `company_id`, `branch_id`, `client_id`, `client_name`, `client_amount`, `date`, `status`, `payment_status`, `payment_field`, `signed_by`) VALUES
(1, 'LN4429', 108012, 6574658, 7873765, 'Kampire Joy', 26000.00, '2026-10-23 09:36:50', 'done', NULL, NULL, 'Jonathan David');

-- --------------------------------------------------------

--
-- Table structure for table `setting`
--

CREATE TABLE `setting` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `disable_loan_app` tinyint(1) DEFAULT 1,
  `report_generetion_time` time DEFAULT NULL,
  `interest_percentage` decimal(12,2) NOT NULL,
  `payment_frequency` varchar(255) NOT NULL CHECK (`payment_frequency` in ('daily','weekly','monthly','season')),
  `grace_period` int(20) NOT NULL,
  `isofficechargeenabled` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `setting`
--

INSERT INTO `setting` (`id`, `company_id`, `disable_loan_app`, `report_generetion_time`, `interest_percentage`, `payment_frequency`, `grace_period`, `isofficechargeenabled`) VALUES
(1, 284573, 1, '08:06:00', 10.00, 'Monthly', 2, 1);

-- --------------------------------------------------------

--
-- Table structure for table `sms_transaction_logs`
--

CREATE TABLE `sms_transaction_logs` (
  `id` bigint(20) NOT NULL,
  `sms_id` varchar(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `sms_purchase_total` varchar(255) NOT NULL,
  `date` datetime DEFAULT current_timestamp(),
  `package_status` enum('active','expired') DEFAULT 'active',
  `status` enum('success','failed') DEFAULT 'success'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sms_transaction_logs`
--

INSERT INTO `sms_transaction_logs` (`id`, `sms_id`, `company_id`, `amount`, `sms_purchase_total`, `date`, `package_status`, `status`) VALUES
(1, '89763', 108012, 7000.00, '2980', '2026-08-05 16:57:23', 'expired', 'success'),
(2, '6767920', 108012, 90000.00, '9800', '2026-08-05 16:57:23', 'active', 'success');

-- --------------------------------------------------------

--
-- Table structure for table `stock`
--

CREATE TABLE `stock` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `client_id` bigint(20) NOT NULL,
  `loan_id` varchar(70) NOT NULL,
  `client_name` varchar(255) DEFAULT NULL,
  `security_name` varchar(255) DEFAULT NULL,
  `picture` varchar(255) DEFAULT NULL,
  `released_date` date DEFAULT NULL,
  `status` enum('released','instock') DEFAULT 'instock',
  `collateral_registered_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stock`
--

INSERT INTO `stock` (`id`, `company_id`, `branch_id`, `client_id`, `loan_id`, `client_name`, `security_name`, `picture`, `released_date`, `status`, `collateral_registered_at`) VALUES
(1, 108012, 6574658, 7873765, 'LN4429', 'Kampire Joy', 'Land Details', 'collateral-LN4429-1792742900487.jpg', NULL, 'instock', '2026-10-23 08:08:20.680124'),
(2, 108012, 6574658, 481944, 'LN1246', 'Tumusime Eddy', 'Computer', 'collateral-LN1246-1792742949489.jpg', NULL, 'instock', '2026-10-23 08:09:09.627097');

-- --------------------------------------------------------

--
-- Table structure for table `super_admin_auto_notification`
--

CREATE TABLE `super_admin_auto_notification` (
  `id` int(20) NOT NULL,
  `reminder` varchar(255) NOT NULL,
  `overdue` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT current_timestamp(6),
  `updated_at` datetime(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `super_admin_auto_notification`
--

INSERT INTO `super_admin_auto_notification` (`id`, `reminder`, `overdue`, `created_at`, `updated_at`) VALUES
(1, 'hello every need to to activate their company before you account have been suspended', 'hello were here to solve your problem', '2026-07-06 20:21:49.614898', '2026-09-04 06:47:30.000000');

-- --------------------------------------------------------

--
-- Table structure for table `super_notification_setting`
--

CREATE TABLE `super_notification_setting` (
  `id` bigint(20) NOT NULL,
  `notification` varchar(255) DEFAULT NULL CHECK (`notification` in ('Remainder_notification','manual_notification')),
  `status` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `super_setting`
--

CREATE TABLE `super_setting` (
  `id` bigint(20) NOT NULL,
  `interest_percentage_ration` decimal(12,4) DEFAULT NULL,
  `grace_period` bigint(20) DEFAULT NULL,
  `lock_after_days` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `agent_amount` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `super_setting`
--

INSERT INTO `super_setting` (`id`, `interest_percentage_ration`, `grace_period`, `lock_after_days`, `created_at`, `updated_at`, `agent_amount`) VALUES
(1, 5.0000, 2, 1, '2026-07-06 18:21:49', '2026-09-04 04:47:30', '2');

-- --------------------------------------------------------

--
-- Table structure for table `terms_penalties`
--

CREATE TABLE `terms_penalties` (
  `id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `interest_percentage_penelty` bigint(20) DEFAULT NULL,
  `grace_period` varchar(255) DEFAULT NULL,
  `penalte_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `transcation_log`
--

CREATE TABLE `transcation_log` (
  `id` bigint(20) NOT NULL,
  `transcation_id` bigint(20) NOT NULL,
  `company_id` bigint(20) DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `transcation_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('done','failed') DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` bigint(20) NOT NULL,
  `company_id` bigint(70) NOT NULL,
  `branch_id` bigint(70) DEFAULT NULL,
  `names` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `status` enum('active','suspended') DEFAULT 'active',
  `role` enum('superadmin','subadmin','cashier','field_officer','agent','user') NOT NULL DEFAULT 'user',
  `profile_photo` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `is_password_set` tinyint(1) DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `company_id`, `branch_id`, `names`, `email`, `phone`, `status`, `role`, `profile_photo`, `password`, `is_password_set`, `created_at`, `updated_at`) VALUES
(156571, 357151, NULL, 'bugingo Blaise', 'bugingo1@gmail.com', '0787345640', 'active', 'superadmin', NULL, '$2b$08$1TZ7JdnRaXqAlS4BVUR0YejIHKLdWSSOGDohM.fx.P2C1fXzHkR6O', 1, '2026-07-09 09:10:11', '2026-07-09 09:15:02'),
(230551, 108012, NULL, 'Mugisha Dan', 'dan@gmail.com', '0798724546', 'active', 'subadmin', 'user-230551-1791534897733.jpg', '$2b$08$MF3DBiFkpFPinP3xE8L1qOvKl347.bEsZ2QMLlJbeTaMNWAqQOS7W', 1, '2026-07-09 09:05:25', '2026-10-09 10:34:57'),
(584211, 284573, NULL, 'kemirembe Joyce', 'codejoiner15@gmail.com', '0798724540', 'suspended', 'subadmin', 'user-584211-1790438899241.jpeg', '$2b$08$Ze/A9akUjO.KMj9UFbsD0OZxwif/fzDBNcQTprujaYXwum0C8iveq', 1, '2026-07-09 09:11:53', '2026-09-26 18:08:19'),
(4823394, 108012, 890765, 'Ishimwe Precious', 'preciouswebale@gmail.com', '0732789551', 'active', 'cashier', 'user-4823394-1792518444832.jpeg', '$2b$08$jIUeM7TKykz4plKcWvvZ..zS5YLhIPnN4PyEQT.8rn2tC.ETbnbbC', 1, '2026-10-16 10:03:36', '2026-10-20 19:47:24'),
(8503289, 108012, 6574658, 'Jonathan David', 'jonathan015@gmail.com', '0798124546', 'active', 'cashier', 'user-8503289-1791535418827.png', '$2b$08$jIUeM7TKykz4plKcWvvZ..zS5YLhIPnN4PyEQT.8rn2tC.ETbnbbC', 1, '2026-09-17 09:58:27', '2026-10-09 14:00:06');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `agent`
--
ALTER TABLE `agent`
  ADD PRIMARY KEY (`id`,`agent_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD KEY `agent_id` (`agent_id`);

--
-- Indexes for table `agent_log`
--
ALTER TABLE `agent_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `agent_id` (`agent_id`);

--
-- Indexes for table `billing`
--
ALTER TABLE `billing`
  ADD PRIMARY KEY (`id`,`bill_id`),
  ADD UNIQUE KEY `bill_id` (`bill_id`),
  ADD UNIQUE KEY `company_id_2` (`company_id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `branch`
--
ALTER TABLE `branch`
  ADD PRIMARY KEY (`branch_id`),
  ADD UNIQUE KEY `id` (`id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `cashier`
--
ALTER TABLE `cashier`
  ADD PRIMARY KEY (`id`,`cashier_id`),
  ADD UNIQUE KEY `cashier_contact` (`cashier_contact`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`),
  ADD KEY `idx_cashier_id` (`cashier_id`);

--
-- Indexes for table `client`
--
ALTER TABLE `client`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`),
  ADD KEY `indx_client_id` (`client_id`);

--
-- Indexes for table `client_flag`
--
ALTER TABLE `client_flag`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`);

--
-- Indexes for table `collateral_stocknotification`
--
ALTER TABLE `collateral_stocknotification`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `company`
--
ALTER TABLE `company`
  ADD PRIMARY KEY (`company_id`),
  ADD UNIQUE KEY `company_name` (`company_name`),
  ADD UNIQUE KEY `admin_name` (`admin_name`),
  ADD UNIQUE KEY `admin_id` (`admin_id`),
  ADD UNIQUE KEY `company_id` (`company_id`),
  ADD KEY `fk_comp_agent` (`agent_id`);

--
-- Indexes for table `company_auto_notification`
--
ALTER TABLE `company_auto_notification`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `company_id` (`company_id`),
  ADD KEY `idx_company_id` (`company_id`);

--
-- Indexes for table `company_sms_balance`
--
ALTER TABLE `company_sms_balance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `company_id_2` (`company_id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `company_sms_usage`
--
ALTER TABLE `company_sms_usage`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_company_date` (`company_id`,`usage_date`);

--
-- Indexes for table `demand`
--
ALTER TABLE `demand`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_demand_branch` (`branch_id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `idx_client_id` (`client_id`);

--
-- Indexes for table `expense`
--
ALTER TABLE `expense`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_company_expense` (`company_id`),
  ADD KEY `idx_expense` (`branch_id`);

--
-- Indexes for table `field_officer`
--
ALTER TABLE `field_officer`
  ADD PRIMARY KEY (`field_officer_id`),
  ADD UNIQUE KEY `contact` (`contact`),
  ADD KEY `fk_field_company` (`company_id`),
  ADD KEY `fk_field_branch` (`branch_id`);

--
-- Indexes for table `linktoken`
--
ALTER TABLE `linktoken`
  ADD PRIMARY KEY (`userid`);

--
-- Indexes for table `loan`
--
ALTER TABLE `loan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `loan_id` (`loan_id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`),
  ADD KEY `idx_client_id_national_id` (`client_id`,`national_id`),
  ADD KEY `national_id` (`national_id`);

--
-- Indexes for table `location`
--
ALTER TABLE `location`
  ADD PRIMARY KEY (`id`,`location_id`),
  ADD KEY `idx_client_id` (`client_id`);

--
-- Indexes for table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`notification_id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `office`
--
ALTER TABLE `office`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `office_charge`
--
ALTER TABLE `office_charge`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`);

--
-- Indexes for table `operations`
--
ALTER TABLE `operations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_created_at` (`create_at`),
  ADD KEY `fk_company_id` (`company_id`),
  ADD KEY `fk_branch_id` (`receiver_branch_id`);

--
-- Indexes for table `payment_schedule`
--
ALTER TABLE `payment_schedule`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_loan_id` (`loan_id`);

--
-- Indexes for table `repayment`
--
ALTER TABLE `repayment`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`),
  ADD KEY `client_id` (`client_id`),
  ADD KEY `idx_repay_id` (`id`),
  ADD KEY `loan_id` (`loan_id`);

--
-- Indexes for table `setting`
--
ALTER TABLE `setting`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `company_id_2` (`company_id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `sms_transaction_logs`
--
ALTER TABLE `sms_transaction_logs`
  ADD PRIMARY KEY (`id`,`sms_id`),
  ADD KEY `company_id` (`company_id`);

--
-- Indexes for table `stock`
--
ALTER TABLE `stock`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `loan_id` (`loan_id`);

--
-- Indexes for table `super_admin_auto_notification`
--
ALTER TABLE `super_admin_auto_notification`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `super_notification_setting`
--
ALTER TABLE `super_notification_setting`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `super_setting`
--
ALTER TABLE `super_setting`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `terms_penalties`
--
ALTER TABLE `terms_penalties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `branch_id` (`branch_id`);

--
-- Indexes for table `transcation_log`
--
ALTER TABLE `transcation_log`
  ADD PRIMARY KEY (`id`,`transcation_id`),
  ADD KEY `company_id` (`company_id`),
  ADD KEY `idx_date` (`transcation_date`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD KEY `indx_user_id` (`user_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `user_id_2` (`user_id`),
  ADD KEY `user_id_3` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `agent_log`
--
ALTER TABLE `agent_log`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `billing`
--
ALTER TABLE `billing`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `branch`
--
ALTER TABLE `branch`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `cashier`
--
ALTER TABLE `cashier`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `client`
--
ALTER TABLE `client`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `client_flag`
--
ALTER TABLE `client_flag`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `collateral_stocknotification`
--
ALTER TABLE `collateral_stocknotification`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `company`
--
ALTER TABLE `company`
  MODIFY `company_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=995612;

--
-- AUTO_INCREMENT for table `company_sms_balance`
--
ALTER TABLE `company_sms_balance`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `company_sms_usage`
--
ALTER TABLE `company_sms_usage`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `demand`
--
ALTER TABLE `demand`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `expense`
--
ALTER TABLE `expense`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `field_officer`
--
ALTER TABLE `field_officer`
  MODIFY `field_officer_id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `linktoken`
--
ALTER TABLE `linktoken`
  MODIFY `userid` bigint(70) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8503290;

--
-- AUTO_INCREMENT for table `loan`
--
ALTER TABLE `loan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `location`
--
ALTER TABLE `location`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notification`
--
ALTER TABLE `notification`
  MODIFY `notification_id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `office`
--
ALTER TABLE `office`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `office_charge`
--
ALTER TABLE `office_charge`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `operations`
--
ALTER TABLE `operations`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `payment_schedule`
--
ALTER TABLE `payment_schedule`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT for table `repayment`
--
ALTER TABLE `repayment`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `setting`
--
ALTER TABLE `setting`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `sms_transaction_logs`
--
ALTER TABLE `sms_transaction_logs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `stock`
--
ALTER TABLE `stock`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `super_admin_auto_notification`
--
ALTER TABLE `super_admin_auto_notification`
  MODIFY `id` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `super_notification_setting`
--
ALTER TABLE `super_notification_setting`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `super_setting`
--
ALTER TABLE `super_setting`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `terms_penalties`
--
ALTER TABLE `terms_penalties`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `transcation_log`
--
ALTER TABLE `transcation_log`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8503290;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `agent_log`
--
ALTER TABLE `agent_log`
  ADD CONSTRAINT `agent_log_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`);

--
-- Constraints for table `billing`
--
ALTER TABLE `billing`
  ADD CONSTRAINT `billing_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;

--
-- Constraints for table `branch`
--
ALTER TABLE `branch`
  ADD CONSTRAINT `branch_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `cashier`
--
ALTER TABLE `cashier`
  ADD CONSTRAINT `cashier_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `cashier_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE;

--
-- Constraints for table `client`
--
ALTER TABLE `client`
  ADD CONSTRAINT `client_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`),
  ADD CONSTRAINT `client_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`);

--
-- Constraints for table `client_flag`
--
ALTER TABLE `client_flag`
  ADD CONSTRAINT `client_flag_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `client_flag_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE;

--
-- Constraints for table `company_auto_notification`
--
ALTER TABLE `company_auto_notification`
  ADD CONSTRAINT `company_auto_notification_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`);

--
-- Constraints for table `company_sms_balance`
--
ALTER TABLE `company_sms_balance`
  ADD CONSTRAINT `company_sms_balance_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;

--
-- Constraints for table `company_sms_usage`
--
ALTER TABLE `company_sms_usage`
  ADD CONSTRAINT `company_sms_usage_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company_sms_balance` (`company_id`);

--
-- Constraints for table `demand`
--
ALTER TABLE `demand`
  ADD CONSTRAINT `demand_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_demand_branch` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_demand_client` FOREIGN KEY (`client_id`) REFERENCES `client` (`client_id`) ON UPDATE CASCADE;

--
-- Constraints for table `expense`
--
ALTER TABLE `expense`
  ADD CONSTRAINT `fk_branch_expense` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_company_expense` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;

--
-- Constraints for table `field_officer`
--
ALTER TABLE `field_officer`
  ADD CONSTRAINT `fk_field_branch` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`),
  ADD CONSTRAINT `fk_field_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`);

--
-- Constraints for table `loan`
--
ALTER TABLE `loan`
  ADD CONSTRAINT `loan_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `loan_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `loan_ibfk_3` FOREIGN KEY (`client_id`) REFERENCES `client` (`client_id`) ON UPDATE CASCADE;

--
-- Constraints for table `location`
--
ALTER TABLE `location`
  ADD CONSTRAINT `location_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `client` (`client_id`) ON UPDATE CASCADE;

--
-- Constraints for table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `notification_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `office`
--
ALTER TABLE `office`
  ADD CONSTRAINT `office_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `office_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `office_ibfk_3` FOREIGN KEY (`client_id`) REFERENCES `client` (`client_id`) ON UPDATE CASCADE;

--
-- Constraints for table `office_charge`
--
ALTER TABLE `office_charge`
  ADD CONSTRAINT `office_charge_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`),
  ADD CONSTRAINT `office_charge_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`);

--
-- Constraints for table `operations`
--
ALTER TABLE `operations`
  ADD CONSTRAINT `fk_branch_id` FOREIGN KEY (`receiver_branch_id`) REFERENCES `branch` (`branch_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_company_id` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;

--
-- Constraints for table `payment_schedule`
--
ALTER TABLE `payment_schedule`
  ADD CONSTRAINT `fk_loan` FOREIGN KEY (`loan_id`) REFERENCES `loan` (`loan_id`) ON UPDATE CASCADE;

--
-- Constraints for table `repayment`
--
ALTER TABLE `repayment`
  ADD CONSTRAINT `repayment_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `loan` (`client_id`),
  ADD CONSTRAINT `repayment_ibfk_2` FOREIGN KEY (`client_id`) REFERENCES `client` (`client_id`),
  ADD CONSTRAINT `repayment_ibfk_3` FOREIGN KEY (`loan_id`) REFERENCES `loan` (`loan_id`);

--
-- Constraints for table `setting`
--
ALTER TABLE `setting`
  ADD CONSTRAINT `setting_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `sms_transaction_logs`
--
ALTER TABLE `sms_transaction_logs`
  ADD CONSTRAINT `sms_transaction_logs_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;

--
-- Constraints for table `terms_penalties`
--
ALTER TABLE `terms_penalties`
  ADD CONSTRAINT `terms_penalties_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `terms_penalties_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branch` (`branch_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `transcation_log`
--
ALTER TABLE `transcation_log`
  ADD CONSTRAINT `transcation_log_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company` (`company_id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
