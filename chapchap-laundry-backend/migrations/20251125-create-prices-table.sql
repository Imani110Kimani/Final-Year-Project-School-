-- SQL script to create the prices table for your app
CREATE TABLE IF NOT EXISTS prices (
  id SERIAL PRIMARY KEY,
  service VARCHAR(255) NOT NULL,
  price VARCHAR(32) NOT NULL
);
