<div align="center">

  <img src="./public/brand/greyorange-logo.png" alt="GreyOrange SOP Studio" height="54" />

  <h1>GreyOrange SOP Studio — Enterprise AMR &amp; Robotics Documentation Platform</h1>

  <p>
    An enterprise-grade <strong>Standard Operating Procedure (SOP)</strong> authoring studio, <strong>Editorial Operator User Guide Builder</strong>, ISO-compliant PDF/Word publisher, and live <strong>Field Execution Checklist</strong> built for Autonomous Mobile Robots (AMRs) &amp; industrial automation workflows.
  </p>

  <p>
    <a href="https://toshitkumar.github.io/greyorange-sop-studio/" target="_blank">
      <img src="https://img.shields.io/badge/LIVE_DEMO-Open_SOP_Studio-FF8400?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/toshitkumar/greyorange-sop-studio" target="_blank">
      <img src="https://img.shields.io/badge/Next.js_16-TypeScript-16263E?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    </a>
    <img src="https://img.shields.io/badge/ISO_3691--4_%7C_ANSI_R15.08-Safety_Critical-059669?style=for-the-badge" alt="ISO 3691-4 & ANSI R15.08" />
    <img src="https://img.shields.io/badge/Designed_by-Toshit_Kumar-475569?style=for-the-badge" alt="Designed by Toshit Kumar" />
  </p>

</div>

---

## ✨ Visual Tour

<div align="center">
  <img src="./docs/user-guide-frames-text.png" alt="User Guide Direct Canvas Text Formatting & HUD Frame Studio" width="100%" />
  <p><em>Editorial Operator User Guide Studio featuring Direct Click Text Resizing &amp; Alignment, HUD Corner Frames, Page-by-Page Editing, and Real-Time A4 Preview</em></p>
</div>

<details>
<summary><strong>📸 More Screenshots — Split SOP Studio, Custom User Guide Pages &amp; 4K/TV Display Mode</strong></summary>
<br/>
<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/sop-split-studio.png" alt="Split SOP Studio & ISO A4 Preview" width="100%" />
      <br/><sub><b>Split-Screen SOP Editor &amp; Controlled ISO A4 Preview</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/user-guide-custom-pages.png" alt="Custom User Guide Page Builder" width="100%" />
      <br/><sub><b>+ Add Page &amp; Manual Content Blocks (Text, Checklists, Callouts, Images)</b></sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="./docs/responsive-4k-tv.png" alt="Responsive 4K / TV Layout" width="90%" />
      <br/><sub><b>Adaptive Layout across Mobile, Tablet, Laptop &amp; 4K/TV Screens + Collapsible Sliding Side Panels</b></sub>
    </td>
  </tr>
</table>
</details>

---

## 🚀 Core Modules & Capabilities

### 1. Controlled SOP Studio (`Split Studio` / `Editor` / `A4 Preview`)
- **5 Built-in Industrial Robotics SOP Templates**:
  - `GO-SOP-AMR-001` — Ranger™ GTP (Butler): Safe Auto-Zone Entry, Fault Recovery & Bot Re-Induction
  - `GO-SOP-AMR-002` — AMR Lithium-Ion (LiFePO4) Battery Module Swap & Charging Dock Inspection
  - `GO-SOP-PM-003` — Preventive Maintenance (PM): Safety LiDAR, Drive Wheels & Caster Calibration
  - `GO-SOP-EHS-004` — Emergency Stop (E-Stop), Collision Response & Zone Re-Commissioning
  - `GO-SOP-ARM-005` — 6-Axis Robotic Piece-Picking Cell (Cobot + 3D Vision): Startup & Jam Recovery
- **Compliance & Risk Engineering**: Compliance standards (`ISO 3691-4`, `ANSI/RIA R15.08`, `OSHA 1910.147`, `ISO 10218`), Interactive PPE Catalog selector, ANSI Z535 safety hazard callouts (`DANGER`, `WARNING`, `CAUTION`, `NOTICE`), phase-grouped procedure steps with photo attachments, fault code diagnostics matrix, and revision history sign-off table.

