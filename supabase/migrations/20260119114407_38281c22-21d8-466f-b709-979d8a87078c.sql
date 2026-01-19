-- Add questionnaire columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS intent_reasons text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS coping_patterns text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS intensity_level text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS support_goals text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS support_preference text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS energy_level text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS additional_context text;

-- Insert comprehensive global emergency resources
-- Africa
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('South Africa', 'SADAG', 'South African Depression & Anxiety Group - 24/7 helpline', '0800 567 567', false),
('South Africa', 'Emergency Services', 'Police, Ambulance, Fire', '10111', false),
('Nigeria', 'SURPIN', 'Suicide Research & Prevention Initiative', '+234 806 210 6493', false),
('Nigeria', 'Emergency Services', 'Police & Emergency', '199', false),
('Kenya', 'Befrienders Kenya', 'Crisis support and suicide prevention', '+254 722 178 177', false),
('Kenya', 'Emergency Services', 'Police & Ambulance', '999', false),
('Egypt', 'Befrienders Cairo', 'Emotional support helpline', '+20 762 1602', false),
('Egypt', 'Emergency Services', 'Police', '122', false),
('Ghana', 'Mental Health Authority', 'Ghana mental health support', '+233 302 662 626', false),
('Ghana', 'Emergency Services', 'Police & Ambulance', '191', false);

-- Latin America
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('Argentina', 'Centro de Asistencia al Suicida', '24-hour crisis line', '135', false),
('Argentina', 'Emergency Services', 'Police & Ambulance', '911', false),
('Mexico', 'SAPTEL', 'Emotional support and crisis intervention', '55 5259 8121', false),
('Mexico', 'Emergency Services', 'National Emergency Number', '911', false),
('Colombia', 'Línea 106', 'National crisis and support line', '106', false),
('Colombia', 'Emergency Services', 'Police & Ambulance', '123', false),
('Chile', 'Fono Salud', 'Mental health support line', '600 360 7777', false),
('Chile', 'Emergency Services', 'Police & Ambulance', '131', false),
('Brazil', 'CVV', 'Centro de Valorização da Vida - 24/7 support', '188', false),
('Brazil', 'Emergency Services', 'Police & Ambulance', '190', false),
('Peru', 'Línea 113', 'Mental health support', '113', false),
('Peru', 'Emergency Services', 'Police & Ambulance', '105', false);

-- Asia
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('Indonesia', 'Into The Light', 'Mental health and crisis support', '+62 21 7884 5555', false),
('Indonesia', 'Emergency Services', 'Police & Ambulance', '110', false),
('Philippines', 'Hopeline', 'Crisis support 24/7', '0917 558 4673', false),
('Philippines', 'Emergency Services', 'National Emergency', '911', false),
('Thailand', 'Samaritans of Thailand', 'Emotional support hotline', '02 713 6793', false),
('Thailand', 'Emergency Services', 'Police & Ambulance', '191', false),
('Vietnam', 'Mental Health Hotline', 'National mental health support', '1800 599 920', false),
('Vietnam', 'Emergency Services', 'Police', '113', false),
('Singapore', 'SOS Samaritans', '24-hour crisis hotline', '1800 221 4444', false),
('Singapore', 'Emergency Services', 'Police & Ambulance', '999', false),
('Malaysia', 'Befrienders KL', 'Emotional support', '+60 3 7956 8145', false),
('Malaysia', 'Emergency Services', 'Police & Ambulance', '999', false),
('Japan', 'TELL Lifeline', 'English counseling and support', '03 5774 0992', false),
('Japan', 'Emergency Services', 'Police & Ambulance', '110', false),
('South Korea', 'Korea Suicide Prevention Center', '24-hour crisis line', '1393', false),
('South Korea', 'Emergency Services', 'Police & Ambulance', '112', false),
('India', 'iCall', 'Psychosocial helpline', '9152987821', false),
('India', 'Emergency Services', 'National Emergency', '112', false),
('China', 'Beijing Suicide Research', 'Crisis intervention', '010-82951332', false),
('China', 'Emergency Services', 'Police', '110', false);

