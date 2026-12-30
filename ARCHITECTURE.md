# SecureWatch – System Architecture

## 1. Overview

SecureWatch is a lightweight endpoint monitoring and DLP prototype that collects security-related activities from Windows endpoints and presents them through a centralized web dashboard.

The architecture consists of five major layers:

1. Windows Endpoint Monitoring
2. Wazuh Agent and Event Collection
3. Wazuh Manager and Indexer
4. Node.js / Express Backend
5. React Frontend Dashboard

## 2. High-Level Architecture

```text
                 WINDOWS ENDPOINT
                (Windows 10 / 11)
                         |
        +----------------+----------------+
        |                |                |
      Sysmon         PowerShell       Wazuh FIM
        |           Monitoring Scripts      |
        |             |                    |
        |       +-----+------+             |
        |       |            |             |
        |      USB       Clipboard         |
        |   Monitoring   Monitoring        |
        |       |            |             |
        +-------+------------+-------------+
                         |
                    Wazuh Agent
                         |
                  Event Collection
                         |
                         v
                   WAZUH MANAGER
                         |
              Event Processing and Rules
                         |
                         v
                   WAZUH INDEXER
                         |
                  Indexed Event Data
                         |
                         v
               NODE.JS / EXPRESS API
                         |
              +----------+----------+
              |                     |
        Wazuh Manager API      Indexer API
              |                     |
              +----------+----------+
                         |
                   REST Endpoints
                         |
                         v
                  REACT DASHBOARD
                         |
       +-----------------+------------------+
       |          |          |              |
   Dashboard   Security     FIM           Reports
               Alerts
                  |
             +----+----+
             |         |
            USB    Clipboard
          Monitoring Monitoring
```

## 3. Architecture Components

### 3.1 Windows Endpoint Layer

The Windows endpoint is the source of monitored activities.

**Sysmon**

- Collects selected Windows system activity.
- Provides process creation and network connection telemetry.
- Generates events that can be forwarded to Wazuh.

**Wazuh File Integrity Monitoring**

- Monitors configured directories.
- Detects file creation, modification, and deletion.
- Reports changes to the Wazuh Manager.

**Custom PowerShell Monitoring**

Two custom monitoring components generate Windows Event Log records:

- USB Monitor: Generates events related to USB device activity.
- Clipboard Monitor: Detects Ctrl+C and Ctrl+V keyboard shortcuts.

Clipboard event identifiers:

| Event ID | Description |
|---|---|
| 2001 | Copy shortcut |
| 2002 | Paste shortcut |

The clipboard component does not collect clipboard contents or general keystrokes.

### 3.2 Wazuh Agent Layer

The Wazuh Agent runs on the Windows endpoint.

Responsibilities:

- Collect configured Windows Event Log records.
- Collect Sysmon telemetry.
- Forward FIM events.
- Send collected events securely to the Wazuh Manager.

### 3.3 Wazuh Manager Layer

The Wazuh Manager centrally processes incoming endpoint events.

Responsibilities:

- Receive events from registered agents.
- Process and normalize endpoint telemetry.
- Evaluate configured detection rules.
- Support centralized endpoint monitoring.

Custom SecureWatch rules include:

- Clipboard Copy Detection
- Clipboard Paste Detection
- File Creation Detection
- Network Connection Detection
- PowerShell Execution Detection
- Suspicious Keylogger Indicator Detection

### 3.4 Wazuh Indexer Layer

The Wazuh Indexer stores and indexes collected monitoring events.

Responsibilities:

- Store endpoint event records.
- Support event searches and filtering.
- Provide indexed data to the backend.
- Support monitoring and investigation through searchable event data.

### 3.5 Backend Layer

**Technology:** Node.js and Express.js

The backend acts as the communication layer between Wazuh services and the React frontend.

Responsibilities:

- Communicate with the Wazuh Manager API.
- Query monitoring events from the Wazuh Indexer.
- Transform indexed events into frontend-friendly JSON responses.
- Provide REST API endpoints.
- Handle API errors and responses.

Main backend modules:

| Module | Responsibility |
|---|---|
| `fimRoutes.js` | File integrity event retrieval |
| `usbRoutes.js` | USB monitoring event retrieval |
| `clipboardRoutes.js` | Clipboard event retrieval |
| `keyloggerRoutes.js` | Process-related monitoring data |
| `indexerService.js` | Wazuh Indexer communication |
| `server.js` | Express application and route registration |

### 3.6 Frontend Layer

**Technology:** React.js, Vite, Tailwind CSS, Lucide React

The React application provides the interface for viewing monitoring information.

Main dashboard modules:

