CREATE DATABASE  IF NOT EXISTS `biblioteca_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `biblioteca_db`;
-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: biblioteca_db
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `emprestimos`
--

DROP TABLE IF EXISTS `emprestimos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `emprestimos` (
  `id_emprestimo` int NOT NULL AUTO_INCREMENT,
  `data_emprestimo` date NOT NULL DEFAULT (curdate()),
  `data_prevista` date NOT NULL,
  `data_devolucao` date DEFAULT NULL,
  `status_devolucao` varchar(20) NOT NULL DEFAULT 'ativo',
  `id_usuario` int DEFAULT NULL,
  `id_multa` int DEFAULT NULL,
  `id_livro` int DEFAULT NULL,
  PRIMARY KEY (`id_emprestimo`),
  KEY `fk_emprestimos_usuario` (`id_usuario`),
  KEY `fk_emprestimos_multa` (`id_multa`),
  KEY `fk_emprestimos_livro` (`id_livro`),
  CONSTRAINT `fk_emprestimos_livro` FOREIGN KEY (`id_livro`) REFERENCES `livros` (`id_livro`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_emprestimos_multa` FOREIGN KEY (`id_multa`) REFERENCES `multas` (`id_multa`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_emprestimos_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `emprestimos`
--

LOCK TABLES `emprestimos` WRITE;
/*!40000 ALTER TABLE `emprestimos` DISABLE KEYS */;
INSERT INTO `emprestimos` VALUES (2,'2025-11-21','2025-11-29','2025-11-21','ativo',NULL,NULL,2),(3,'2025-11-21','2025-11-15','2025-11-21','ativo',NULL,NULL,1),(4,'2025-11-21','2025-11-15','2025-11-21','ativo',NULL,NULL,2),(5,'2025-11-21','2025-11-15','2025-11-21','ativo',NULL,NULL,2),(6,'2025-11-21','2025-11-29','2025-11-21','ativo',NULL,NULL,6),(7,'2025-11-21','2025-11-15','2025-11-21','ativo',NULL,NULL,2),(8,'2025-11-21','2025-11-29','2025-11-21','ativo',NULL,NULL,1),(10,'2025-11-21','2025-11-15','2025-11-21','ativo',NULL,NULL,1),(11,'2025-11-21','2025-11-29','2025-11-21','ativo',NULL,NULL,1),(12,'2025-11-21','2025-11-29','2025-11-21','ativo',6,NULL,1),(13,'2025-11-21','2025-11-15','2025-11-21','ativo',6,8,1);
/*!40000 ALTER TABLE `emprestimos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `livros`
--

DROP TABLE IF EXISTS `livros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `livros` (
  `id_livro` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `autor` varchar(255) NOT NULL,
  `edicao` varchar(50) DEFAULT NULL,
  `categoria` enum('romance','poesia','ciências humanas') NOT NULL,
  `data_cadastro` date NOT NULL DEFAULT (curdate()),
  `numero_exemplares` int NOT NULL DEFAULT '1',
  `tipo_de_material` enum('livro','periódico','tese','dissertação','audiovisual') NOT NULL,
  PRIMARY KEY (`id_livro`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `livros`
--

LOCK TABLES `livros` WRITE;
/*!40000 ALTER TABLE `livros` DISABLE KEYS */;
INSERT INTO `livros` VALUES (1,'Dom Casmurro','Machado de Assis','1ª','romance','2025-11-18',11,'livro'),(2,'Grande Sertão: Veredas','João Guimarães Rosa','2ª','romance','2025-11-18',7,'livro'),(3,'Os Lusíadas','Luís de Camões','3ª','poesia','2025-11-18',2,'livro'),(4,'A Hora da Estrela','Clarice Lispector','1ª','romance','2025-11-18',4,'livro'),(5,'Introdução à Psicologia','Ana Sousa','1ª','ciências humanas','2025-11-18',6,'livro'),(6,'Física Moderna','Carlos P. Lima','4ª','ciências humanas','2025-11-18',3,'livro'),(7,'Poesias Reunidas','Cecília Meireles','1ª','poesia','2025-11-18',3,'livro'),(8,'Metodologia Científica','Sérgio Ribeiro','2ª','ciências humanas','2025-11-18',5,'livro'),(9,'História do Brasil','Beatriz Nogueira','3ª','ciências humanas','2025-11-18',4,'livro'),(10,'Tecnologia e Sociedade','Marcos Duarte','2ª','ciências humanas','2025-11-18',2,'livro'),(11,'Teses e Ensaios','Paulo Almeida','1ª','ciências humanas','2025-11-18',1,'tese');
/*!40000 ALTER TABLE `livros` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `multas`
--

DROP TABLE IF EXISTS `multas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `multas` (
  `id_multa` int NOT NULL AUTO_INCREMENT,
  `valor_multa` decimal(4,2) NOT NULL,
  `data_vencimento` date NOT NULL,
  `data_pagamento` date DEFAULT NULL,
  `status_pagamento` varchar(100) DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `id_emprestimo` int NOT NULL,
  PRIMARY KEY (`id_multa`),
  KEY `fk_multas_usuario` (`id_usuario`),
  KEY `fk_multas_emprestimo` (`id_emprestimo`),
  CONSTRAINT `fk_multas_emprestimo` FOREIGN KEY (`id_emprestimo`) REFERENCES `emprestimos` (`id_emprestimo`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_multas_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `multas`
--

LOCK TABLES `multas` WRITE;
/*!40000 ALTER TABLE `multas` DISABLE KEYS */;
INSERT INTO `multas` VALUES (8,14.00,'2025-11-21','2025-11-21','Pago',6,13);
/*!40000 ALTER TABLE `multas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `relatorios`
--

DROP TABLE IF EXISTS `relatorios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `relatorios` (
  `id_relatorio` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(200) DEFAULT NULL,
  `data_geracao` date DEFAULT NULL,
  `conteudo` text,
  `id_usuario` int DEFAULT NULL,
  PRIMARY KEY (`id_relatorio`),
  KEY `fk_relatorios_usuario` (`id_usuario`),
  CONSTRAINT `fk_relatorios_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `relatorios`
--

LOCK TABLES `relatorios` WRITE;
/*!40000 ALTER TABLE `relatorios` DISABLE KEYS */;
/*!40000 ALTER TABLE `relatorios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservas`
--

DROP TABLE IF EXISTS `reservas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservas` (
  `id_reserva` int NOT NULL AUTO_INCREMENT,
  `data_reserva` date NOT NULL DEFAULT (curdate()),
  `status_reserva` enum('ativo','cancelada','pronta') DEFAULT NULL,
  `data_notificacao` date NOT NULL DEFAULT (curdate()),
  `id_usuario` int NOT NULL,
  `id_livro` int NOT NULL,
  PRIMARY KEY (`id_reserva`),
  KEY `fk_reservas_usuario` (`id_usuario`),
  KEY `fk_reservas_livro` (`id_livro`),
  CONSTRAINT `fk_reservas_livro` FOREIGN KEY (`id_livro`) REFERENCES `livros` (`id_livro`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reservas_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservas`
--

LOCK TABLES `reservas` WRITE;
/*!40000 ALTER TABLE `reservas` DISABLE KEYS */;
/*!40000 ALTER TABLE `reservas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nome_completo` varchar(100) NOT NULL,
  `data_cadastro` date NOT NULL DEFAULT (curdate()),
  `telefone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `endereco` text,
  `cpf` varchar(14) NOT NULL,
  `tipo_usuario` enum('professor','aluno','técnico') NOT NULL,
  `senha` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `cpf` (`cpf`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (6,'JOAO VITOR DE SOUZA MAGNO','2025-11-21','91984305286','joao.teste@exemplo.com','Moju Pará','047.999.782-92','aluno','98fb589bdc6c059a59384afc1662a685$6a8319e09ca15a37afe93bba76094c653e83bd06ba784ea765e56f3e254282ae');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_disponibilidade`
--

DROP TABLE IF EXISTS `vw_disponibilidade`;
/*!50001 DROP VIEW IF EXISTS `vw_disponibilidade`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_disponibilidade` AS SELECT 
 1 AS `id_livro`,
 1 AS `titulo`,
 1 AS `numero_exemplares`,
 1 AS `disponibilidade`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_emprestimos`
--

DROP TABLE IF EXISTS `vw_emprestimos`;
/*!50001 DROP VIEW IF EXISTS `vw_emprestimos`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_emprestimos` AS SELECT 
 1 AS `id_emprestimo`,
 1 AS `id_usuario`,
 1 AS `id_livro`,
 1 AS `data_emprestimo`,
 1 AS `data_prevista`,
 1 AS `data_devolucao`,
 1 AS `status_calculado`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_emprestimos_detalhados`
--

DROP TABLE IF EXISTS `vw_emprestimos_detalhados`;
/*!50001 DROP VIEW IF EXISTS `vw_emprestimos_detalhados`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_emprestimos_detalhados` AS SELECT 
 1 AS `id_emprestimo`,
 1 AS `data_emprestimo`,
 1 AS `data_prevista`,
 1 AS `data_devolucao`,
 1 AS `id_usuario`,
 1 AS `nome_completo`,
 1 AS `id_livro`,
 1 AS `titulo`,
 1 AS `status_calculado`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vw_disponibilidade`
--

/*!50001 DROP VIEW IF EXISTS `vw_disponibilidade`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_disponibilidade` AS select `l`.`id_livro` AS `id_livro`,`l`.`titulo` AS `titulo`,`l`.`numero_exemplares` AS `numero_exemplares`,(`l`.`numero_exemplares` - count(`e`.`id_emprestimo`)) AS `disponibilidade` from (`livros` `l` left join `emprestimos` `e` on(((`l`.`id_livro` = `e`.`id_livro`) and (`e`.`data_devolucao` is null)))) group by `l`.`id_livro`,`l`.`titulo`,`l`.`numero_exemplares` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_emprestimos`
--

/*!50001 DROP VIEW IF EXISTS `vw_emprestimos`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_emprestimos` AS select `e`.`id_emprestimo` AS `id_emprestimo`,`e`.`id_usuario` AS `id_usuario`,`e`.`id_livro` AS `id_livro`,`e`.`data_emprestimo` AS `data_emprestimo`,`e`.`data_prevista` AS `data_prevista`,`e`.`data_devolucao` AS `data_devolucao`,(case when (`e`.`data_devolucao` is not null) then 'devolvido' when (curdate() > `e`.`data_prevista`) then 'atrasado' else 'emprestado' end) AS `status_calculado` from `emprestimos` `e` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_emprestimos_detalhados`
--

/*!50001 DROP VIEW IF EXISTS `vw_emprestimos_detalhados`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_emprestimos_detalhados` AS select `e`.`id_emprestimo` AS `id_emprestimo`,`e`.`data_emprestimo` AS `data_emprestimo`,`e`.`data_prevista` AS `data_prevista`,`e`.`data_devolucao` AS `data_devolucao`,`u`.`id_usuario` AS `id_usuario`,`u`.`nome_completo` AS `nome_completo`,`l`.`id_livro` AS `id_livro`,`l`.`titulo` AS `titulo`,(case when (`e`.`data_devolucao` is not null) then 'devolvido' when (curdate() > `e`.`data_prevista`) then 'atrasado' else 'emprestado' end) AS `status_calculado` from ((`emprestimos` `e` join `usuarios` `u` on((`e`.`id_usuario` = `u`.`id_usuario`))) join `livros` `l` on((`e`.`id_livro` = `l`.`id_livro`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-28 20:13:46
