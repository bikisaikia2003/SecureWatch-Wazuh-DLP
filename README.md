# SecureWatch – Wazuh-Based Endpoint DLP Monitoring

**SecureWatch** is a lightweight endpoint monitoring and Data Loss Prevention (DLP) prototype built using Wazuh, Sysmon, PowerShell, Node.js, Express.js, and React.

The project demonstrates how endpoint activities and security events can be centrally collected, monitored, and visualized through a web-based dashboard.

> **Project Purpose:** SecureWatch is developed as a demonstration and technical evaluation prototype. It is not a production-ready DLP enforcement solution.

## Features

### 1. Endpoint Monitoring
- Monitor connected Windows endpoints through Wazuh agents.
- Display endpoint name, agent ID, and connection information.
- Retrieve agent information from the Wazuh Manager API.

### 2. Security Alerts
- Retrieve monitoring events from the Wazuh Indexer.
- Display security findings and endpoint activity.
- Search findings by event, endpoint, or file path.
- Filter findings by severity and activity.
- Automatically refresh monitoring data.

### 3. File Integrity Monitoring (FIM)
- Monitor file creation, modification, and deletion.
- Display affected file paths and endpoint information.
- View event timestamps and severity.
- Use Wazuh File Integrity Monitoring to detect changes in monitored directories.

### 4. USB Monitoring
- Monitor USB-related activity on Windows endpoints.
- Generate custom Windows events for USB monitoring.
- Forward events through the Wazuh Agent.
- Display USB monitoring events through the dashboard.

### 5. Clipboard Monitoring
- Monitor Ctrl+C (Copy) and Ctrl+V (Paste) keyboard shortcuts.
- Generate custom Windows Event Log records.
- Forward clipboard activity events to Wazuh.
- Identify Copy and Paste activity by event ID:
  - `2001` – Copy shortcut.
  - `2002` – Paste shortcut.
- Display clipboard activity, endpoint information, and timestamps.

**Privacy consideration:** Clipboard monitoring records shortcut activity only. It does not read, store, or transmit clipboard contents or capture general keyboard input. Right-click copy/paste and programmatic clipboard changes are not covered by this prototype.

### 6. Process and Suspicious Activity Monitoring
- Collect Windows endpoint telemetry through Sysmon.
- Define rules for file creation, network connections, and PowerShell execution.
- Include a suspicious keylogger-related process indicator rule.
- Use Wazuh rules to identify selected security-relevant activities.

The keylogger-related rule detects selected process-name indicators; it does not capture keystrokes.

### 7. Reports
- View retrieved monitoring records.
- Search available report data.
- Export retrieved monitoring data as CSV.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Node.js |
| API Framework | Express.js |
| Endpoint Monitoring | Wazuh Agent |
| Endpoint Telemetry | Sysmon |
| Custom Event Generation | PowerShell |
| Security Management | Wazuh Manager |
| Data Storage and Search | Wazuh Indexer (OpenSearch) |

## Architecture

```text
                 Windows Endpoint
                        |
           +------------+-------------+
           |            |             |
         Sysmon    PowerShell     Wazuh FIM
           |       USB/Clipboard      |
           |       Monitoring        |
           +------------+-------------+
                        |
                   Wazuh Agent
                        |
                        v
                  Wazuh Manager
                        |
                        v
                  Wazuh Indexer
                        |
                        v
                Node.js / Express API
                        |
                        v
                  React Dashboard
                        |
       +----------------+----------------+
       |                |                |
   Dashboard        Monitoring        Reports
                        |
          +-------------+-------------+
          |             |             |
         FIM           USB        Clipboard
```

## Project Structure

```text
wazuh-dlp-dashboard/
│
├── backend/
│   ├── routes/
│   │   ├── fimRoutes.js
│   │   ├── usbRoutes.js
│   │   ├── clipboardRoutes.js
│   │   └── keyloggerRoutes.js
│   │
│   ├── services/
│   │   └── indexerService.js
│   │
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SecurityAlerts.jsx
│   │   │   ├── FileIntegrity.jsx
│   │   │   ├── USBMonitoring.jsx
│   │   │   ├── ClipboardMonitoring.jsx
│   │   │   └── Reports.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── fimService.js
│   │   │   ├── usbService.js
│   │   │   └── clipboardService.js
│   │   │
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── File_Intgrity.png
│   ├── security-alerts.png
│   ├── usb-monitoring.png
│   ├── clipboard-monitoring.png
│   └── reports.png
│
├── .gitignore
└── README.md
```

## Prerequisites

- Windows 10/11 or a compatible development environment.
- Node.js and npm.
- Wazuh Manager and Wazuh Indexer.
- A registered and active Wazuh endpoint agent.
- Sysmon configured on Windows for additional endpoint telemetry.
- PowerShell for custom USB and clipboard monitoring scripts.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/bikisaikia2003/SecureWatch-Wazuh-DLP.git

cd SecureWatch-Wazuh-DLP
```

### 2. Configure the Backend

```bash
cd backend

