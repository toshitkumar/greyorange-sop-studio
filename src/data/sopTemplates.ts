import { PPEItemId, RobotCategory, SOPDocument } from '@/types/sop';

export const ROBOT_CATEGORIES: RobotCategory[] = [
  'AMR — Ranger GTP (Butler)',
  'AMR — Ranger MoveSmart',
  'AMR — Ranger Assist / Picking',
  'AMR — Forklift / Heavy Payload',
  'AS/RS & Shuttle Robot',
  'Robotic Arm / Cobot',
  'Automated Sorter / Conveyor',
  'Fleet Software (GreyMatter)',
  'Other Industrial Robot',
];

export const PPE_CATALOG: Record<
  PPEItemId,
  { label: string; shortLabel: string; code: string; description: string }
> = {
  'safety-shoes': {
    label: 'Steel-Toe Safety Shoes',
    shortLabel: 'Safety Shoes',
    code: 'ASTM F2413',
    description: 'Composite or steel-toe footwear rated for 200J impact & crush protection.',
  },
  'hi-vis': {
    label: 'Class 2 Hi-Vis Vest',
    shortLabel: 'Hi-Vis Vest',
    code: 'ANSI/ISEA 107',
    description: 'Mandatory reflective vest inside all active AMR & automated floor zones.',
  },
  'safety-glasses': {
    label: 'Impact Safety Glasses',
    shortLabel: 'Eye Protection',
    code: 'ANSI Z87.1',
    description: 'Side-shielded polycarbonate glasses during mechanical & battery work.',
  },
  'esd-strap': {
    label: 'ESD Wrist Strap & Mat',
    shortLabel: 'ESD Protection',
    code: 'ANSI/ESD S20.20',
    description: 'Required before touching controller PCBs, LiDAR optics, or BMS harnesses.',
  },
  'insulated-gloves': {
    label: 'Class 0 Insulated Gloves',
    shortLabel: 'HV Gloves',
    code: 'IEC 60903',
    description: 'Voltage-rated dielectric gloves for 48V–60V DC battery & charging busbar handling.',
  },
  'hard-hat': {
    label: 'Industrial Safety Helmet',
    shortLabel: 'Hard Hat',
    code: 'ANSI Z89.1',
    description: 'Required in high-bay rack zones, overhead crane bays, and AS/RS aisles.',
  },
  'loto-kit': {
    label: 'Personal LOTO Padlock & Tag',
    shortLabel: 'LOTO Kit',
    code: 'OSHA 1910.147',
    description: 'Individual keyed padlock and danger tag for Access Gate & Charger isolation.',
  },
  'ear-protection': {
    label: 'Acoustic Ear Protection',
    shortLabel: 'Ear Protection',
    code: 'NRR 25+ dB',
    description: 'Required near high-speed cross-belt sorters and pneumatic actuators.',
  },
};

