-- Seed Master Data for South Tamil Nadu Prototype

INSERT INTO districts (name, code, active, created_at) VALUES
('Madurai', 'MDU', TRUE, NOW(6)),
('Tirunelveli', 'TNV', TRUE, NOW(6)),
('Thoothukudi', 'TUT', TRUE, NOW(6)),
('Kanyakumari', 'KKM', TRUE, NOW(6)),
('Virudhunagar', 'VNR', TRUE, NOW(6)),
('Tenkasi', 'TEN', TRUE, NOW(6)),
('Dindigul', 'DGL', TRUE, NOW(6)),
('Theni', 'THN', TRUE, NOW(6)),
('Ramanathapuram', 'RMD', TRUE, NOW(6)),
('Sivaganga', 'SVG', TRUE, NOW(6));

INSERT INTO towns (district_id, name, town_type, active, created_at) VALUES
(1, 'Madurai Corporation', 'CORPORATION', TRUE, NOW(6)),
(1, 'Melur', 'MUNICIPALITY', TRUE, NOW(6)),
(2, 'Tirunelveli Corporation', 'CORPORATION', TRUE, NOW(6)),
(2, 'Ambasamudram', 'MUNICIPALITY', TRUE, NOW(6)),
(3, 'Thoothukudi Corporation', 'CORPORATION', TRUE, NOW(6)),
(3, 'Kovilpatti', 'MUNICIPALITY', TRUE, NOW(6)),
(4, 'Nagercoil Corporation', 'CORPORATION', TRUE, NOW(6)),
(5, 'Sivakasi', 'CORPORATION', TRUE, NOW(6)),
(6, 'Tenkasi', 'MUNICIPALITY', TRUE, NOW(6)),
(7, 'Dindigul Corporation', 'CORPORATION', TRUE, NOW(6)),
(8, 'Theni-Allinagaram', 'MUNICIPALITY', TRUE, NOW(6)),
(9, 'Ramanathapuram', 'MUNICIPALITY', TRUE, NOW(6)),
(10, 'Karaikudi', 'MUNICIPALITY', TRUE, NOW(6));

INSERT INTO wards (town_id, ward_number, ward_name, active, created_at) VALUES
(1, 1, 'Anna Nagar', TRUE, NOW(6)),
(1, 2, 'KK Nagar', TRUE, NOW(6)),
(1, 3, 'Tallakulam', TRUE, NOW(6)),
(3, 1, 'Palayamkottai', TRUE, NOW(6)),
(3, 2, 'Melapalayam', TRUE, NOW(6)),
(5, 1, 'Millerpuram', TRUE, NOW(6)),
(5, 2, 'Bryant Nagar', TRUE, NOW(6)),
(7, 1, 'Vadasery', TRUE, NOW(6)),
(8, 1, 'Sivakasi East', TRUE, NOW(6)),
(9, 1, 'Tenkasi Central', TRUE, NOW(6)),
(10, 1, 'Dindigul Fort', TRUE, NOW(6)),
(11, 1, 'Theni Bazaar', TRUE, NOW(6)),
(12, 1, 'Ramanathapuram Town', TRUE, NOW(6)),
(13, 1, 'Karaikudi Sekkalai', TRUE, NOW(6));

INSERT INTO departments (name, code, description, active, created_at) VALUES
('Roads & Highways', 'ROADS', 'Road surface, potholes, footpaths and speed-breaker maintenance', TRUE, NOW(6)),
('Electrical & Streetlights', 'ELEC', 'Streetlight outages, damaged poles and junction lighting', TRUE, NOW(6)),
('Drainage & Sewerage', 'DRAIN', 'Stormwater drains, blocked culverts and sewage overflow', TRUE, NOW(6)),
('Water Supply', 'WATER', 'Drinking water pipelines, leakages and low-pressure zones', TRUE, NOW(6)),
('Solid Waste Management', 'WASTE', 'Garbage collection, overflowing bins and street sweeping', TRUE, NOW(6)),
('Public Facilities', 'FACIL', 'Parks, bus shelters, public toilets and community halls', TRUE, NOW(6));

INSERT INTO categories (department_id, name, code, default_sla_hours, description, active, created_at) VALUES
(1, 'Potholes & Damaged Road', 'POTHOLE', 48, 'Potholes, sunken stretches or eroded asphalt', TRUE, NOW(6)),
(2, 'Streetlight Outage', 'STREETLIGHT', 24, 'Non-functioning or flickering street lamps', TRUE, NOW(6)),
(3, 'Blocked Drainage / Overflow', 'DRAINAGE', 24, 'Clogged stormwater drain or sewage overflow', TRUE, NOW(6)),
(4, 'Water Pipeline Leak / Shortage', 'WATER_SUPPLY', 24, 'Burst pipe, contaminated water or supply disruption', TRUE, NOW(6)),
(5, 'Garbage Collection Issue', 'GARBAGE', 24, 'Uncollected waste or overflowing community bins', TRUE, NOW(6)),
(6, 'Public Facility Maintenance', 'PUBLIC_FACILITY', 72, 'Damaged bus shelter, park bench or public restroom', TRUE, NOW(6));
