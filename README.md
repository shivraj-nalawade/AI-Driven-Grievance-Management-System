<div align="center">

# 🏛️ AI-Driven Grievance Management System

### GrievanceFlow — Connecting Citizens, Departments and Resolution Teams

*A full-stack digital platform for transparent, accountable and streamlined grievance redressal.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Django](https://img.shields.io/badge/Django-4.2-092E20?style=for-the-badge&logo=django)
![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&logo=graphql)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Celery](https://img.shields.io/badge/Celery-37814A?style=for-the-badge&logo=celery&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**College Major Project · Full-Stack Development · Digital Governance**

[Overview](#-project-overview) • [Features](#-key-features) • [Architecture](#-system-architecture) • [Screenshots](#-project-preview) • [Tech Stack](#-technology-stack)

<img src="frontend/screenshots/01-home-desktop.png" alt="GrievanceFlow citizen portal" width="95%" />

</div>

---

## 📌 Project Overview

GrievanceFlow is a web-based grievance management platform designed to simplify communication between citizens and administrative departments. It brings complaint submission, department routing, officer assignment, status tracking, resolution and citizen feedback into a unified digital workflow.

The system addresses common challenges in traditional grievance handling, including manual allocation, limited visibility into complaint progress, fragmented records and difficulty monitoring departmental performance.

Developed as a collaborative college major project, the platform combines a responsive citizen portal with administrative and officer interfaces, a GraphQL backend and asynchronous notification processing.

## 🎯 Project Objectives

- Simplify citizen grievance registration and tracking.
- Automate department routing and officer allocation.
- Improve accountability through recorded status updates and resolution summaries.
- Provide administrators with actionable grievance statistics and reporting.
- Support accessible, multilingual citizen-facing interfaces.

## ✨ Key Features

| Module | Capabilities |
| --- | --- |
| 📝 Grievance registration | Complaint details, category selection, attachments and unique complaint IDs |
| 🔄 Automated assignment | Category-to-department mapping and round-robin allocation to active officers |
| 🔍 Complaint tracking | Lookup using complaint ID and registered mobile number, with status history |
| 👨‍💼 Officer workflow | Assigned grievance lists, remarks, status transitions, resolution evidence and escalation |
| 🏢 Department management | Department records, categories, services and resolution deadlines |
| 🔐 Authentication & RBAC | JWT authentication and role-based permission checks for administrative operations |
| 📊 Analytics & reporting | Grievance counts, average resolution time, department breakdowns and CSV exports |
| 📧 Notifications | Background registration and status-update emails using Celery and HTML templates |
| ⭐ Citizen feedback | Rating from 1–5, optional comments and closure of resolved grievances |
| ⏳ Lifecycle automation | Configurable automatic closure task for grievances awaiting feedback |
| 🌐 Accessible interface | English/Hindi translations, responsive layouts, keyboard navigation and skip links |

## ⚙️ Automated Grievance Processing

The current implementation uses deterministic routing and assignment logic:

1. The citizen selects a grievance category and submits complaint details.
2. The backend identifies the department associated with that category.
3. A unique tracking ID is generated in the format `GRV-YYYYMM-XXXXXX`.
4. The assignment service finds active officers within the department.
5. Round-robin logic selects the next officer based on the most recent assignment.
6. The grievance and initial status history are saved, and a notification task is queued.

The officer selection wraps around the available officer list using:

$$\text{nextIndex} = (\text{currentIndex} + 1) \bmod N$$

where $N$ is the number of active officers in the department. If no officer is available, the grievance remains unassigned.

> **AI scope:** The project title reflects the broader AI-driven grievance management objective. This repository snapshot implements rule-based routing and round-robin assignment; NLP-based classification and severity prediction are future enhancement opportunities, not implemented features in this version.

## 🏗️ System Architecture

```mermaid
flowchart TD
    C[Citizen Portal] --> UI[React and TypeScript Frontend]
    O[Officer Dashboard] --> UI
    A[Admin Interfaces] --> UI
    UI --> API[GraphQL API / Django]
    API --> AUTH[JWT and Role-Based Permissions]
    API --> G[Grievance Workflow]
    G --> R[Category Mapping and Round-Robin Assignment]
    API --> DB[(PostgreSQL)]
    G --> DB
    G --> Q[(Redis Task Broker)]
    Q --> W[Celery Worker]
    B[Celery Beat] --> Q
    W --> E[Email Notifications]
    W --> DB
```

The frontend communicates with Django through GraphQL using URQL. PostgreSQL stores grievance records and related entities, while Redis supports Celery background tasks. Docker Compose defines the PostgreSQL and Redis infrastructure services.

## 🔁 Grievance Lifecycle

```mermaid
flowchart LR
    S[Submitted] --> U[Under Review]
    U --> P[In Progress]
    U --> R[Resolved]
    P --> R
    R --> C[Closed]
```

| Status | Description |
| --- | --- |
| Submitted | Grievance registered and assignment attempted |
| Under Review | Complaint is being assessed |
| In Progress | Resolution work is underway |
| Resolved | Officer records the resolution summary |
| Closed | Grievance is closed through feedback, an authorized status update or the automatic closure task |

The backend validates permitted transitions and requires a resolution summary before marking a grievance resolved. Status history records remarks and the responsible user where applicable.

## 👥 User Roles

| Role | Responsibility |
| --- | --- |
| Citizen | Submit grievances, track complaints and provide feedback through public workflows |
| Officer | Handle assigned grievances, update progress and escalate cases |
| Department Head | Coordinate departmental grievances and assign or reassign officers |
| Super Admin | Manage users and departments and access administrative reporting |
| Viewer | Additional role defined in the user profile model |

## 📊 Analytics & Performance

- Aggregate grievance counts and average resolution duration.
- Department-level resolution rates and pending grievance counts for staff.
- Filtering and pagination for grievance lists.
- CSV report endpoints for grievance and user records.
- Indexed database fields and optimized Django query utilities.

## 🖼️ Project Preview

### Citizen Home Page

<img src="frontend/screenshots/01-home-desktop.png" alt="Citizen home page" width="100%" />

### Accessibility & Keyboard Navigation

<img src="frontend/screenshots/02-a11y-skip-link-focus.png" alt="Keyboard accessibility and skip link" width="100%" />

### Responsive Mobile Navigation

<div align="center">
<img src="frontend/screenshots/03-mobile-menu-accessibility.png" alt="Accessible mobile navigation" width="420" />
</div>

### Frequently Asked Questions

<img src="frontend/screenshots/04-faq-desktop.png" alt="Frequently asked questions page" width="100%" />

## 🛠️ Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, React Router 7, Tailwind CSS 4, Vite |
| Backend | Python, Django 4.2 |
| API | GraphQL, Graphene-Django, URQL, multipart file uploads |
| Authentication | Django authentication, Django GraphQL JWT, PyJWT |
| Database | PostgreSQL 14, Django ORM |
| Background processing | Celery, Celery Beat, Redis 7 |
| Notifications | Django email utilities, SMTP, HTML email templates |
| Infrastructure | Docker, Docker Compose |
| Version control | Git, GitHub |

## 📂 Project Structure

```text
AI-Driven-Grievance-Management-System/
├── backend/
│   ├── core/
│   │   ├── models.py          # Database entities
│   │   ├── mutations.py       # GraphQL write operations
│   │   ├── queries.py         # GraphQL read operations
│   │   ├── services.py        # Round-robin assignment
│   │   ├── permissions.py     # Role-based authorization
│   │   ├── jwt_auth.py         # Authentication
│   │   ├── tasks.py           # Background tasks
│   │   ├── utils.py           # Filtering and notification utilities
│   │   ├── views.py           # CSV report endpoints
│   │   ├── tests.py           # Backend tests
│   │   ├── fixtures/          # Initial department data
│   │   └── migrations/       # Database schema history
│   ├── grievanceflow/        # Django and Celery configuration
│   ├── templates/emails/     # Notification templates
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Citizen, officer and admin pages
│   │   ├── lib/              # GraphQL client and translations
│   │   ├── routes/           # Route modules
│   │   ├── theme/            # Design tokens
│   │   └── utils/            # Validation and helper functions
│   ├── screenshots/         # Existing interface previews
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔮 Future Enhancements

- NLP-based grievance classification and automated severity prediction.
- Confidence-based routing with human review for ambiguous complaints.
- SLA-based prioritization and escalation automation.
- Expanded multilingual grievance processing.
- End-to-end security, workflow and notification testing.
- Improved feedback-link integration and scheduled reminder handling.

## 🤝 Project Credits

Developed collaboratively as a college major project in association with a startup. The original team contributions are reflected in the repository's commit history.

This repository is maintained by [Shivraj Nalawade](https://github.com/shivraj-nalawade). Project ownership and reuse remain subject to the applicable team and startup agreements.

---

<div align="center">

**GrievanceFlow** — Towards transparent and efficient grievance redressal.

</div>