export const SOP_TEMPLATES: SOPDocument[] = [
  {
    id: 'go-sop-amr-001',
    docNumber: 'GO-SOP-AMR-001',
    title: 'Ranger™ GTP (Butler) — Safe Auto-Zone Entry, Fault Recovery & Bot Re-Induction',
    subtitle: 'Controlled Field Procedure for GreyMatter™ Autonomous Fulfillment Floors',
    revision: 'Rev 3.2',
    status: 'Approved',
    classification: 'SAFETY CRITICAL',
    effectiveDate: '2026-11-15',
    nextReviewDate: '2027-05-15',
    robotCategory: 'AMR — Ranger GTP (Butler)',
    robotModel: 'GreyOrange Ranger™ GTP Gen-4 (M / XL Payload up to 1,600 kg)',
    department: 'Robotics Field Service & Warehouse Operations',
    siteLocation: 'All GreyMatter™ Automated Fulfillment Centers',
    estimatedDuration: '15 – 20 mins',
    applicableStandards: [
      'ISO 3691-4:2023 (Driverless Industrial Trucks)',
      'ANSI/RIA R15.08-1 (Industrial Mobile Robots)',
      'OSHA 1910.147 (Control of Hazardous Energy)',
    ],
    author: 'Senior Robotics Field Engineer',
    reviewer: 'Lead Site Automation Manager',
    approver: 'Director — Global EHS & Robotics Compliance',
    purpose:
      'Establish a standardized, zero-incident methodology for authorized personnel to safely enter an active Ranger™ GTP autonomous operating zone, diagnose and recover faulted Autonomous Mobile Robots (AMRs), clear obstructed fiducial/QR pathways, and safely re-induct the robot into GreyMatter™ fleet orchestration.',
    scope:
      'Applies to all GreyOrange Field Service Engineers (FSEs), certified site Robotics Technicians, and trained Floor Marshals operating Ranger™ GTP (Butler) fleets across single-level and mezzanine fulfillment grids.',
    targetRoles: [
      'Field Service Engineer (FSE)',
      'Site Robotics Technician',
      'Floor Safety Marshal',
      'GreyMatter™ Fleet Operator',
    ],
    requiredPPE: ['safety-shoes', 'hi-vis', 'safety-glasses', 'loto-kit'],
    hazards: [
      {
        id: 'h-1',
        level: 'DANGER',
        title: 'Autonomous Heavy-Payload Collision & Crush Risk',
        description:
          'Loaded Ranger™ GTP units carrying Mobile Storage Units (MSUs) can exceed 1,600 kg combined mass. NEVER enter the fenced auto-zone without activating the interlocked Safety Access Gate and wearing a verified Zone Safety Vest/Tag.',
      },
      {
        id: 'h-2',
        level: 'WARNING',
        title: 'Pinch & Shear Points Under Lifting Turntable',
        description:
          'Maintain hands, tools, and clothing clear of the central scissor/screw lifting deck and MSU base legs while the robot is energized.',
      },
      {
        id: 'h-3',
        level: 'CAUTION',
        title: 'Class 1 Safety Laser Scanner & Floor Fiducial Integrity',
        description:
          'Do not drag heavy carts or scrape debris over 2D QR navigation barcodes; damaged fiducials cause localization faults across the entire aisle.',
      },
    ],
    prerequisites: [
      {
        id: 'p-1',
        item: 'GreyMatter™ Fleet Console Access',
        spec: 'Role: Floor Technician / FSE with live Bot Telemetry & Zone Pause permissions',
      },
      {
        id: 'p-2',
        item: 'Safety Interlock Key & Personal LOTO Padlock',
        spec: 'Tagged with technician name & radio channel',
      },
      {
        id: 'p-3',
        item: 'Handheld Barcode Scanner / Rugged Tablet',
        spec: 'Connected to site robotics VLAN for QR verification & fault logs',
      },
      {
        id: 'p-4',
        item: 'Lint-Free Optical Microfiber Cloth & IPA (70%)',
        spec: 'For clearing dust/film from Safety LiDAR window & downward camera lens',
      },
    ],
    steps: [
      {
        id: 's-1',
        phase: 'Phase 1: Zone Isolation & Access Authorization',
        title: 'Identify Faulted AMR & Pause Target Aisle in GreyMatter™',
        instruction:
          'Open the GreyMatter™ Floor Monitor dashboard. Locate the faulted Ranger™ GTP ID, capture the active error code and coordinates (X, Y), and trigger a Soft Zone Pause / Maintenance Fence around the affected aisle plus a 2-tile safety buffer.',
        criticality: 'critical',
        expectedOutcome:
          'All neighboring AMRs reroute or come to a controlled standstill outside the paused boundary (status indicator turns Amber/Paused).',
        duration: '2 mins',
        verificationRequired: true,
      },
      {
        id: 's-2',
        phase: 'Phase 1: Zone Isolation & Access Authorization',
        title: 'Request Interlock Entry & Apply Personal LOTO',
        instruction:
          'Press the Access Request pushbutton at the nearest perimeter safety gate. Wait for the gate indicator lamp to turn solid GREEN confirming all zone robots have decelerated to 0.0 m/s. Open the gate, remove the trapped interlock key, and secure your personal LOTO padlock on the gate hasp.',
        criticality: 'critical',
        expectedOutcome:
          'Zone E-Stop / Safety PLC confirms Safe-Stop state; trapped key remains in technician pocket for entire floor entry duration.',
        duration: '2 mins',
        verificationRequired: true,
      },
      {
        id: 's-3',
        phase: 'Phase 2: Physical Inspection & Fault Clearance',
        title: 'Approach Bot & Engage Local Hardware E-Stop',
        instruction:
          'Walk along designated clear aisles while visually scanning overhead MSU stability. Approach the faulted Ranger™ GTP from the front-quarter angle and firmly depress the red mushroom E-Stop button on the chassis prior to physical contact.',
        criticality: 'caution',
        expectedOutcome:
          'Chassis LED ring illuminates solid RED; electromagnetic drive brakes audibly lock.',
        duration: '1 min',
        verificationRequired: true,
      },
      {
        id: 's-4',
        phase: 'Phase 2: Physical Inspection & Fault Clearance',
        title: 'Inspect Safety LiDAR Window, Bumpers & Floor QR Code',
        instruction:
          'Check for fallen SKU debris, shrink-wrap, or strapping caught around drive wheels or obstructing the 2D safety laser scanner. Gently wipe the LiDAR polycarbonate window with a lint-free microfiber cloth. Verify the floor QR fiducial beneath the robot is clean, flat, and unscratched.',
        criticality: 'standard',
        expectedOutcome:
          'Drive wheels spin freely upon inspection; LiDAR optic is streak-free; QR code scans cleanly via handheld diagnostic tool.',
        duration: '4 mins',
        verificationRequired: false,
      },
      {
        id: 's-5',
        phase: 'Phase 2: Physical Inspection & Fault Clearance',
        title: 'Verify MSU Alignment & Mechanical Clearances',
        instruction:
          'If the robot is carrying a Mobile Storage Unit (MSU), confirm all four MSU legs sit flush on the lifting saddle or cleanly on the floor tiles without tilt (> 2°). Never attempt to manually push a loaded MSU.',
        criticality: 'caution',
        expectedOutcome:
          'MSU is centered within ±10 mm of the lifting turntable axis with zero leaning cartons.',
        duration: '3 mins',
        verificationRequired: true,
      },
      {
        id: 's-6',
        phase: 'Phase 3: Recovery, Reset & Safe Re-Induction',
        title: 'Release Local E-Stop & Perform Blue Reset Confirmation',
        instruction:
          'Twist clockwise to release the chassis E-Stop button, then press and hold the illuminated BLUE Reset button for 2 seconds. Confirm the bot completes its self-test chime and LED transitions to pulsing GREEN/BLUE (Ready for Dispatch).',
        criticality: 'verification',
        expectedOutcome:
          'GreyMatter™ telemetry shows Bot State = IDLE / ONLINE, Battery SoC > 20%, and zero active safety faults.',
        duration: '2 mins',
        verificationRequired: true,
      },
      {
        id: 's-7',
        phase: 'Phase 3: Recovery, Reset & Safe Re-Induction',
        title: 'Exit Auto-Zone, Clear LOTO & Resume Fleet Operations',
        instruction:
          'Perform a visual 360° headcount to ensure zero personnel, tools, or packaging remain inside the grid. Exit the perimeter gate, close it firmly, remove your personal LOTO padlock, re-insert the trapped key, and press the Perimeter Safety Reset button. Clear the Maintenance Fence in GreyMatter™.',
        criticality: 'critical',
        expectedOutcome:
          'Safety PLC restores Auto-Run status; Ranger™ GTP resumes scheduled fulfillment mission smoothly.',
        duration: '3 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: 't-1',
        faultCode: 'ERR-LIDAR-402',
        symptom: 'Bot stops mid-aisle with flashing amber/red LED; protective field triggered.',
        rootCause: 'Dust buildup, shrink wrap film, or misaligned safety scanner housing.',
        correctiveAction: 'Clean polycarbonate lens with microfiber cloth; verify field contour in diagnostic tool.',
        escalation: 'L2 FSE if scanner fault persists after clean',
      },
      {
        id: 't-2',
        faultCode: 'ERR-NAV-118',
        symptom: 'Localization lost; bot cannot read consecutive floor QR codes.',
        rootCause: 'Torn/scuffed QR fiducial sticker or smeared downward camera lens.',
        correctiveAction: 'Clean downward camera lens; replace damaged QR tile and validate barcode ID in GreyMatter™.',
        escalation: 'Site Ops Lead for floor sticker batch replacement',
      },
      {
        id: 't-3',
        faultCode: 'ERR-LIFT-305',
        symptom: 'Lifting deck fails to reach upper limit switch under load.',
        rootCause: 'Overloaded MSU (> rated payload) or eccentric weight distribution.',
        correctiveAction: 'Lower deck safely, offload excess cartons manually at recovery bay, re-home lift encoder.',
        escalation: 'L2 Mechanical Engineer if motor current > 45A',
      },
      {
        id: 't-4',
        faultCode: 'ERR-BMS-509',
        symptom: 'Battery State-of-Charge drops abruptly or CAN-bus timeout.',
        rootCause: 'Loose Anderson/battery connector or cell imbalance alarm.',
        correctiveAction: 'Escort bot in manual jog mode to maintenance bay; follow GO-SOP-AMR-002 for battery swap.',
        escalation: 'Immediate L2/L3 Hardware Support',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 3.2',
        date: '2026-11-15',
        author: 'Senior Robotics Field Engineer',
        summary: 'Updated ISO 3691-4:2023 safety gate interlock verification and Maintenance Fence buffer to 2 tiles.',
      },
      {
        version: 'Rev 3.1',
        date: '2026-06-10',
        author: 'Lead Site Automation Manager',
        summary: 'Added QR fiducial inspection tolerances and ERR-LIFT-305 troubleshooting guidance.',
      },
      {
        version: 'Rev 3.0',
        date: '2026-01-20',
        author: 'Global EHS & Robotics Compliance',
        summary: 'Major overhaul aligned with Ranger™ GTP Gen-4 hardware and GreyMatter™ v6 fleet console.',
      },
    ],
    updatedAt: '2026-11-15T10:00:00.000Z',
  },
  {
    id: 'go-sop-amr-002',
    docNumber: 'GO-SOP-AMR-002',
    title: 'AMR Lithium-Ion (LiFePO4) Battery Module Swap & Charging Dock Inspection',
    subtitle: 'Safe High-Current DC Handling, Thermal Screening & Charger Busbar Maintenance',
    revision: 'Rev 2.1',
    status: 'Approved',
    classification: 'SAFETY CRITICAL',
    effectiveDate: '2026-11-10',
    nextReviewDate: '2027-05-10',
    robotCategory: 'AMR — Ranger MoveSmart',
    robotModel: 'GreyOrange Ranger™ Series (48V / 51.2V LiFePO4 Quick-Swap Packs)',
    department: 'Robotics Maintenance & Electrical Safety',
    siteLocation: 'Maintenance & Charging Bay — All Facilities',
    estimatedDuration: '20 mins',
    applicableStandards: [
      'NFPA 855 (Energy Storage Systems)',
      'UL 2580 / UN 38.3 (Lithium Battery Safety)',
      'OSHA 1910.333 (Electrical Safety Work Practices)',
    ],
    author: 'Electrical & Power Systems Lead',
    reviewer: 'Site Robotics Maintenance Manager',
    approver: 'Global EHS Director',
    purpose:
      'Define strict electrical, thermal, and mechanical procedures for safely disconnecting, removing, inspecting, and replacing 48V/51.2V LiFePO4 battery packs in AMRs and validating automated opportunity-charging docks.',
    scope:
      'Mandatory for all certified technicians performing scheduled battery swaps, BMS diagnostics, or charging contact cleaning on GreyOrange Ranger™ GTP, MoveSmart, and Assist AMRs.',
    targetRoles: ['Certified Robotics Technician', 'Field Service Engineer (FSE)', 'Facility Electrical Lead'],
    requiredPPE: ['safety-shoes', 'safety-glasses', 'insulated-gloves', 'esd-strap', 'loto-kit'],
    hazards: [
      {
        id: 'h-b1',
        level: 'DANGER',
        title: 'High Short-Circuit Current & Arc Flash Hazard (48V–60V DC)',
        description:
          'Remove all metallic jewelry, watches, and rings. Use ONLY insulated tools rated to 1,000V. Never bridge positive and negative battery terminals.',
      },
      {
        id: 'h-b2',
        level: 'WARNING',
        title: 'Thermal Runaway & Damaged Cell Containment',
        description:
          'If a battery pack exhibits swelling, hissing, sweet/acrid chemical odor, or surface temperature > 55°C, DO NOT handle. Evacuate bay, activate thermal containment protocol, and notify Site EHS immediately.',
      },
      {
        id: 'h-b3',
        level: 'CAUTION',
        title: 'Ergonomic Heavy Lift Hazard (18 – 28 kg)',
        description:
          'Use an approved hydraulic battery transfer cart when sliding packs out of chassis rails to prevent pinch or lumbar injuries.',
      },
    ],
    prerequisites: [
      { id: 'pb-1', item: 'Calibrated Digital Multimeter (CAT III)', spec: 'DC Voltage accuracy ±0.1V' },
      { id: 'pb-2', item: 'Infrared Thermal Camera / Pyrometer', spec: 'Range 0°C – 150°C' },
      { id: 'pb-3', item: 'Insulated 1000V Hex & Socket Set', spec: 'IEC 60900 certified' },
      { id: 'pb-4', item: 'Class D / Li-Ion Approved Fire Blanket & Extinguisher', spec: 'Staged within 5 m of maintenance bay' },
    ],
    steps: [
      {
        id: 'sb-1',
        phase: 'Phase 1: Electrical Isolation & Thermal Check',
        title: 'Power Down AMR & Confirm Zero Motion',
        instruction:
          'Dock the AMR inside the designated ESD-safe Maintenance Bay. Engage the chassis E-Stop, turn the main DC rotary disconnect switch to OFF, and wait 60 seconds for internal bus capacitors to bleed down.',
        criticality: 'critical',
        expectedOutcome: 'All chassis status LEDs extinguished; bus voltage reads < 1.0V DC at service test points.',
        duration: '3 mins',
        verificationRequired: true,
      },
      {
        id: 'sb-2',
        phase: 'Phase 1: Electrical Isolation & Thermal Check',
        title: 'Perform Pre-Touch IR Thermal & Visual Swell Inspection',
        instruction:
          'Scan the battery enclosure with the infrared pyrometer before opening the retention latches. Inspect casing seams for dents, electrolyte residue, or bulging.',
        criticality: 'critical',
        expectedOutcome: 'Pack surface temperature between 15°C and 42°C; enclosure structurally intact with zero odor.',
        duration: '2 mins',
        verificationRequired: true,
      },
      {
        id: 'sb-3',
        phase: 'Phase 2: Battery Extraction & Replacement',
        title: 'Disconnect CAN-Bus Telemetry & High-Current Power Harness',
        instruction:
          'Wearing Class 0 insulated gloves, first unplug the low-voltage BMS CAN-bus signal connector, then pull the quick-release high-current Anderson/power plug straight out without twisting.',
        criticality: 'caution',
        expectedOutcome: 'Connectors separate cleanly with zero arcing, melted plastic, or bent silver-plated pins.',
        duration: '3 mins',
        verificationRequired: false,
      },
      {
        id: 'sb-4',
        phase: 'Phase 2: Battery Extraction & Replacement',
        title: 'Slide Out Depleted Pack & Seat Verified Replacement Module',
        instruction:
          'Align the hydraulic battery transfer cart flush with the AMR chassis rails. Release the dual mechanical retaining pawls, slide out the pack smoothly, and slide in a fully charged replacement module (verified SoC ≥ 85%, matching firmware rev).',
        criticality: 'standard',
        expectedOutcome: 'Replacement pack locks into both mechanical latches with an audible click; zero lateral play.',
        duration: '5 mins',
        verificationRequired: true,
      },
      {
        id: 'sb-5',
        phase: 'Phase 3: Charging Dock Verification & Telemetry Check',
        title: 'Inspect Opportunity Charging Brushes & Contact Plates',
        instruction:
          'Lock out the floor Charging Station AC breaker before cleaning. Inspect spring-loaded copper-graphite charging pads on both the AMR and wall/floor dock for pitting or carbon buildup. Wipe lightly with approved contact cleaner.',
        criticality: 'caution',
        expectedOutcome: 'Contact pads depress smoothly with uniform spring tension; contact resistance < 15 mΩ.',
        duration: '4 mins',
        verificationRequired: false,
      },
      {
        id: 'sb-6',
        phase: 'Phase 3: Charging Dock Verification & Telemetry Check',
        title: 'Energize AMR & Validate BMS Handshake in GreyMatter™',
        instruction:
          'Reconnect high-current power plug followed by CAN-bus telemetry plug. Turn main DC switch ON, release E-Stop, and verify BMS health, individual cell voltage delta (< 30 mV), and serial number registration in GreyMatter™.',
        criticality: 'verification',
        expectedOutcome: 'BMS Status = HEALTHY, Pack Voltage 52.0–54.4V DC, Cell Delta < 30 mV, zero charger faults.',
        duration: '3 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: 'tb-1',
        faultCode: 'ERR-CHG-601',
        symptom: 'AMR docks at charging station but charging current stays at 0 A.',
        rootCause: 'Oxidized charging plates or dock alignment offset > 8 mm.',
        correctiveAction: 'Clean pads with electrical contact cleaner; recalibrate docking QR marker alignment.',
        escalation: 'Facility Electrician if dock AC supply tripped',
      },
      {
        id: 'tb-2',
        faultCode: 'ERR-BMS-514',
        symptom: 'Cell voltage imbalance warning (> 80 mV spread).',
        rootCause: 'Degraded cell group or incomplete balance charge cycle.',
        correctiveAction: 'Place pack on dedicated offline balancing charger for 4 hours; quarantine pack if delta remains > 50 mV.',
        escalation: 'RMA to GreyOrange Hardware Depot',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 2.1',
        date: '2026-11-10',
        author: 'Electrical & Power Systems Lead',
        summary: 'Added mandatory 60-second bus capacitor bleed check and IR thermal gate threshold (42°C).',
      },
    ],
    updatedAt: '2026-11-10T09:00:00.000Z',
  },
  {
    id: 'go-sop-pm-003',
    docNumber: 'GO-SOP-PM-003',
    title: 'Preventive Maintenance (PM): Safety LiDAR, Drive Wheels & Caster Calibration',
    subtitle: '90-Day Scheduled Mechanical & Sensor Precision Servicing for AMR Fleets',
    revision: 'Rev 1.8',
    status: 'Approved',
    classification: 'CONTROLLED COPY',
    effectiveDate: '2026-10-28',
    nextReviewDate: '2027-04-28',
    robotCategory: 'AMR — Ranger GTP (Butler)',
    robotModel: 'All Ranger™ GTP & MoveSmart Autonomous Mobile Robots',
    department: 'Fleet Reliability Engineering',
    siteLocation: 'All Automated Fulfillment Sites',
    estimatedDuration: '45 mins',
    applicableStandards: [
      'ISO 3691-4:2023 (Periodic Safety Verification)',
      'IEC 61496-3 (Active Opto-Electronic Protective Devices)',
    ],
    author: 'Reliability Engineering Lead',
    reviewer: 'Regional FSE Supervisor',
    approver: 'VP — Global Fleet Reliability',
    purpose:
      'Maintain peak odometry accuracy, stopping-distance compliance, and mechanical longevity across all active AMRs through a standardized 90-day preventive maintenance routine.',
    scope:
      'Scheduled every 90 operating days or 1,500 km odometer mileage (whichever occurs first) for every AMR registered in GreyMatter™ CMMS.',
    targetRoles: ['Robotics Maintenance Technician', 'Field Service Engineer (FSE)'],
    requiredPPE: ['safety-shoes', 'safety-glasses', 'esd-strap'],
    hazards: [
      {
        id: 'h-p1',
        level: 'WARNING',
        title: 'Elevated Chassis Instability on Service Jack',
        description:
          'Always use certified 4-point mechanical jack stands rated to 1,000 kg before removing drive wheels or working beneath the undercarriage.',
      },
      {
        id: 'h-p2',
        level: 'CAUTION',
        title: 'Compressed Air Eye & Optical Contamination Risk',
        description:
          'Never blow unfiltered shop air directly onto LiDAR lenses or downward optical cameras; use clean dry nitrogen or optical wipes only.',
      },
    ],
    prerequisites: [
      { id: 'pp-1', item: 'Calibrated Digital Vernier Caliper', spec: 'Resolution 0.01 mm for wheel tread wear' },
      { id: 'pp-2', item: 'Torque Wrench (5 – 60 Nm)', spec: 'Valid calibration sticker within 12 months' },
      { id: 'pp-3', item: 'Standard 70 mm Diameter Matte-Black Test Target', spec: 'For ISO 3691-4 LiDAR stopping verification' },
      { id: 'pp-4', item: 'Replacement Polyurethane Drive Tires & Fastener Kit', spec: 'OEM GreyOrange certified spares' },
    ],
    steps: [
      {
        id: 'sp-1',
        phase: 'Phase 1: Drivetrain & Wheel Inspection',
        title: 'Measure Drive Wheel Diameter & Tread Wear',
        instruction:
          'Elevate the AMR onto locked maintenance stands. Measure left and right polyurethane drive wheel diameters at 3 points around the circumference. Inspect for chunking, flat spots, or embedded metal staples.',
        criticality: 'verification',
        expectedOutcome:
          'Wheel outer diameter ≥ nominal minus 3.0 mm; left-to-right diameter variance ≤ 0.5 mm (replace both wheels as a matched pair if out of spec).',
        duration: '12 mins',
        verificationRequired: true,
      },
      {
        id: 'sp-2',
        phase: 'Phase 1: Drivetrain & Wheel Inspection',
        title: 'Clean Swivel Casters & Verify Axle Fastener Torque',
        instruction:
          'Clear all tangled shrink-wrap, fibers, and threads from caster wheel bearings. Verify smooth 360° swivel rotation and check drive hub mounting bolts using calibrated torque wrench to OEM specification (24 Nm with blue threadlocker).',
        criticality: 'standard',
        expectedOutcome: 'All four swivel casters spin silently without binding; torque paint witness marks applied.',
        duration: '10 mins',
        verificationRequired: false,
      },
      {
        id: 'sp-3',
        phase: 'Phase 2: Optical Sensors & Safety Scanner Calibration',
        title: 'Clean & Verify 2D Safety LiDAR & Downward Camera',
        instruction:
          'Clean both front and rear safety LiDAR screens and downward QR barcode camera optics using optical-grade IPA wipe. Inspect mounting brackets for impact deformation using diagnostic alignment utility.',
        criticality: 'caution',
        expectedOutcome: 'Scanner pitch/roll tilt within ±0.3°; optical signal intensity ≥ 92%.',
        duration: '10 mins',
        verificationRequired: true,
      },
      {
        id: 'sp-4',
        phase: 'Phase 3: ISO 3691-4 Functional Safety Test',
        title: 'Execute Dynamic Obstacle Stopping Test',
        instruction:
          'Place the standardized 70 mm matte-black cylindrical test piece on the test lane. Command the AMR to travel at maximum rated speed (2.0 m/s) directly toward the test piece and measure final stopping clearance.',
        criticality: 'critical',
        expectedOutcome:
          'AMR triggers protective stop cleanly with zero physical contact and ≥ 120 mm residual clearance before the test piece.',
        duration: '8 mins',
        verificationRequired: true,
      },
      {
        id: 'sp-5',
        phase: 'Phase 3: ISO 3691-4 Functional Safety Test',
        title: 'Update CMMS Log & Return Bot to Production Pool',
        instruction:
          'Upload wheel diameter calibration parameters to bot firmware, log torque & stopping-test values in CMMS, and transition bot state from MAINTENANCE to PRODUCTION in GreyMatter™.',
        criticality: 'verification',
        expectedOutcome: 'PM certificate logged against Bot Serial Number; next 90-day PM counter reset.',
        duration: '5 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: 'tp-1',
        faultCode: 'ERR-ODO-204',
        symptom: 'Bot drifts laterally (> 15 mm) between consecutive QR codes.',
        rootCause: 'Uneven wear between left/right drive wheels or loose encoder coupler.',
        correctiveAction: 'Replace drive wheels as a matched pair and run automated straight-line odometry calibration.',
        escalation: 'L2 Controls Engineer if drift persists',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 1.8',
        date: '2026-10-28',
        author: 'Reliability Engineering Lead',
        summary: 'Standardized 70 mm matte-black cylindrical test piece verification per ISO 3691-4.',
      },
    ],
    updatedAt: '2026-10-28T11:30:00.000Z',
  },
  {
    id: 'go-sop-ehs-004',
    docNumber: 'GO-SOP-EHS-004',
    title: 'Emergency Stop (E-Stop), Collision Response & Zone Re-Commissioning',
    subtitle: 'Incident Containment, Root-Cause Preservation & Safe Fleet Restart Protocol',
    revision: 'Rev 4.0',
    status: 'Approved',
    classification: 'SAFETY CRITICAL',
    effectiveDate: '2026-11-20',
    nextReviewDate: '2027-05-20',
    robotCategory: 'Fleet Software (GreyMatter)',
    robotModel: 'All Site AMRs, Safety PLC Interlocks & Perimeter E-Stop Loops',
    department: 'Environment, Health & Safety (EHS)',
    siteLocation: 'All Automated Warehouse Facilities',
    estimatedDuration: '30 mins',
    applicableStandards: [
      'ISO 13850 (Emergency Stop Function)',
      'ISO 3691-4:2023 (Incident Recovery)',
      'OSHA 1904 (Incident Reporting)',
    ],
    author: 'Regional EHS Manager',
    reviewer: 'Site General Manager',
    approver: 'Chief Safety Officer',
    purpose:
      'Ensure immediate, decisive, and compliant human-safety response following any Emergency Stop activation, AMR-to-rack impact, fallen load event, or unauthorized perimeter breach before restoring automated fleet operations.',
    scope:
      'Applies to ALL warehouse associates, supervisors, EHS marshals, and robotics engineers operating on or adjacent to automated robotic floors.',
    targetRoles: ['All Warehouse Personnel', 'Shift Supervisor', 'EHS Safety Marshal', 'Field Service Engineer'],
    requiredPPE: ['safety-shoes', 'hi-vis', 'hard-hat', 'loto-kit'],
    hazards: [
      {
        id: 'h-e1',
        level: 'DANGER',
        title: 'Premature Fleet Restart While Personnel Inside Zone',
        description:
          'Under NO circumstances shall any E-Stop button be reset until a physical 100% zone sweep confirms every employee is outside the fenced perimeter.',
      },
      {
        id: 'h-e2',
        level: 'WARNING',
        title: 'Unstable Overhead Loads After Impact',
        description:
          'Following any rack or MSU collision, treat elevated cartons as an active fall hazard. Establish a 3-meter exclusion perimeter.',
      },
    ],
    prerequisites: [
      { id: 'pe-1', item: 'Two-Way Emergency Radio (Channel 1 — Safety)', spec: 'Battery charged, verified signal' },
      { id: 'pe-2', item: 'Incident Evidence Camera / Tablet', spec: 'For time-stamped pre-recovery photos' },
    ],
    steps: [
      {
        id: 'se-1',
        phase: 'Phase 1: Immediate Emergency Containment',
        title: 'Activate Nearest Perimeter E-Stop & Verify Personnel Safety',
        instruction:
          'Strike the nearest red perimeter Emergency Stop pushbutton immediately upon witnessing an unsafe condition, collision, or unauthorized floor entry. Announce "E-STOP ZONE [X]" on Safety Radio Channel 1 and verify whether any person requires medical attention.',
        criticality: 'critical',
        expectedOutcome: 'All zone AMRs execute Category 0/1 stop; Safety PLC triggers audible/visual beacon.',
        duration: '1 min',
        verificationRequired: true,
      },
      {
        id: 'se-2',
        phase: 'Phase 2: Evidence Preservation & Telemetry Snapshot',
        title: 'Freeze GreyMatter™ Black-Box Logs & Photograph Scene',
        instruction:
          'Before moving any robot or fallen carton, instruct the Fleet Operator to export the 10-minute rolling telemetry & LiDAR point-cloud snapshot from GreyMatter™. Capture 4-angle photographs of robot wheel positions, floor QR tiles, and load state.',
        criticality: 'verification',
        expectedOutcome: 'Black-box log bundle archived with Incident Ticket ID; scene photos saved.',
        duration: '8 mins',
        verificationRequired: true,
      },
      {
        id: 'se-3',
        phase: 'Phase 3: Physical Sweep & Authorized Re-Commissioning',
        title: 'Quarantine Involved Robot & Perform 100% Zone Headcount',
        instruction:
          'Move involved robot to Quarantine Maintenance Bay (tag "DO NOT OPERATE — PENDING EHS CLEARANCE"). Shift Supervisor and EHS Marshal jointly walk the entire zone to confirm zero personnel, spills, or debris remain.',
        criticality: 'critical',
        expectedOutcome: 'Written EHS Sign-off obtained; perimeter gates closed and locked; E-Stop released and PLC reset.',
        duration: '15 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: 'te-1',
        faultCode: 'PLC-ESTOP-001',
        symptom: 'Safety PLC refuses to reset after perimeter E-Stop button released.',
        rootCause: 'Secondary E-Stop still latched on opposite gate or light-curtain beam misaligned.',
        correctiveAction: 'Check Safety HMI fault map to pinpoint exact latched channel; clear beam and cycle reset.',
        escalation: 'Controls Engineer immediately',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 4.0',
        date: '2026-11-20',
        author: 'Regional EHS Manager',
        summary: 'Added mandatory GreyMatter™ LiDAR point-cloud black-box snapshot prior to physical recovery.',
      },
    ],
    updatedAt: '2026-11-20T08:15:00.000Z',
  },
  {
    id: 'go-sop-arm-005',
    docNumber: 'GO-SOP-ARM-005',
    title: '6-Axis Robotic Piece-Picking Cell (Cobot + 3D Vision) — Startup & Jam Recovery',
    subtitle: 'Standard Operating Procedure for Articulated Robotic Picking & Vacuum End-Effector Cells',
    revision: 'Rev 1.4',
    status: 'Approved',
    classification: 'CONTROLLED COPY',
    effectiveDate: '2026-11-01',
    nextReviewDate: '2027-05-01',
    robotCategory: 'Robotic Arm / Cobot',
    robotModel: '6-Axis Industrial Pick Arm + 3D Structured-Light Vision + Vacuum EOAT',
    department: 'Automated Piece-Picking Operations',
    siteLocation: 'Pick-to-Tote Robotic Cells 01 – 12',
    estimatedDuration: '15 mins',
    applicableStandards: [
      'ISO 10218-1 / ISO 10218-2 (Industrial Robots)',
      'ISO/TS 15066 (Collaborative Robots)',
    ],
    author: 'Robotics Cell Integration Engineer',
    reviewer: 'Automation Operations Lead',
    approver: 'Head of Robotics Engineering',
    purpose:
      'Provide clear, repeatable steps for daily startup, 3D vision hand-eye calibration checks, vacuum suction-cup inspection, and safe tote-jam clearance inside automated robotic piece-picking cells.',
    scope:
      'Covers all operators and automation technicians managing 6-axis robotic arms integrated with Ranger™ GTP pick stations or conveyor tote feeds.',
    targetRoles: ['Robotic Cell Operator', 'Automation Technician', 'Vision Systems Engineer'],
    requiredPPE: ['safety-shoes', 'safety-glasses', 'ear-protection'],
    hazards: [
      {
        id: 'h-a1',
        level: 'DANGER',
        title: 'High-Speed Articulated Arm Sweep Envelope',
        description:
          'Never reach through safety light curtains or lean over tote chutes while the cell is in AUTO mode. Switch to T1 (Reduced Speed ≤ 250 mm/s) for any teach-pendant jog.',
      },
      {
        id: 'h-a2',
        level: 'CAUTION',
        title: 'Compressed Air & Vacuum Blow-Off Exhaust',
        description:
          'Wear ANSI Z87.1 eye protection when testing vacuum gripper blow-off jets (6 bar pneumatic supply).',
      },
    ],
    prerequisites: [
      { id: 'pa-1', item: 'Pneumatic Air Supply Verified', spec: '6.0 – 6.5 bar clean, dry, oil-free air' },
      { id: 'pa-2', item: '3D Vision Calibration Checkerboard Target', spec: 'Stored in cell maintenance drawer' },
    ],
    steps: [
      {
        id: 'sa-1',
        phase: 'Phase 1: Pre-Start Mechanical & Pneumatic Check',
        title: 'Inspect Vacuum Suction Cups & Pneumatic Pressure',
        instruction:
          'Visually inspect silicone vacuum bellows on the End-of-Arm Tooling (EOAT) for tears, deformation, or adhesive dust. Confirm main FRL pneumatic gauge reads 6.2 ± 0.3 bar with zero audible air leaks.',
        criticality: 'standard',
        expectedOutcome: 'Suction cups pliable and clean; vacuum test achieves ≤ -75 kPa within 180 ms.',
        duration: '4 mins',
        verificationRequired: true,
      },
      {
        id: 'sa-2',
        phase: 'Phase 1: Pre-Start Mechanical & Pneumatic Check',
        title: 'Verify 3D Vision Overhead Camera Clarity & Illumination',
        instruction:
          'Confirm overhead 3D RGB-D camera window is dust-free and structured-light projector runs cleanly in the Vision HMI live preview with zero stray glare on tote edges.',
        criticality: 'verification',
        expectedOutcome: 'Vision calibration residual error < 1.2 mm; point-cloud density ≥ 95% over pick tote.',
        duration: '3 mins',
        verificationRequired: true,
      },
      {
        id: 'sa-3',
        phase: 'Phase 2: Safe Tote-Jam Clearance & Auto Recovery',
        title: 'Pause Cell, Clear Skewed Tote & Home Robotic Arm',
        instruction:
          'Press Cycle Hold on Cell HMI and wait for the arm to park at Safe Home Position. Enter via interlocked safety door, straighten or remove damaged SKU/tote, close door, reset safety relay, and execute Auto-Resume.',
        criticality: 'critical',
        expectedOutcome: 'Arm resumes pick-and-place cycle cleanly; first 3 picks verified at target UPH rate.',
        duration: '5 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: 'ta-1',
        faultCode: 'ERR-EOAT-012',
        symptom: 'Repeated vacuum pick drops on polybag SKUs.',
        rootCause: 'Clogged inline vacuum filter or worn suction-cup lip.',
        correctiveAction: 'Replace 5-micron inline vacuum filter cartridge and swap silicone bellows.',
        escalation: 'Automation Tech if vacuum generator pressure drops below -60 kPa',
      },
      {
        id: 'ta-2',
        faultCode: 'ERR-VIS-088',
        symptom: 'Vision system reports "No Graspable Pose Found" on full tote.',
        rootCause: 'Reflective metallic packaging or shifted camera mount.',
        correctiveAction: 'Route tote to manual exception station; run 60-second checkerboard hand-eye check.',
        escalation: 'Vision Systems Engineer if mount shifted',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 1.4',
        date: '2026-11-01',
        author: 'Robotics Cell Integration Engineer',
        summary: 'Added 5-micron inline vacuum filter check and -75 kPa vacuum threshold.',
      },
    ],
    updatedAt: '2026-11-01T14:20:00.000Z',
  },
];

