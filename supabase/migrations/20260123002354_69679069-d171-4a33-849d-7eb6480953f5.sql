-- Phase 1.1: Expand Role System (separate transaction)
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'therapist';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'enterprise_admin';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'partner';