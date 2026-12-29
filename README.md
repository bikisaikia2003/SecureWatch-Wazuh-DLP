# SecureWatch – Wazuh-Based Endpoint DLP Monitoring

**SecureWatch** is a lightweight endpoint monitoring and Data Loss Prevention (DLP) prototype built using Wazuh, Sysmon, Node.js, Express.js and React.

The project demonstrates how endpoint file activity and security findings can be centrally monitored through a web-based dashboard.

> **Project purpose:** Demonstration and technical evaluation prototype. This is not a production-ready DLP enforcement solution.

## Features

### 1. Endpoint Monitoring
- Monitor connected Windows endpoints through Wazuh agents.
- Display endpoint name, agent ID and connection status.
- Retrieve live agent information from the Wazuh Manager API.

### 2. Security Alerts
- Retrieve findings from the Wazuh Indexer.
- Display file and registry-related findings.
- Search findings by event, endpoint or path.
- Filter findings by severity and action.
- Automatically refresh monitoring data.

### 3. File Integrity Monitoring
- Monitor file creation, modification and deletion.
- Display file paths, endpoint information, severity and timestamps.
- Search and filter file activity.
- Use Wazuh File Integrity Monitoring (FIM).

### 4. Reports
- View retrieved monitoring findings.
- Search report records.
- Export monitoring data as CSV.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| HTTP client | Axios |
| Backend | Node.js |
| API framework | Express.js |
| Endpoint monitoring | Wazuh Agent |
| Endpoint telemetry | Sysmon |
| Security management | Wazuh Manager |
| Data storage and search | Wazuh Indexer (OpenSearch) |

## Architecture

```text
        Windows Endpoint
              |
        Sysmon + Wazuh Agent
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
      +-------+--------+
      |       |        |
   Dashboard Alerts  Reports
      |
 File Integrity
```

## Project Structure

```text
wazuh-dlp-dashboard/
│
├── backend/
│   ├── routes/
│   │   └── fimRoutes.js
│   ├── services/
│   │   └── indexerService.js
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SecurityAlerts.jsx
│   │   │   ├── FileIntegrity.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── file-integrity.png
│   ├── security-alerts.png
│   └── reports.png
|
├── .gitignore
└── README.md
```

## Prerequisites

- Windows 10/11 or a compatible development environment.
- Node.js and npm.
- Wazuh Manager and Wazuh Indexer.
- A registered and active Wazuh endpoint agent.
- Sysmon configured on Windows if additional Windows telemetry is required.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/bikisaikia2003/SecureWatch-Wazuh-DLP.git
cd SecureWatch-Wazuh-DLP
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a local `.env` file using `.env.example`:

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

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the dashboard:

http://localhost:5173

Backend:

http://localhost:5000

## Wazuh Connectivity

This prototype connects to the Wazuh Manager API and Wazuh Indexer API.

For a local VirtualBox deployment, the backend can access these services through SSH tunnels.

Example Windows SSH tunnel commands:

```bash
ssh -N -L 55000:127.0.0.1:55000 -p 2222 USERNAME@127.0.0.1
```

```bash
ssh -N -L 9200:127.0.0.1:9200 -p 2222 USERNAME@127.0.0.1
```

Keep the tunnels running while using the dashboard.

## Testing

The prototype was tested with a Windows endpoint registered as a Wazuh agent.

File Integrity Monitoring test scenarios:

| Test | Expected Result |
|---|---|
| Create a test file | File creation detected |
| Modify a test file | File modification detected |
| Delete a test file | File deletion detected |

Example test directory:

```text
C:\DLP-Test
```

These tests demonstrate detection of file activity through Wazuh FIM.

## Security Considerations

- Never commit `.env` files or real credentials.
- Use `.env.example` for configuration documentation.
- Keep Wazuh API and Indexer services private.
- Use secure authentication and TLS certificate validation in production.
- The current local prototype uses self-signed certificate handling and should not be exposed as a production configuration.
- FIM detects changes; it does not independently prevent unauthorized data transfers.
- Sysmon network telemetry alone does not establish that a file was successfully uploaded or exfiltrated.

## Current Scope and Limitations

- Designed as a lightweight monitoring and evaluation prototype.
- Displays the latest findings retrieved by the backend API.
- Dashboard counts may represent retrieved records rather than the entire historical index.
- CSV export contains the records currently retrieved by the application.
- No inline network blocking or automated data-loss prevention enforcement is implemented.

## Future Improvements

- Historical event pagination.
- Advanced reporting and date-range filters.
- Additional USB and process activity monitoring.
- More detailed endpoint investigation.
- Role-based access control.
- Production-grade authentication and TLS configuration.

Project Screenshots

1. Security Dashboard

Overview of endpoint monitoring, connected agents, and recent FIM findings.
![alt text](screenshots/dashboard.png)


2. File Integrity Monitoring

Displays detected file creation, modification, and deletion events.

![alt text](screenshots/File_Intgrity.png)

3. Security Alerts

Displays monitoring findings with severity levels and event details.

![alt text](screenshots/security-alerts.png)

4. Reports

Provides monitoring activity summaries and CSV report export

![alt text](screenshots/reports.png)

## Author

**Biki Saikia**

B.Tech – Computer Science and Engineering

Project: SecureWatch – Wazuh-Based Endpoint DLP Monitoring