npm install
```

Create a local `.env` file using `.env.example`.

```env
PORT=5000

WAZUH_API_URL=https://127.0.0.1:55000
WAZUH_API_USERNAME=your_wazuh_api_username
WAZUH_API_PASSWORD=your_wazuh_api_password

WAZUH_INDEXER_URL=https://127.0.0.1:9200
WAZUH_INDEXER_USERNAME=your_indexer_username
WAZUH_INDEXER_PASSWORD=your_indexer_password
```

Update the values according to your Wazuh installation.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the dashboard:

```text
http://localhost:5173
```

## Wazuh Connectivity

SecureWatch communicates with the Wazuh Manager and Wazuh Indexer APIs.

For a local VirtualBox deployment, SSH tunnels can be used to access services running inside the Ubuntu virtual machine.

Example Windows SSH tunnel commands:

**Wazuh Manager API**

```bash
ssh -N -L 55000:127.0.0.1:55000 -p 2222 USERNAME@127.0.0.1
```

**Wazuh Indexer**

```bash
ssh -N -L 9200:127.0.0.1:9200 -p 2222 USERNAME@127.0.0.1
```

Keep the tunnels running while using the dashboard.

## Testing

The prototype was tested using a Windows endpoint registered as a Wazuh agent.

### File Integrity Monitoring

| Test Scenario | Expected Result |
|---|---|
| Create a test file | File creation detected |
| Modify a test file | File modification detected |
| Delete a test file | File deletion detected |

Example test directory:

```text
C:\DLP-Test
```

### Clipboard Monitoring

| Test Scenario | Expected Result |
|---|---|
| Press Ctrl+C | Copy event generated |
| Press Ctrl+V | Paste event generated |
| Check Windows Event Log | Event IDs 2001 and 2002 recorded |
| Check Wazuh Discover | Events indexed and searchable |
| Check backend API | Clipboard events returned |

### USB Monitoring

| Test Scenario | Expected Result |
|---|---|
| Connect a USB device | USB monitoring event generated |
| Disconnect a USB device | USB monitoring event generated |
| Check Wazuh | Events forwarded and searchable |

### Endpoint Telemetry

| Test Scenario | Expected Result |
|---|---|
| Generate monitored Sysmon activity | Corresponding telemetry collected |
| Trigger a configured detection rule | Matching rule can be evaluated |

## Security Considerations

- Never commit `.env` files or real credentials.
- Use `.env.example` for configuration documentation.
- Keep Wazuh API and Indexer services private.
- Use secure authentication and TLS certificate validation in production.
- The current local prototype uses self-signed certificate handling and should not be exposed as a production configuration.
- Clipboard monitoring records shortcut events, not clipboard contents.
- FIM detects file changes but does not independently prevent unauthorized data transfers.
- Sysmon network telemetry alone does not establish that a file was successfully uploaded or exfiltrated.
- The prototype does not implement inline network blocking or automatic data-loss prevention enforcement.

## Current Scope and Limitations

- Designed as a lightweight monitoring and technical evaluation prototype.
- Supports Windows endpoint monitoring through Wazuh.
- Displays retrieved monitoring events through a React dashboard.
- Clipboard monitoring is limited to Ctrl+C and Ctrl+V shortcut detection.
- USB monitoring uses custom Windows event generation.
- Dashboard counts may represent retrieved records rather than the entire historical index.
- CSV exports contain the records currently retrieved by the application.
- Detection depends on endpoint configuration, event collection, indexing, and rule evaluation.
- No production-grade DLP enforcement or automated network blocking is implemented.

## Future Improvements

- Historical event pagination.
- Advanced reporting and date-range filters.
- More detailed USB device identification.
- Expanded process and endpoint activity monitoring.
- Improved detection rules and alert correlation.
- Role-based access control.
- Production-grade authentication and TLS configuration.
- Automated response and policy enforcement capabilities.

## Project Screenshots

### 1. Security Dashboard

Overview of endpoint monitoring, connected agents, and recent security activity.

![Security Dashboard](screenshots/dashboard.png)

### 2. File Integrity Monitoring

Displays detected file creation, modification, and deletion events.

![File Integrity Monitoring](screenshots/File_Intgrity.png)

### 3. Security Alerts

Displays monitoring findings with severity levels and event details.

![Security Alerts](screenshots/security-alerts.png)

### 4. USB Monitoring

Displays USB-related endpoint monitoring events.

![USB Monitoring](screenshots/usb-monitoring.png)

### 5. Clipboard Monitoring

Displays Copy and Paste shortcut activity collected from Windows endpoints.

![Clipboard Monitoring](screenshots/clipboard-monitoring.png)

### 6. Reports

Provides monitoring activity summaries and CSV report export.

![Reports](screenshots/reports.png)

## Author

**Biki Saikia**

B.Tech – Computer Science and Engineering

**Project:** SecureWatch – Wazuh-Based Endpoint DLP Monitoring