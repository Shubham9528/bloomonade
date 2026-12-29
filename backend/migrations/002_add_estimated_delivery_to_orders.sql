-- Bloomonade Backend — Migration 002
-- Add estimated_delivery column to orders table
-- Run after 001_initial.sql

ALTER TABLE orders ADD COLUMN IF NOT EXISTS estimated_delivery VARCHAR(50);