### 2. Editorial Per-SOP Operator User Guide Studio (`User Guide`)
- **Brand Booklet Layout**: Structured multi-chapter editorial handbook in GreyOrange Orange (`#FF8400`), Deep Blue (`#16263E`), and Steel Grey (`#475569`) with **strict 1-section-per-page pagination** across Screen, PDF, and Word/HTML exports.
- **Simple Page-by-Page Editor & Unlimited `+ Add Page`**: Select `P1 Cover` through `P5 FAQs` (or click directly on any preview page), plus add unlimited custom handbook pages with manual **Paragraph Text**, **Bullet Checklists**, **Colored Note/Warning Callouts**, and **Per-Page Aligned Images**.
- **Direct Text Selection & Per-Element Styling**: Drag-select text naturally or **click any individual heading/paragraph on the canvas** to customize its exact **Font Size (`60%–220%`)**, **Alignment (`Left / Center / Right / Justify`)**, **Weight**, and **Color** in real time.
- **Page Frame Presets & Multi-Size Responsive Layouts**: Choose **5 Page Frames** (`None`, `Editorial`, `Double ISO`, `Bold`, `Corners` HUD brackets) with adjustable color, stroke width, and inset margin — paired with real-time layout adaptation for **A4, A3, A5, US Letter, Legal, Tabloid, 16:9 Widescreen, and Custom Dimensions (mm)**.

### 3. Field Execution Checklist (`Field Checklist`)
- Operators log Robot Serial ID, Technician Name, Badge ID, and site location, verify PPE and procedure gates with live completion timestamps & field notes, and download an **Execution Audit Report**.

### 4. Multi-Format Export, Access Gate & Tamper-Resistant Attribution
- **Print / Save as PDF** (`@page` CSS dynamic paper sizing + `@media print`), **Microsoft Word (`.doc`)**, **Standalone Offline HTML**, and **JSON Import/Export Backup**.
- **SHA-256 Vault Authentication**: Zero-plaintext credential verification (1,000-round salted SHA-256 hashing via Web Crypto API) with brute-force lockout protection and instant workspace locking.
- **Self-Healing Attribution Guard**: Closed Shadow DOM + FNV-1a checksum & `MutationObserver` integrity protection.

### 5. Responsive Across Mobile, Tablet, Computer & TV
- Adaptive `ResizeObserver` viewport auto-fit zoom across phones (`390px`), tablets (`768px`), desktops (`1440px`), and **TV / 4K Wall Displays (`1920px–3840px`)** with smooth cubic-bezier **sliding SOP Library drawer** and collapsible Editor side panel (`Hide SOPs` / `Hide Editor`).

---

## 🛠️ Tech Stack & Project Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack Static Export) |
| **Language & UI** | React 19, TypeScript, Tailwind CSS v4 |
| **Icons & Assets** | `lucide-react`, Official GreyOrange Brand Vectors |
| **Security & Integrity** | Web Crypto API (SHA-256 Auth Vault), Closed Shadow DOM + MutationObserver |
| **Deployment** | Static Build (`gh-pages`) on GitHub Pages |

```text
src/
├── app/
│   ├── globals.css                 # @media print pagination, TV scaling & smooth sidebar transitions
│   ├── layout.tsx                  # Root metadata & layout shell
│   └── page.tsx                    # Main Studio shell, sliding SOP Library, AuthGate & exports
├── components/
│   ├── AuthGate.tsx                # Protected workspace login gate & Lock screen
│   ├── FieldRunnerView.tsx         # Technician live execution & audit checklist mode
│   ├── ProtectedAttribution.tsx    # Closed Shadow DOM attribution guard
│   ├── SOPDocumentPreview.tsx      # Controlled ISO A4 SOP document renderer
│   ├── SOPEditor.tsx               # Split-screen SOP authoring controls
│   ├── UserGuidePreview.tsx        # Editorial User Guide canvas, frames & direct text slots
│   └── UserGuideStudio.tsx         # Page-by-page builder, + Add Page & direct formatter bar
├── data/sopTemplates.ts            # 5 GreyOrange AMR / Cobot templates & PPE catalog
├── types/sop.ts                    # Complete TypeScript models (SOP, User Guide, Frames, Styles)
└── utils/
    ├── attributionGuard.ts         # Obfuscated attribution & FNV-1a integrity verification
    ├── authVault.ts                # Salted multi-round SHA-256 verification engine
    ├── exportSop.ts                # Word (.doc), standalone HTML & JSON exporters
    └── userGuideGenerator.ts       # SOP-to-User-Guide auto-sync & paper size resolvers
```

---

## 💻 Local Development

```bash
# Install dependencies
npm install

# Run local development server
npm run dev
```

Open `http://localhost:3000/greyorange-sop-studio` in your browser.

---

<div align="center">
  <strong>Designed &amp; Engineered by Toshit Kumar Chauhan</strong><br/>
  <sub>Enterprise Technical Documentation • Robotics SOP Authoring • Frontend Architecture</sub>
</div>
