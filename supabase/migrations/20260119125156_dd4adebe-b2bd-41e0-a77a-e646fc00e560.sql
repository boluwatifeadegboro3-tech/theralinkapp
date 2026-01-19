-- Add 'observer' to the circle_member_status enum
-- This allows moderators to join circles without taking user spots
ALTER TYPE circle_member_status ADD VALUE 'observer';