export function createBlankSOP(): SOPDocument {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const nextYear = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
    .toISOString()
    .split('T')[0];
  const randomNum = Math.floor(100 + Math.random() * 899);

  return {
    id: `sop-${Date.now()}`,
    docNumber: `GO-SOP-BOT-${randomNum}`,
    title: 'New Robotics Standard Operating Procedure',
    subtitle: 'Controlled Engineering & Field Operations Procedure',
    revision: 'Rev 1.0',
    status: 'Draft',
    classification: 'CONTROLLED COPY',
    effectiveDate: today,
    nextReviewDate: nextYear,
    robotCategory: 'AMR — Ranger GTP (Butler)',
    robotModel: 'GreyOrange Ranger™ GTP / Custom AMR',
    department: 'Robotics Engineering & Operations',
    siteLocation: 'All Fulfillment Centers',
    estimatedDuration: '20 mins',
    applicableStandards: ['ISO 3691-4:2023', 'ANSI/RIA R15.08-1'],
    author: 'Robotics Engineer',
    reviewer: 'Automation Lead',
    approver: 'EHS & Operations Director',
    purpose:
      'Define a safe, repeatable, and auditable standard operating procedure for commissioning, servicing, or recovering the specified robotic system.',
    scope:
      'Applies to all authorized Robotics Technicians, Field Service Engineers, and Operations personnel.',
    targetRoles: ['Field Service Engineer', 'Robotics Technician'],
    requiredPPE: ['safety-shoes', 'hi-vis', 'safety-glasses'],
    hazards: [
      {
        id: `haz-${Date.now()}`,
        level: 'WARNING',
        title: 'Autonomous Robot Motion Hazard',
        description:
          'Verify zone lockout and engage hardware E-Stop before approaching or servicing any robotic equipment.',
      },
    ],
    prerequisites: [
      {
        id: `pre-${Date.now()}`,
        item: 'GreyMatter™ / Fleet Console Credentials',
        spec: 'Active Maintenance / FSE Role',
      },
    ],
    steps: [
      {
        id: `step-${Date.now()}-1`,
        phase: 'Phase 1: Preparation & Safety Isolation',
        title: 'Verify Zone Isolation & Engage E-Stop',
        instruction:
          'Pause the active operating zone in fleet management software, lock out the perimeter gate, and depress the robot E-Stop button before beginning work.',
        criticality: 'critical',
        expectedOutcome: 'Zero motion confirmed; safety status LED solid RED.',
        duration: '3 mins',
        verificationRequired: true,
      },
      {
        id: `step-${Date.now()}-2`,
        phase: 'Phase 2: Execution & Verification',
        title: 'Perform Core Technical Task & Validate Telemetry',
        instruction:
          'Complete the required inspection, calibration, or recovery procedure, then verify nominal operating parameters.',
        criticality: 'verification',
        expectedOutcome: 'All diagnostic checks pass with zero active faults.',
        duration: '10 mins',
        verificationRequired: true,
      },
    ],
    troubleshooting: [
      {
        id: `tr-${Date.now()}`,
        faultCode: 'ERR-SYS-001',
        symptom: 'Robot fails to initialize after reset.',
        rootCause: 'Safety loop open or low battery state.',
        correctiveAction: 'Verify E-Stop release and confirm battery SoC > 20%.',
        escalation: 'L2 Field Service Engineer',
      },
    ],
    revisionHistory: [
      {
        version: 'Rev 1.0',
        date: today,
        author: 'Robotics Engineer',
        summary: 'Initial draft release.',
      },
    ],
    updatedAt: now.toISOString(),
  };
}
