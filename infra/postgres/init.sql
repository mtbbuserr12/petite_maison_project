\set ON_ERROR_STOP on
\getenv community COMMUNITY_PASSWORD
\getenv moderation MODERATION_PASSWORD
\getenv identity KEYCLOAK_PASSWORD

CREATE ROLE community LOGIN PASSWORD :'community';
CREATE ROLE moderation LOGIN PASSWORD :'moderation';
CREATE ROLE keycloak LOGIN PASSWORD :'identity';

CREATE DATABASE annonces OWNER community;
CREATE DATABASE moderation OWNER moderation;
CREATE DATABASE keycloak OWNER keycloak;

REVOKE ALL ON DATABASE annonces FROM PUBLIC;
REVOKE ALL ON DATABASE moderation FROM PUBLIC;
REVOKE ALL ON DATABASE keycloak FROM PUBLIC;
