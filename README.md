# FitnessPlanner

**FitnessPlanner** is a full-stack fitness planner for creating workouts, following training programs, tracking progress, and managing personal fitness goals.

## Features

- Account registration and secure login
- Custom workout creation, editing, and completion tracking
- Ready-made workout programs with guided exercise timers
- Workout history and dashboard statistics
- Weight, body-fat, and workout-frequency goals
- Editable profile with nickname, bio, and avatar color
- Light/dark themes and selectable color palettes
- Account management and account deletion

## Tech Stack

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Authentication:** bcrypt and JWT

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

2. Create the MySQL database and tables:

   ```bash
   mysql -u root -p < server/schema.sql
   ```

3. Create `server/.env`:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=fitness_planner
   JWT_SECRET=your_secret
   JWT_EXPIRES_IN=7d
   CLIENT_ORIGIN=http://localhost:5173
   ```

4. Start the application:

   ```bash
   npm run server
   npm run client
   ```

The API runs on `http://localhost:3000` and the React app on `http://localhost:5173`.

## User Instructions

### Creating an account

1. Open the application in your browser.
2. Select **Kirjaudu** from the left menu, then choose **Sign Up**.
3. Enter a username, email address, and a password containing at least eight characters.
4. Submit the form to create your account, then return to the login page and sign in.

You can sign in with either your username or email address.

### Using the dashboard

The **Koti** page provides an overview of your fitness activity:

- **Viikon treenit** shows the number of planned or recorded workouts.
- **Suoritetut treenit** shows the number of completed workouts.
- The **Tavoitteet** section lets you add, complete, or remove goals.

### Adding goals

1. Open **Koti** and find the **Tavoitteet** section.
2. Choose a goal type:
   - Treeniä viikossa
   - Tavoitepaino
   - Nostotavoite
3. Enter a target value and, if needed, a target date.
4. Select **Lisää tavoite**.

Use the goal button to mark a goal achieved or to restore it as active. Use the delete button to remove it.

### Planning workouts

Open **Treenit** to manage your workouts:

1. Enter a workout name in the **Lisää uusi treeni** field.
2. Select **+ Lisää treeni**.
3. Use **Aloita** to mark a workout as in progress or completed.
4. Use **Valmis** to mark a workout completed when it is already in progress.
5. Select **Poista** to remove an unwanted workout.

Completed workouts appear in **Historia** and count toward your dashboard statistics.

### Starting a preset workout

The **Treenit** page includes ready-made full-body, upper-body, legs, and core programs.

1. Sign in to the application.
2. Find the desired program under **Valmiit OHJELMAT**.
3. Select **Aloita treeni**.
4. Follow the guided timer:
   - **Tauko** pauses the countdown.
   - **Jatka** resumes it.
   - **Ohita liike** moves to the next movement.
   - **Sulje ajastin** closes the timer.
5. When the final movement finishes, select **Valmis** or close the timer. A completed workout is saved to your history.

Each movement lasts 40 seconds and each rest period lasts 15 seconds.

### Viewing workout history

Open **Historia** to view your completed workouts. Each entry shows the workout name, movement count, duration, and completion date.

### Editing your profile

1. Sign in and open **Oma profiili** from the lower left of the menu.
2. Choose an avatar color.
3. Enter a nickname of up to 40 characters.
4. Add a bio of up to 240 characters.
5. Select **Tallenna profiili**.

The nickname and bio are optional. If no nickname is set, the application displays your username.

### Changing appearance

Open **Asetukset** to change the application:

- Select **Vaalea** or **Tumma** for the theme.
- Choose an Ocean, Forest, Sunset, or Berry color palette.

Your theme and palette preferences are saved in the browser.

### Managing your account

Open **Tili** to access account actions.

- **Kirjaudu ulos** ends the current session.
- **Poista tili** permanently deletes the account and its associated data after confirmation.

Always log out when using FitnessPlanner on a shared or public device.

## Technical Documentation

## 1. Overview

FitnessPlanner is a web application for planning workouts, completing guided exercise programs, recording workout history, setting fitness goals, and managing a user profile.

The application is split into two processes:

- A React 19/Vite frontend in `client/`
- A Node.js/Express REST API in `server/`
- A MySQL database used by the API