-- Europe
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('Poland', 'Telefon Zaufania', 'Trust helpline for emotional support', '116 123', false),
('Poland', 'Emergency Services', 'Police & Ambulance', '112', false),
('Netherlands', '113 Zelfmoordpreventie', 'Suicide prevention', '113', false),
('Netherlands', 'Emergency Services', 'Police & Ambulance', '112', false),
('Sweden', 'Mind Självmordslinjen', 'Suicide prevention line', '90101', false),
('Sweden', 'Emergency Services', 'Police & Ambulance', '112', false),
('Norway', 'Mental Helse', 'Mental health helpline', '116 123', false),
('Norway', 'Emergency Services', 'Police & Ambulance', '112', false),
('Switzerland', 'Die Dargebotene Hand', 'Emotional support', '143', false),
('Switzerland', 'Emergency Services', 'Police & Ambulance', '112', false),
('Spain', 'Teléfono de la Esperanza', '24-hour crisis support', '717 003 717', false),
('Spain', 'Emergency Services', 'Police & Ambulance', '112', false),
('Italy', 'Telefono Amico', 'Emotional support helpline', '02 2327 2327', false),
('Italy', 'Emergency Services', 'Police & Ambulance', '112', false),
('France', 'SOS Amitié', 'Emotional support 24/7', '09 72 39 40 50', false),
('France', 'Emergency Services', 'Police & Ambulance', '112', false),
('Germany', 'Telefonseelsorge', 'Emotional support 24/7', '0800 111 0 111', false),
('Germany', 'Emergency Services', 'Police & Ambulance', '112', false),
('Portugal', 'SOS Voz Amiga', 'Emotional support', '213 544 545', false),
('Portugal', 'Emergency Services', 'Police & Ambulance', '112', false),
('Ireland', 'Samaritans Ireland', '24/7 listening service', '116 123', false),
('Ireland', 'Emergency Services', 'Police & Ambulance', '999', false),
('Belgium', 'Centre de Prévention du Suicide', 'Suicide prevention', '0800 32 123', false),
('Belgium', 'Emergency Services', 'Police & Ambulance', '112', false),
('Austria', 'Telefonseelsorge', 'Crisis support', '142', false),
('Austria', 'Emergency Services', 'Police & Ambulance', '112', false),
('Greece', 'Klimaka NGO', 'Suicide prevention', '1018', false),
('Greece', 'Emergency Services', 'Police & Ambulance', '112', false);

-- Middle East
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('UAE', 'Support Line Dubai', 'Mental health support', '800 4673', false),
('UAE', 'Emergency Services', 'Police & Ambulance', '999', false),
('Saudi Arabia', 'NCMH', 'National Center for Mental Health', '920033360', false),
('Saudi Arabia', 'Emergency Services', 'Police & Ambulance', '999', false),
('Israel', 'ERAN', 'Emotional first aid', '1201', false),
('Israel', 'Emergency Services', 'Police & Ambulance', '100', false),
('Turkey', 'Sağlık Bakanlığı ALO', 'Health ministry helpline', '182', false),
('Turkey', 'Emergency Services', 'Police & Ambulance', '112', false);

-- Oceania
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('New Zealand', 'Lifeline NZ', '24/7 counselling and support', '0800 543 354', false),
('New Zealand', 'Emergency Services', 'Police, Fire, Ambulance', '111', false),
('Australia', 'Lifeline Australia', '24/7 crisis support', '13 11 14', false),
('Australia', 'Emergency Services', 'Police, Fire, Ambulance', '000', false);

-- North America (adding more)
INSERT INTO resources (country, title, description, phone, is_global) VALUES
('United States', 'Emergency Services', 'Police, Fire, Ambulance', '911', false),
('Canada', 'Emergency Services', 'Police, Fire, Ambulance', '911', false);

-- Add global resources
INSERT INTO resources (country, title, description, url, is_global) VALUES
('Global', 'International Association for Suicide Prevention', 'Find a crisis center worldwide', 'https://www.iasp.info/resources/Crisis_Centres/', true),
('Global', 'findahelpline.com', 'Find free, confidential support in your country', 'https://findahelpline.com/', true),
('Global', 'Crisis Text Line', 'Text-based support in US, UK, Canada, Ireland', 'https://www.crisistextline.org/', true);