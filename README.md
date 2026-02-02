# Event Management System

SPA for managing events with authentication and roles. Built with **JavaScript ES6+** (no frameworks), modular structure, and **json-server** as the API. Success and error messages use **SweetAlert2**.

## Features

- **Auth**: sign up and log in with form validation.
- **Roles**: **Admin** (create, edit, delete events) and **Visitor** (view only).
- **Route protection**: unauthenticated users are redirected to login.
- **Session**: stored in **Local Storage** (persists on reload).
- **Event CRUD**: list, create, edit, delete (admin only); validation for required fields, max capacity, and future date.
- **Alerts**: SweetAlert2 for success and error messages.

## Tech stack

HTML5, CSS3 (Bootstrap 5), JavaScript ES6+ (modules, Fetch, async/await), SweetAlert2, json-server.

## Project structure

```
/
├── index.html
├── db.json
├── package.json
├── css/styles.css
└── js/
    ├── main.js
    ├── router.js
    ├── services/
    │   ├── authService.js
    │   └── eventService.js
    ├── views/
    │   ├── login.js
    │   ├── register.js
    │   └── events.js
    └── utils/
        ├── validators.js
        └── alert.js
```

## How to run

1. **Install dependencies:** `npm install`
2. **Start API:** `npm run server` (or `npx json-server --watch db.json --port 3000`)
3. **Serve app:** `You must use LiveServer to deployed`
4. Open **http://localhost:5500**

## Test users (db.json)

| Email                 | Password     | Role    |
|-----------------------|-------------|---------|
| admin@eventos.com     | admin123    | admin   |
| visitante@eventos.com | visitante123| visitante |

## Routes

- `#/login` — Log in  
- `#/register` — Sign up  
- `#/events` — Events list (requires login)