The frontend communicates with the backend through JSON HTTP requests. Protected resources require a signed JWT in the `Authorization: Bearer <token>` header.

## 2. Architecture

```text
Browser
  ├─ React components and application state
  ├─ localStorage for session and appearance preferences
  └─ Fetch-based service modules
          |
          | HTTP/JSON
          v
Express API
  ├─ Authentication and authorization middleware
  ├─ Request rate limiting
  ├─ Route modules
  └─ mysql2 connection pool
          |
          v
      MySQL
```

### Frontend

The frontend entry point is `client/src/main.jsx`. `App.jsx` owns the main application state, navigation, workout and goal data, session state, and timer behavior.

Frontend modules are organized as follows:

- `src/App.jsx`: main dashboard, workout and goal state, guided timer
- `src/profileview.jsx`: profile editing
- `src/accountmanagement.jsx`: logout and account deletion
- `src/settings.jsx`: theme and color palette controls
- `src/LogIn.jsx` and `src/SignUp.jsx`: authentication screens
- `services/authService.js`: authentication and profile requests
- `services/workoutService.js`: workout requests
- `services/goalsService.js`: goal requests

The frontend stores the JWT and username in `localStorage` under `fitnessPlannerToken` and `fitnessPlannerUsername`. Theme and palette preferences are stored under `fitnessPlannerTheme` and `fitnessPlannerPalette`.

The API base URL defaults to `http://localhost:3000`. Set `VITE_API_URL` in the Vite environment to use another backend URL.

### Backend

`server/server.js` creates the Express application and mounts the route groups:

| Route | Module |
| --- | --- |
| `/api/auth` | Authentication, profile, and account management |
| `/api/workouts` | User workouts and workout sets |
| `/api/exercises` | Built-in and user-defined exercises |
| `/api/body-metrics` | Daily body measurements |
| `/api/goals` | Fitness goals |

The server applies Helmet security headers, CORS configuration, JSON request parsing, and a 300-request-per-15-minute API rate limit. Authentication routes have a separate 10-request-per-15-minute limit.

Health checks are available at `GET /api/health`.

## 3. Authentication and Authorization

Users register with a username, email address, and password. Passwords are hashed with bcrypt using cost factor 10. Login accepts either the username or email address.

On successful login, the server signs a JWT containing the user ID and username. The JWT is valid for `JWT_EXPIRES_IN` or seven days by default.

The authentication middleware reads the bearer token, verifies it with `JWT_SECRET`, and places the decoded user payload in `req.user`. Protected queries use `req.user.id`, preventing users from accessing records owned by another user.

Account deletion removes the user row and relies on MySQL cascading deletes for associated workouts, exercises, body metrics, and goals.

## 4. Database

The database is defined in `server/schema.sql` and uses MySQL's `fitness_planner` database.

### `users`

Stores account credentials and profile preferences.

Important fields include `id`, `email`, `password_hash`, `display_name`, `nickname`, `bio`, `avatar_color`, `height_cm`, `birth_date`, `units`, and `created_at`.

### `exercises`

Stores built-in and user-created exercises.

- `user_id IS NULL`: built-in exercise
- `user_id` set: exercise owned by a specific user

### `workouts`

Stores planned or completed workouts with date, duration, notes, and completion state. It is indexed by user and performed date.

### `workout_sets`

Associates exercises with workouts and stores set number, repetitions, and weight in kilograms. Deleting a workout also deletes its sets through a cascading foreign key.

### `body_metrics`

Stores weight and body-fat percentage for a recorded date. A user may have only one row per date because of a unique `(user_id, recorded_on)` constraint.

### `goals`

Stores weight, lifting, or weekly workout targets. Goals can have a target date and an optional achievement timestamp.

The server also applies small startup migrations for the `workouts.completed` column and the profile fields in `users`. These migrations run when `server.js` is started directly.

## 5. API Reference

All protected endpoints require a valid bearer token. The examples use `http://localhost:3000/api`.

### Authentication and profile

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account |
| `POST` | `/auth/login` | Return a JWT and username |
| `GET` | `/auth/profile` | Get the current user's profile |
| `PUT` | `/auth/profile` | Update nickname, bio, and avatar color |
| `DELETE` | `/auth/account` | Delete the current user's account |

Example login request:

