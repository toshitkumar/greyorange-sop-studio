# GreyOrange SOP Studio — AMR & Industrial Robotics SOP Builder

An enterprise-grade **Standard Operating Procedure (SOP)** authoring, ISO A4 document generation, and live field checklist execution studio tailored for **Autonomous Mobile Robots (AMRs)** (Ranger™ GTP / Butler, MoveSmart, Assist, Forklift AMRs) and industrial robotics systems (6-axis Cobots, AS/RS shuttles, sorters).

🌐 **Live Demo:** [https://toshitkumar.github.io/greyorange-sop-studio/](https://toshitkumar.github.io/greyorange-sop-studio/)

---

## Key Features

- **5 Ready-to-Use Industrial Robotics SOP Templates:**
  - `GO-SOP-AMR-001` — Ranger™ GTP (Butler): Safe Auto-Zone Entry, Fault Recovery & Bot Re-Induction
  - `GO-SOP-AMR-002` — AMR Lithium-Ion (LiFePO4) Battery Module Swap & Charging Dock Inspection
  - `GO-SOP-PM-003` — Preventive Maintenance (PM): Safety LiDAR, Drive Wheels & Caster Calibration
  - `GO-SOP-EHS-004` — Emergency Stop (E-Stop), Collision Response & Zone Re-Commissioning
  - `GO-SOP-ARM-005` — 6-Axis Robotic Piece-Picking Cell (Cobot + 3D Vision): Startup & Jam Recovery
- **Split-Screen Studio & Live ISO A4 Document Preview:**
  - Controlled document header block with Document ID, Revision, Effective Date, Status & Classification
  - Compliance tags (`ISO 3691-4`, `ANSI/RIA R15.08`, `OSHA 1910.147`, `ISO 10218`)
  - Interactive Mandatory PPE Selector & ANSI Z535 Safety Hazard Callouts (`DANGER`, `WARNING`, `CAUTION`, `NOTICE`)
  - Phase-grouped Procedure Builder with step reordering, expected tolerances, sign-off gates, and photo/diagram attachments
  - Robot Fault Code & Troubleshooting Matrix + QMS Revision Control & Sign-Off Block
- **Live Field Execution Checklist Mode:**
  - Technicians log Robot Serial ID, Technician Name, Badge ID, check off PPE & steps with live timestamps & notes, and export a **Completed Execution Audit Report**.
- **One-Click Multi-Format Export:**
  - **Print / Save as PDF** (`@media print` A4 optimized)
  - **Microsoft Word (`.doc`)** with embedded logos & attached photos
  - **Standalone Offline HTML** & **JSON Backup / Import**

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000/greyorange-sop-studio` in your browser.
