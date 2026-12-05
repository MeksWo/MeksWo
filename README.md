<div align="center">
  <img src="assets/profile-banner.svg" alt="Apmaus Profile Banner" width="100%" />
  <br /><br />
  <p>
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000" alt="JavaScript"/>
    <img src="https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google Apps Script"/>
    <img src="https://img.shields.io/badge/Google%20Sheets-34A853?style=for-the-badge&logo=googlesheets&logoColor=white" alt="Google Sheets"/>
    <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
    <img src="https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white" alt="Chart.js"/>
    <img src="https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet"/>
    <img src="https://img.shields.io/badge/WhatsApp%20Automation-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Bot"/>
  </p>
</div>

## About Me

I engineer **serverless operational web tools, automated document workflows, and WhatsApp integration bots** designed to run cleanly on **Google Workspace** or **100% inside browser memory**—eliminating external server maintenance costs while preserving strict RBAC and data privacy.

---

## Featured Open-Source Portfolio

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/MeksWo/attendgeo">
        <img src="https://raw.githubusercontent.com/MeksWo/attendgeo/main/assets/preview.png" alt="AttendGeo Preview" width="100%" />
      </a>
      <h4><a href="https://github.com/MeksWo/attendgeo">📍 AttendGeo</a></h4>
      <p>GPS-geofenced workforce attendance portal (Haversine WFO/WFH classification), live canvas camera capture, overtime approvals, and fail-closed server RBAC.</p>
      <sub><code>Apps Script</code> · <code>Haversine GPS</code> · <code>Tailwind CSS</code> · <code>jsPDF</code></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/MeksWo/opsguard-monitor">
        <img src="https://raw.githubusercontent.com/MeksWo/opsguard-monitor/main/assets/preview.png" alt="OpsGuard Monitor Preview" width="100%" />
      </a>
      <h4><a href="https://github.com/MeksWo/opsguard-monitor">🛡️ OpsGuard Monitor</a></h4>
      <p>19-column operational incident &amp; downtime logbook with Chart.js visual breakdowns, Leaflet GIS map picker, and WA smart paste integration.</p>
      <sub><code>Apps Script</code> · <code>Chart.js</code> · <code>Leaflet GIS</code> · <code>LockService</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/MeksWo/inspectdoc-ba">
        <img src="https://raw.githubusercontent.com/MeksWo/inspectdoc-ba/main/assets/preview-form.png" alt="InspectDoc BA Preview" width="100%" />
      </a>
      <h4><a href="https://github.com/MeksWo/inspectdoc-ba">📄 InspectDoc BA</a></h4>
      <p>Digital facility inspection suite generating standardized 2-page A4 official PDF reports with 3 HTML5 signature canvases and a searchable photo archive.</p>
      <sub><code>Apps Script</code> · <code>A4 PDF Engine</code> · <code>Drive Archive</code> · <code>Lightbox</code></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/MeksWo/sheetpulse-analytics">
        <img src="https://raw.githubusercontent.com/MeksWo/sheetpulse-analytics/main/assets/preview.png" alt="SheetPulse Analytics Preview" width="100%" />
      </a>
      <h4><a href="https://github.com/MeksWo/sheetpulse-analytics">📊 SheetPulse Analytics</a></h4>
      <p>Zero-upload browser Excel/CSV classification &amp; BOM calculator powered by SheetJS + Chart.js with an instant built-in 24-row live demo dataset.</p>
      <sub><code>100% Client-Side</code> · <code>SheetJS XLSX</code> · <code>Chart.js</code></sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <a href="https://github.com/MeksWo/wa-ops-bot-suite">
        <img src="https://raw.githubusercontent.com/MeksWo/wa-ops-bot-suite/main/assets/preview.png" alt="WA Ops Bot Suite Preview" width="100%" />
      </a>
      <h4><a href="https://github.com/MeksWo/wa-ops-bot-suite">🤖 WA Ops Bot Suite (Unified 3-in-1 Router + 3 Standalone Bots)</a></h4>
      <p>Modular Fonnte WhatsApp automation suite featuring an all-in-one webhook router plus three differentially verified standalone services: fuzzy order lookup (<code>CacheService</code> + Levenshtein), private-chat incident logger synced to <strong>OpsGuard Monitor</strong>, and rotating shift/roster reader.</p>
      <sub><code>Google Apps Script</code> · <code>Fonnte Webhook</code> · <code>Levenshtein Fuzzy Search</code> · <code>Private-Only Security Gate</code></sub>
    </td>
  </tr>
</table>

---

## Connected Ecosystem Architecture

```mermaid
flowchart LR
    classDef bot fill:#022c22,stroke:#34d399,color:#ecfdf5,stroke-width:1.5px;
    classDef app fill:#1e1b4b,stroke:#818cf8,color:#e0e7ff,stroke-width:1.5px;
    classDef store fill:#0f172a,stroke:#38bdf8,color:#f8fafc,stroke-width:1.5px;

    WA["WA Ops Bot Suite"]:::bot -->|"Private Incident Reports"| SHEET["DATA_INSIDEN_YYYY (Google Sheets)"]:::store
    SHEET <-->|"19-Col Dashboard + GIS Map"| OPS["OpsGuard Monitor"]:::app
    ATT["AttendGeo (GPS + Camera)"]:::app -->|"Attendance & Overtime Logs"| DRV["Google Drive & Sheets"]:::store
    INS["InspectDoc BA (2-Page PDF)"]:::app -->|"PDF Reports + Photo JSON"| DRV
    XLS["Local .XLSX / .CSV"]:::store -->|"In-Browser RAM Only"| SHP["SheetPulse Analytics"]:::app
```

## Engineering Principles

| Principle | How It Is Applied Across This Portfolio |
| :--- | :--- |
| **Zero-Secret Repositories** | Spreadsheet IDs, webhook tokens, coordinates, and admin keys live exclusively inside `PropertiesService.getScriptProperties()`. |
| **Fail-Closed Access Control** | Admin tokens default to empty (`[]`) and every privileged mutation re-validates authorization server-side. |
| **Client-Side Data Privacy** | Sensitive Excel/CSV workbooks in `sheetpulse-analytics` never leave browser RAM; group chats in `wa-ops-bot-suite` drop private-only parsers. |
| **Parity & Reproducibility** | Every repository ships synthetic `sample-data/`, clear `README.md` guides, and automated Node VM + leak audits. |
