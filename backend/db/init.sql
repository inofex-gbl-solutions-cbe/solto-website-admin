-- Run once as a Postgres superuser if you prefer to create things manually.
-- (The API also creates the schema automatically on startup.)
CREATE DATABASE ecom;
\c ecom
CREATE SCHEMA IF NOT EXISTS ecom;
