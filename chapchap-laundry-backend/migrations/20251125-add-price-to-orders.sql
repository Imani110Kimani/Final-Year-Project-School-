-- Migration: Add price column to orders table
ALTER TABLE orders ADD COLUMN price VARCHAR(32);
