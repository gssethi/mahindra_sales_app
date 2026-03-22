-- ============================================
-- Tractor Models Table
-- ============================================
-- This table stores all tractor models for all brands
-- ============================================

USE mahindra_sales;

-- Create tractor_models table
CREATE TABLE IF NOT EXISTS tractor_models (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand VARCHAR(50) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    hp_range VARCHAR(50) NULL COMMENT 'e.g., 15-25 HP',
    series VARCHAR(100) NULL COMMENT 'e.g., Jivo Series, Arjun Series',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_brand_model (brand, model_name),
    INDEX idx_brand (brand),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert Mahindra Models
-- ============================================

-- Jivo Series (15-25 HP)
INSERT INTO tractor_models (brand, model_name, hp_range, series) VALUES
('Mahindra', 'Jivo 225 DI', '15-25 HP', 'Jivo Series'),
('Mahindra', 'Jivo 245 DI', '15-25 HP', 'Jivo Series'),
('Mahindra', 'Jivo 245 DI 4WD', '15-25 HP', 'Jivo Series'),
('Mahindra', 'Jivo 305 DI', '15-25 HP', 'Jivo Series'),

-- Yuvraj Series (15-20 HP)
('Mahindra', 'Yuvraj 215 NXT', '15-20 HP', 'Yuvraj Series'),
('Mahindra', 'Yuvraj 215 NXT 4WD', '15-20 HP', 'Yuvraj Series'),

-- OJA Series (Light Weight)
('Mahindra', 'OJA 2121', 'Light Weight', 'OJA Series'),
('Mahindra', 'OJA 2126', 'Light Weight', 'OJA Series'),
('Mahindra', 'OJA 3126', 'Light Weight', 'OJA Series'),
('Mahindra', 'OJA 3136', 'Light Weight', 'OJA Series'),

-- XP Plus Series
('Mahindra', 'XP Plus 275', NULL, 'XP Plus Series'),
('Mahindra', 'XP Plus 295', NULL, 'XP Plus Series'),
('Mahindra', 'XP Plus 395', NULL, 'XP Plus Series'),
('Mahindra', 'XP Plus 475', NULL, 'XP Plus Series'),
('Mahindra', 'XP Plus 575', NULL, 'XP Plus Series'),
('Mahindra', 'XP Plus 595', NULL, 'XP Plus Series'),

-- Novo Series
('Mahindra', 'Novo 265 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 275 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 275 DI 4WD', NULL, 'Novo Series'),
('Mahindra', 'Novo 285 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 295 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 305 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 405 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 475 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 505 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 555 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 575 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 585 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 595 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 605 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 655 DI', NULL, 'Novo Series'),
('Mahindra', 'Novo 755 DI', NULL, 'Novo Series'),

-- Yuvo Series
('Mahindra', 'Yuvo 215 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 265 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 275 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 285 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 405 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 415 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 475 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 575 DI', NULL, 'Yuvo Series'),
('Mahindra', 'Yuvo 585 DI', NULL, 'Yuvo Series'),

-- Yuvo Tech+ Series
('Mahindra', 'Yuvo Tech+ 275', NULL, 'Yuvo Tech+ Series'),
('Mahindra', 'Yuvo Tech+ 405', NULL, 'Yuvo Tech+ Series'),
('Mahindra', 'Yuvo Tech+ 415', NULL, 'Yuvo Tech+ Series'),
('Mahindra', 'Yuvo Tech+ 475', NULL, 'Yuvo Tech+ Series'),
('Mahindra', 'Yuvo Tech+ 575', NULL, 'Yuvo Tech+ Series'),
('Mahindra', 'Yuvo Tech+ 585', NULL, 'Yuvo Tech+ Series'),

-- DI Series (Classic)
('Mahindra', '255 DI', NULL, 'DI Series'),
('Mahindra', '265 DI', NULL, 'DI Series'),
('Mahindra', '275 DI', NULL, 'DI Series'),
('Mahindra', '275 DI TU', NULL, 'DI Series'),
('Mahindra', '275 DI XP Plus', NULL, 'DI Series'),
('Mahindra', '285 DI', NULL, 'DI Series'),
('Mahindra', '295 DI', NULL, 'DI Series'),
('Mahindra', '475 DI', NULL, 'DI Series'),
('Mahindra', '575 DI', NULL, 'DI Series'),
('Mahindra', '575 DI XP Plus', NULL, 'DI Series'),
('Mahindra', '585 DI', NULL, 'DI Series'),
('Mahindra', '585 DI Sarpanch', NULL, 'DI Series'),
('Mahindra', '595 DI', NULL, 'DI Series'),
('Mahindra', '595 DI Turbo', NULL, 'DI Series'),

-- Arjun Series
('Mahindra', 'Arjun 555 DI', NULL, 'Arjun Series'),
('Mahindra', 'Arjun 555 DI Ultra-1', NULL, 'Arjun Series'),
('Mahindra', 'Arjun 605 DI', NULL, 'Arjun Series'),
('Mahindra', 'Arjun 605 DI Ultra-1', NULL, 'Arjun Series'),
('Mahindra', 'Arjun 605 DI-i', NULL, 'Arjun Series'),
('Mahindra', 'Arjun 555 DI ULTRA-1 4WD', NULL, 'Arjun Series'),
('Mahindra', 'Arjun Novo 605 DI-i', NULL, 'Arjun Series'),
('Mahindra', 'Arjun Novo 605 DI-MS', NULL, 'Arjun Series'),
('Mahindra', 'Arjun Novo 605 DI-PS', NULL, 'Arjun Series'),

-- Sarpanch Series
('Mahindra', '265 DI Sarpanch', NULL, 'Sarpanch Series'),
('Mahindra', '275 DI Sarpanch', NULL, 'Sarpanch Series'),
('Mahindra', '575 DI Sarpanch', NULL, 'Sarpanch Series'),
('Mahindra', '585 DI Sarpanch', NULL, 'Sarpanch Series'),
('Mahindra', '595 DI Sarpanch', NULL, 'Sarpanch Series'),

-- Bhoomiputra Series
('Mahindra', 'Bhoomiputra 265', NULL, 'Bhoomiputra Series'),
('Mahindra', 'Bhoomiputra 275', NULL, 'Bhoomiputra Series'),
('Mahindra', 'Bhoomiputra 575', NULL, 'Bhoomiputra Series'),
('Mahindra', 'Bhoomiputra 585', NULL, 'Bhoomiputra Series'),

-- Other brands
('John Deere', '3028 EN', NULL, NULL),
('John Deere', '3036 EN', NULL, NULL),
('John Deere', '3036 E', NULL, NULL),
('John Deere', '5036 C', NULL, NULL),
('John Deere', '5036 D', NULL, NULL),
('John Deere', '5039 C', NULL, NULL),
('John Deere', '5039 D', NULL, NULL),
('John Deere', '5042 C', NULL, NULL),
('John Deere', '5042 D', NULL, NULL),
('John Deere', '5045 D', NULL, NULL),
('John Deere', '5050 D', NULL, NULL),
('John Deere', '5050 E', NULL, NULL),
('John Deere', '5055 E', NULL, NULL),
('John Deere', '5060 E', NULL, NULL),
('John Deere', '5065 E', NULL, NULL),
('John Deere', '5075 E', NULL, NULL),
('John Deere', '5105', NULL, NULL),
('John Deere', '5205', NULL, NULL),
('John Deere', '5310', NULL, NULL),
('John Deere', '5405', NULL, NULL),
('John Deere', '5405 GearPro', NULL, NULL),
('John Deere', '5503', NULL, NULL),
('John Deere', '5510', NULL, NULL),

('Sonalika', 'DI 26', NULL, NULL),
('Sonalika', 'DI 35', NULL, NULL),
('Sonalika', 'DI 42', NULL, NULL),
('Sonalika', 'DI 47', NULL, NULL),
('Sonalika', 'DI 50', NULL, NULL),
('Sonalika', 'DI 55', NULL, NULL),
('Sonalika', 'DI 60', NULL, NULL),
('Sonalika', 'DI 60 Sikander', NULL, NULL),
('Sonalika', 'DI 65', NULL, NULL),
('Sonalika', 'DI 75', NULL, NULL),
('Sonalika', 'DI 90', NULL, NULL),
('Sonalika', 'GT 20', NULL, NULL),
('Sonalika', 'GT 22', NULL, NULL),
('Sonalika', 'GT 26', NULL, NULL),
('Sonalika', 'RX 35', NULL, NULL),
('Sonalika', 'RX 42', NULL, NULL),
('Sonalika', 'RX 47', NULL, NULL),
('Sonalika', 'RX 50', NULL, NULL),
('Sonalika', 'RX 55', NULL, NULL),
('Sonalika', 'RX 60', NULL, NULL),
('Sonalika', 'Tiger', NULL, NULL),
('Sonalika', 'Worldtrac 60', NULL, NULL),
('Sonalika', 'Worldtrac 75', NULL, NULL),
('Sonalika', 'Worldtrac 90', NULL, NULL),

('New Holland', '3037 NX', NULL, NULL),
('New Holland', '3230 NX', NULL, NULL),
('New Holland', '3510', NULL, NULL),
('New Holland', '3600-2 TX', NULL, NULL),
('New Holland', '3630 TX Plus', NULL, NULL),
('New Holland', '3630 TX Super', NULL, NULL),
('New Holland', '4010', NULL, NULL),
('New Holland', '4510', NULL, NULL),
('New Holland', '4710', NULL, NULL),
('New Holland', '5500', NULL, NULL),
('New Holland', '5620', NULL, NULL),
('New Holland', '6010', NULL, NULL),
('New Holland', '6510', NULL, NULL),
('New Holland', '7500', NULL, NULL),
('New Holland', 'Excel 4710', NULL, NULL),
('New Holland', 'Excel 5510', NULL, NULL),
('New Holland', 'Simba', NULL, NULL),
('New Holland', 'T4', NULL, NULL),
('New Holland', 'T5', NULL, NULL),
('New Holland', 'T6', NULL, NULL),
('New Holland', 'TD5', NULL, NULL),
('New Holland', 'TT55', NULL, NULL),
('New Holland', 'TT75', NULL, NULL),

('Escorts', 'Farmtrac 26', NULL, NULL),
('Escorts', 'Farmtrac 35', NULL, NULL),
('Escorts', 'Farmtrac 45', NULL, NULL),
('Escorts', 'Farmtrac 50', NULL, NULL),
('Escorts', 'Farmtrac 60', NULL, NULL),
('Escorts', 'Farmtrac 6055', NULL, NULL),
('Escorts', 'Farmtrac 6060', NULL, NULL),
('Escorts', 'Farmtrac 6065', NULL, NULL),
('Escorts', 'Farmtrac 70', NULL, NULL),
('Escorts', 'Powertrac 425', NULL, NULL),
('Escorts', 'Powertrac 434', NULL, NULL),
('Escorts', 'Powertrac 439', NULL, NULL),
('Escorts', 'Powertrac 445', NULL, NULL),
('Escorts', 'Powertrac 455', NULL, NULL),
('Escorts', 'Powertrac Euro 45', NULL, NULL),
('Escorts', 'Powertrac Euro 50', NULL, NULL),
('Escorts', 'Powertrac Euro 55', NULL, NULL),
('Escorts', 'Powertrac Euro 60', NULL, NULL),
('Escorts', 'Steeltrac T430', NULL, NULL),
('Escorts', 'Steeltrac T445', NULL, NULL),
('Escorts', 'Steeltrac T455', NULL, NULL),

('Kubota', 'A211N', NULL, NULL),
('Kubota', 'A221N', NULL, NULL),
('Kubota', 'MU4501', NULL, NULL),
('Kubota', 'MU4501 4WD', NULL, NULL),
('Kubota', 'MU5501', NULL, NULL),
('Kubota', 'MU5501 4WD', NULL, NULL),
('Kubota', 'L3408', NULL, NULL),
('Kubota', 'L4508', NULL, NULL),
('Kubota', 'L4508 4WD', NULL, NULL),
('Kubota', 'L5018', NULL, NULL),
('Kubota', 'NeoStar A211N', NULL, NULL),
('Kubota', 'NeoStar B2420', NULL, NULL),
('Kubota', 'NeoStar B2441', NULL, NULL),

('TAFE', 'TAFE 30 DI', NULL, NULL),
('TAFE', 'TAFE 35 DI', NULL, NULL),
('TAFE', 'TAFE 42 DI', NULL, NULL),
('TAFE', 'TAFE 45 DI', NULL, NULL),
('TAFE', 'TAFE 5900', NULL, NULL),
('TAFE', 'TAFE 7502', NULL, NULL),
('TAFE', 'TAFE 8502', NULL, NULL),
('TAFE', '1002', NULL, NULL),
('TAFE', '7502 4WD', NULL, NULL),
('TAFE', 'Dynatrack 35', NULL, NULL),
('TAFE', 'Dynatrack 45', NULL, NULL),
('TAFE', 'Dynatrack 55', NULL, NULL),

('Swaraj', '717', NULL, NULL),
('Swaraj', '724 FE', NULL, NULL),
('Swaraj', '724 XM', NULL, NULL),
('Swaraj', '735 FE', NULL, NULL),
('Swaraj', '735 XT', NULL, NULL),
('Swaraj', '742 FE', NULL, NULL),
('Swaraj', '742 XT', NULL, NULL),
('Swaraj', '744 FE', NULL, NULL),
('Swaraj', '744 XT', NULL, NULL),
('Swaraj', '855 FE', NULL, NULL),
('Swaraj', '855 XM', NULL, NULL),
('Swaraj', '963 FE', NULL, NULL),
('Swaraj', '969 FE', NULL, NULL),
('Swaraj', 'Target 630', NULL, NULL),

('Other', 'Other', NULL, NULL)
ON DUPLICATE KEY UPDATE model_name=model_name;

-- ============================================
-- End of Tractor Models Data
-- ============================================

