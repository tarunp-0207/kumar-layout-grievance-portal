-- =============================================================================
-- Kumar Layout (Thalaghattapura) Association - Seed Data
-- Safe, non-personal civic reference data only (no real resident PII).
-- Run AFTER migrations 001, 002, and 003.
-- =============================================================================

-- 1. Complaint Categories (9 official categories)
INSERT INTO public.grievance_categories (name, slug, description, subcategories, sort_order)
VALUES
  (
    'Roads and Infrastructure',
    'roads-infrastructure',
    'Potholes, broken footpaths, road resurfacing, speed breakers, and signage.',
    ARRAY['Pothole Repair', 'Footpath Damage', 'Speed Breaker', 'Road Resurfacing', 'Signage'],
    1
  ),
  (
    'Water Supply',
    'water-supply',
    'Irregular supply, low pressure, pipeline leakage, and water quality concerns.',
    ARRAY['Low Pressure', 'Pipeline Leakage', 'No Water Supply', 'Water Quality', 'Valve Issue'],
    2
  ),
  (
    'Drainage and Sewage',
    'drainage-sewage',
    'Blocked stormwater drains, sewage overflow, manhole covers, and waterlogging.',
    ARRAY['Blocked Drain', 'Sewage Overflow', 'Missing Manhole Cover', 'Waterlogging', 'Foul Odour'],
    3
  ),
  (
    'Garbage Collection',
    'garbage-collection',
    'Missed door-to-door pickup, illegal dumping, waste segregation, and bin requests.',
    ARRAY['Missed Pickup', 'Illegal Dumping', 'Unsegregated Waste', 'Overflowing Bin', 'Dead Animal Removal'],
    4
  ),
  (
    'Streetlight and Electricity',
    'streetlight-electricity',
    'Non-functional streetlights, flickering bulbs, exposed wiring, and leaning poles.',
    ARRAY['Streetlight Outage', 'Flickering Light', 'Exposed Wiring', 'Leaning Pole', 'Transformer Concern'],
    5
  ),
  (
    'Public Park Maintenance',
    'public-park-maintenance',
    'Park cleanliness, overgrown grass, broken benches, and playground equipment.',
    ARRAY['Broken Bench', 'Overgrown Vegetation', 'Play Equipment', 'Park Lighting', 'Walking Track'],
    6
  ),
  (
    'Stray Animal Concerns',
    'stray-animal-concerns',
    'Injured strays, vaccination coordination, and civic safety concerns.',
    ARRAY['Aggressive Stray', 'Injured Animal', 'Vaccination Drive Request', 'Cattle Nuisance'],
    7
  ),
  (
    'Community Facilities',
    'community-facilities',
    'Community hall bookings, gate security, CCTV, and shared layout amenities.',
    ARRAY['Community Hall', 'Gate & Security', 'Notice Board', 'Common Area Cleaning', 'Parking'],
    8
  ),
  (
    'General Issues',
    'general-issues',
    'Noise complaints, layout rules, construction debris, and miscellaneous requests.',
    ARRAY['Construction Debris', 'Noise Concern', 'Encroachment', 'Other'],
    9
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  subcategories = EXCLUDED.subcategories,
  sort_order = EXCLUDED.sort_order;

-- 2. System Settings (SLA targets are internal targets, not guarantees)
INSERT INTO public.system_settings (key, value, description)
VALUES
  (
    'sla_targets',
    '{"Urgent": 24, "High": 48, "Medium": 120, "Low": 168}'::jsonb,
    'Internal target resolution time in hours by priority level.'
  ),
  (
    'association_info',
    '{
      "name": "Kumar Layout (Thalaghattapura) Residents Welfare Association",
      "short_name": "Kumar Layout Association",
      "area": "Thalaghattapura, Kanakapura Road, Bengaluru – 560062",
      "tagline": "Transparent, accountable grievance resolution for every household in Kumar Layout."
    }'::jsonb,
    'General association details displayed across the portal.'
  ),
  (
    'contact_info',
    '{
      "email": "association@kumarlayout-sample.org",
      "phone": "+91 80 0000 0000",
      "office_hours": "Monday – Saturday, 9:30 AM – 6:00 PM IST",
      "address": "Association Office, Kumar Layout, Thalaghattapura, Bengaluru 560062",
      "emergency_note": "For urgent civic emergencies (live wires, major pipe bursts), please mark priority as Urgent and contact the office directly."
    }'::jsonb,
    'Public contact details shown on the Home page and Footer.'
  ),
  (
    'guidelines',
    '{
      "items": [
        "Provide accurate street/block details and clear photographs to speed up verification.",
        "Use the Urgent priority strictly for immediate safety hazards or complete utility outages.",
        "Response and resolution timelines are internal targets, not guaranteed deadlines.",
        "Reopen a resolved complaint only if the original issue remains unresolved, with a brief explanation.",
        "Personal information is kept private and never exposed through public grievance tracking."
      ]
    }'::jsonb,
    'Complaint handling guidelines displayed to residents and staff.'
  )
ON CONFLICT (key) DO NOTHING;

-- 3. Sample Public Community Notices (no PII)
INSERT INTO public.community_notices (title, description, notice_type, is_important, is_published, publish_date)
VALUES
  (
    'Scheduled Water Tank Cleaning – Main Overhead Reservoir',
    'Routine maintenance and chlorination of the community overhead water tank is scheduled for Sunday between 8:00 AM and 1:00 PM. Residents are requested to store adequate water in advance. Normal supply will resume by 2:00 PM.',
    'Water Supply',
    TRUE,
    TRUE,
    CURRENT_DATE
  ),
  (
    'Monthly Stormwater Drain Inspection Ahead of Rainy Season',
    'Association maintenance staff will inspect primary and secondary stormwater drains across Blocks A to D this week. Residents who notice blocked gratings or silt accumulation are encouraged to submit a grievance under Drainage and Sewage.',
    'Maintenance',
    FALSE,
    TRUE,
    CURRENT_DATE - 2
  ),
  (
    'Welcome to the Kumar Layout Digital Grievance Portal',
    'Our new online portal lets residents report civic issues, attach photographs, and track resolution progress with unique KLG complaint IDs. Register using your house number and street/block to get started.',
    'Announcement',
    TRUE,
    TRUE,
    CURRENT_DATE - 5
  )
ON CONFLICT DO NOTHING;
