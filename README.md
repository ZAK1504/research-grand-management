# Research Project & Grant Management System

A full-stack web application for managing research proposals, projects, grants, milestones, and publications with role-based access control.

## Tech Stack

- **Backend:** Python, Django 4.2, Django REST Framework, JWT Authentication, SQLite
- **Frontend:** React 18, React Router v6, Axios, TailwindCSS, Recharts, React Toastify

## Project Structure

```
backend/
├── manage.py
├── requirements.txt
├── research_system/          # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
└── apps/
    ├── users/                # Auth, user management, dashboard stats
    ├── proposals/            # Research proposals CRUD + admin approve/reject
    ├── projects/             # Projects & milestones
    ├── grants/               # Grant management
    └── publications/         # Publication upload & management

frontend/
├── package.json
├── tailwind.config.js
├── public/
└── src/
    ├── App.js
    ├── context/AuthContext.js
    ├── services/api.js
    ├── components/           # Reusable UI components
    ├── layouts/              # Dashboard layout with sidebar
    └── pages/                # All application pages
```

## How to Run Locally

### Prerequisites

- Python 3.9+
- Node.js 16+
- npm

### Step 1: Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run database migrations
python manage.py migrate

# Seed sample data (creates demo users, proposals, projects, etc.)
python manage.py seed_data

# Start the Django development server
python manage.py runserver
```

The backend API will be available at: **http://localhost:8000/api/**

### Step 2: Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

The frontend will be available at: **http://localhost:3000**

## Demo Credentials

| Role       | Email               | Password     |
|------------|---------------------|--------------|
| Admin      | admin@research.edu  | admin123456  |
| Researcher | alice@research.edu  | password123  |
| Researcher | bob@research.edu    | password123  |
| Researcher | carol@research.edu  | password123  |
| Researcher | david@research.edu  | password123  |
| Researcher | emily@research.edu  | password123  |

## API Endpoints

### Authentication
| Method | Endpoint                  | Description          |
|--------|---------------------------|----------------------|
| POST   | /api/auth/register/       | Register new user    |
| POST   | /api/auth/login/          | Login                |
| POST   | /api/auth/logout/         | Logout               |
| GET    | /api/auth/profile/        | Get/update profile   |
| GET    | /api/auth/users/          | List users (admin)   |
| GET    | /api/auth/dashboard/      | Dashboard statistics |
| POST   | /api/auth/token/refresh/  | Refresh JWT token    |

### Proposals
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/proposals/                 | List proposals           |
| POST   | /api/proposals/                 | Create proposal          |
| GET    | /api/proposals/{id}/            | Proposal detail          |
| PUT    | /api/proposals/{id}/            | Update proposal          |
| DELETE | /api/proposals/{id}/            | Delete proposal          |
| POST   | /api/proposals/{id}/approve/    | Approve proposal (admin) |
| POST   | /api/proposals/{id}/reject/     | Reject proposal (admin)  |

### Projects & Milestones
| Method | Endpoint                         | Description           |
|--------|----------------------------------|-----------------------|
| GET    | /api/projects/                   | List projects         |
| POST   | /api/projects/                   | Create project        |
| GET    | /api/projects/{id}/              | Project detail        |
| PUT    | /api/projects/{id}/              | Update project        |
| GET    | /api/projects/milestones/        | List milestones       |
| POST   | /api/projects/milestones/        | Create milestone      |
| PATCH  | /api/projects/milestones/{id}/   | Update milestone      |

### Grants
| Method | Endpoint             | Description     |
|--------|----------------------|-----------------|
| GET    | /api/grants/         | List grants     |
| POST   | /api/grants/         | Create grant    |
| GET    | /api/grants/{id}/    | Grant detail    |

### Publications
| Method | Endpoint                  | Description           |
|--------|---------------------------|-----------------------|
| GET    | /api/publications/        | List publications     |
| POST   | /api/publications/        | Upload publication    |
| GET    | /api/publications/{id}/   | Publication detail    |

## Features

- **Role-Based Access Control:** Admin and Researcher roles with granular permissions
- **JWT Authentication:** Secure token-based auth with automatic refresh
- **Dashboard Analytics:** Charts and statistics (Recharts pie/bar charts)
- **Proposal Workflow:** Submit → Review → Approve/Reject
- **Project Tracking:** Status management, milestone tracking
- **Grant Management:** Track funding agencies and amounts
- **Publication Management:** File upload support for papers
- **Search & Filter:** Search bars and status filtering on all list pages
- **Responsive UI:** TailwindCSS-powered professional SaaS dashboard layout
- **Loading States:** Spinners and disabled states during API calls
- **Error Handling:** Toast notifications for all operations
