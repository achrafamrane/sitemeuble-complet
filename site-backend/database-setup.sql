-- Script de création de la base de données PostgreSQL pour SiteMeuble
-- Exécuter ce script en tant qu'utilisateur postgres ou superutilisateur

-- Créer la base de données
CREATE DATABASE sitemeuble_db;

-- Créer l'utilisateur
CREATE USER sitemeuble_user WITH PASSWORD 'sitemeuble_password';

-- Donner les privilèges sur la base de données
GRANT ALL PRIVILEGES ON DATABASE sitemeuble_db TO sitemeuble_user;

-- Se connecter à la base de données
\c sitemeuble_db;

-- Donner les privilèges sur le schéma public
GRANT ALL ON SCHEMA public TO sitemeuble_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO sitemeuble_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO sitemeuble_user;

-- Configurer les privilèges par défaut pour les futures tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sitemeuble_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO sitemeuble_user;

-- Créer les bases de données pour les environnements de développement et production
CREATE DATABASE sitemeuble_dev;
CREATE DATABASE sitemeuble_prod;

-- Créer les utilisateurs pour les environnements
CREATE USER sitemeuble_dev WITH PASSWORD 'dev_password';
CREATE USER sitemeuble_prod WITH PASSWORD 'prod_password';

-- Donner les privilèges sur les bases de données de développement et production
GRANT ALL PRIVILEGES ON DATABASE sitemeuble_dev TO sitemeuble_dev;
GRANT ALL PRIVILEGES ON DATABASE sitemeuble_prod TO sitemeuble_prod;

-- Se connecter à la base de développement
\c sitemeuble_dev;
GRANT ALL ON SCHEMA public TO sitemeuble_dev;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO sitemeuble_dev;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO sitemeuble_dev;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sitemeuble_dev;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO sitemeuble_dev;

-- Se connecter à la base de production
\c sitemeuble_prod;
GRANT ALL ON SCHEMA public TO sitemeuble_prod;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO sitemeuble_prod;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO sitemeuble_prod;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sitemeuble_prod;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO sitemeuble_prod;

-- Afficher les informations de connexion
\echo 'Base de données créée avec succès !'
\echo 'Base de données principale: sitemeuble_db'
\echo 'Utilisateur: sitemeuble_user'
\echo 'Mot de passe: sitemeuble_password'
\echo ''
\echo 'Base de données de développement: sitemeuble_dev'
\echo 'Utilisateur: sitemeuble_dev'
\echo 'Mot de passe: dev_password'
\echo ''
\echo 'Base de données de production: sitemeuble_prod'
\echo 'Utilisateur: sitemeuble_prod'
\echo 'Mot de passe: prod_password'