| Module | Responsibility |
|---|---|
| Dashboard | Endpoint and monitoring overview |
| Security Alerts | Security-related event information |
| File Integrity | File creation, modification and deletion |
| USB Monitoring | USB-related monitoring activity |
| Clipboard Monitoring | Copy and Paste shortcut activity |
| Reports | Monitoring summaries and CSV exports |

The frontend communicates with the backend through HTTP requests.

## 4. Event Data Flow

### 4.1 File Integrity Monitoring Flow

```text
Windows File Activity
        |
        v
Wazuh FIM
        |
        v
Wazuh Agent
        |
        v
Wazuh Manager
        |
        v
Wazuh Indexer
        |
        v
Express Backend
        |
        v
File Integrity API
        |
        v
React File Integrity Page
```

### 4.2 USB Monitoring Flow

```text
USB Device Activity
        |
        v
PowerShell USB Monitor
        |
        v
Windows Event Log
        |
        v
Wazuh Agent
        |
        v
Wazuh Manager
        |
        v
Wazuh Indexer
        |
        v
Express USB API
        |
        v
React USB Monitoring Page
```

### 4.3 Clipboard Monitoring Flow

```text
User Presses Ctrl+C / Ctrl+V
              |
              v
    PowerShell Clipboard Monitor
              |
              v
      Windows Event Log
              |
              v
         Wazuh Agent
              |
              v
        Wazuh Manager
              |
              v
        Wazuh Indexer
              |
              v
      Express Clipboard API
              |
              v
    React Clipboard Dashboard
```

### 4.4 Security Detection Flow

```text
Endpoint Telemetry
        |
        v
Wazuh Manager
        |
        v
Detection Rules
        |
        v
Rule Evaluation
        |
        v
Security Findings / Events
        |
        v
Wazuh Indexer
        |
        v
Backend API
        |
        v
React Security Dashboard
```

## 5. API Communication

The backend exposes REST endpoints to provide monitoring information.

| Endpoint | Purpose |
|---|---|
| `/api/fim` | Retrieve file integrity events |
| `/api/usb-events` | Retrieve USB monitoring events |
| `/api/clipboard-events` | Retrieve clipboard events |

Additional endpoints may be used for endpoint information, dashboard summaries, health checks, and other monitoring modules depending on the backend implementation.

Example clipboard API request:

```http
GET http://localhost:5000/api/clipboard-events?size=100
```

Example response:

```json
{
  "success": true,
  "total": 2,
  "data": [
    {
      "eventId": "2001",
      "action": "COPY",
      "agent": "Biki_PC",
      "source": "SecureWatchClipboard"
    },
    {
      "eventId": "2002",
      "action": "PASTE",
      "agent": "Biki_PC",
      "source": "SecureWatchClipboard"
    }
  ]
}
```

## 6. Deployment Architecture

The current prototype uses a local development environment.

```text
          Windows Host Machine
                  |
        +---------+----------+
        |                    |
   React Frontend       Node Backend
   Port: 5173           Port: 5000
                             |
                       SSH Tunnels
                             |
                             v
                    Ubuntu VirtualBox VM
                             |
                +------------+-----------+
                |                        |
          Wazuh Manager             Wazuh Indexer
          Port: 55000               Port: 9200
```

The SSH tunnels provide access to Wazuh services running inside the Ubuntu virtual machine.

## 7. Security and Privacy Considerations

- Wazuh API and Indexer credentials are maintained in environment variables.
- Real credentials must not be committed to the Git repository.
- The clipboard monitor records shortcut activity rather than clipboard content.
- Endpoint monitoring is intended for authorized test environments.
- FIM identifies file changes but does not block them.
- Network telemetry does not independently prove successful data exfiltration.
- The prototype does not implement inline network blocking or production-grade DLP enforcement.
- Production deployment requires appropriate authentication, authorization, certificate validation, and access controls.

## 8. Current Limitations

- Clipboard detection is limited to Ctrl+C and Ctrl+V shortcuts.
- USB monitoring depends on the configured PowerShell event-generation mechanism.
- Monitoring results depend on agent connectivity and event ingestion.
- Dashboard data represents records retrieved by the backend.
- No automatic prevention of unauthorized file transfers is implemented.
- The current architecture is designed for demonstration and technical evaluation.

## 9. Future Architecture Improvements

- Centralized policy management.
- More advanced endpoint activity correlation.
- Historical event pagination.
- Role-based dashboard access.
- Improved alert notification mechanisms.
- Automated incident response.
- Production-grade DLP enforcement integration.

---

**Project:** SecureWatch – Wazuh-Based Endpoint DLP Monitoring

**Author:** Biki Saikia

**Degree:** B.Tech – Computer Science and Engineering