```http
POST /api/auth/login
Content-Type: application/json

{"username":"demo","password":"password123"}
```

Example login response:

```json
{
  "token": "<jwt>",
  "username": "demo"
}
```

### Workouts

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/workouts?from=YYYY-MM-DD&to=YYYY-MM-DD` | List workouts for a date range |
| `GET` | `/workouts/:id` | Get a workout and its sets |
| `POST` | `/workouts` | Create a workout, optionally with sets |
| `PATCH` | `/workouts/:id` | Update workout name or completion state |
| `DELETE` | `/workouts/:id` | Delete a workout |

Example create-workout request:

```json
{
  "name": "Upper body",
  "performedOn": "2026-12-10",
  "durationMin": 45,
  "notes": "Felt strong",
  "completed": false,
  "sets": [
    {
      "exerciseId": 1,
      "setNumber": 1,
      "reps": 10,
      "weightKg": 40
    }
  ]
}
```

Workout creation uses a transaction. Exercise IDs must belong to the built-in exercise set or to the current user.

### Exercises

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/exercises` | List built-in and user-owned exercises |
| `POST` | `/exercises` | Create a user-owned exercise |
| `DELETE` | `/exercises/:id` | Delete a user-owned exercise |

### Body metrics

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/body-metrics` | List body metrics |
| `PUT` | `/body-metrics/:recordedOn` | Create or update metrics for a date |
| `DELETE` | `/body-metrics/:id` | Delete a metric row |

### Goals

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/goals` | List current user's goals |
| `POST` | `/goals` | Create a goal |
| `PATCH` | `/goals/:id` | Mark a goal achieved or not achieved |
| `DELETE` | `/goals/:id` | Delete a goal |

Supported goal types are `weight`, `lift`, and `workouts_per_week`. Target dates use `YYYY-MM-DD` format.

## 6. Frontend Behavior

When a user logs in, the frontend loads the profile, workouts, and goals in parallel. API failures are surfaced in page-level error states.

The dashboard displays the number of planned workouts, the number completed, and the user's goals. The workouts page provides preset training programs and a timer for 40-second exercise intervals with 15-second rest intervals.

When a preset workout finishes, the frontend creates a completed workout record for the current date. The timer supports pause, resume, movement skipping, restart, and close actions.

The profile editor validates nickname and bio limits in the UI and server. Nicknames are limited to 40 characters and bios to 240 characters.

## 7. Configuration

### Server environment variables

Create `server/.env` with:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=fitness_planner
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

MySQL connection settings are loaded from `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.

`JWT_SECRET` must be set in production. CORS only allows the origin supplied by `CLIENT_ORIGIN`, defaulting to `http://localhost:5173`.

### Frontend environment variables

Create `client/.env.local` when the API is not at `http://localhost:3000`:

```env
VITE_API_URL=http://localhost:3000
```

Environment and `.env` files are excluded by `.gitignore`; secrets should not be committed.

## 8. Local Development

Install and start the dependencies:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

Initialize MySQL:

```bash
mysql -u root -p < server/schema.sql
```

Start the API:

```bash
npm run server
```

Start the frontend in another terminal:

```bash
npm run client
```

The frontend is available at `http://localhost:5173`, and the API listens on port `3000` unless overridden.

Useful backend commands:

- `npm --prefix server run start`: start the API
- `npm --prefix server run dev`: start with nodemon

Useful frontend commands:

- `npm --prefix client run dev`: start the Vite development server
- `npm --prefix client run build`: build production assets
- `npm --prefix client run lint`: run ESLint
- `npm --prefix client run preview`: preview a production build

## 9. Production Considerations

Before deployment:

- Use a strong, unique `JWT_SECRET` and a restricted database account.
- Serve the frontend and API through HTTPS.
- Set `CLIENT_ORIGIN` to the deployed frontend origin.
- Set `VITE_API_URL` to the deployed API origin.
- Replace the schema-based migrations or startup migrations with a versioned migration workflow.
- Configure database backups and monitoring.
- Restrict CORS and administrative database access to required hosts.
- Review rate limits for the expected traffic level.

The current server also starts database migrations before confirming database readiness, while the application can continue serving if the initial database connection check fails. Production deployments should gate readiness and startup on a confirmed database connection.
