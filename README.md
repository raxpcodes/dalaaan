# Crewboard

A REST API for teams to manage projects, tasks, subtasks and notes.
Each member has a role (Admin, Project Admin or Member) that decides what they can create, edit and delete in a project.

This is a backend only. There is no frontend yet.

## Features

- **Per-project roles:** the same user can be an Admin in one project and a Member in another
- **Authentication:** JWT access and refresh tokens, with passwords hashed using bcrypt
- **Account emails:** email verification and password reset links
- **Projects and members:** create projects, add members by email and change their roles
- **Tasks and subtasks:** assign tasks to users, track their status and break them into subtasks
- **File attachments:** up to 15 files per request when creating or updating a task
- **Project notes:** written by Admins, readable by everyone in the project
- **Input validation:** request bodies are checked before they reach the controllers

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** MongoDB, with Mongoose
- **Authentication:** jsonwebtoken, bcrypt
- **Validation:** express-validator
- **File uploads:** Multer
- **Email:** Nodemailer and Mailgen, tested with Mailtrap

## Data Model

![Data model](./docs/data-model.excalidraw.png)

`ProjectMember` links one user to one project and stores that user's role in it.

## Roles and Permissions

| Action | Admin | Project Admin | Member |
|---|:---:|:---:|:---:|
| View project, members, tasks and notes | ✅ | ✅ | ✅ |
| Update or delete the project | ✅ | ❌ | ❌ |
| Add or remove members, change roles | ✅ | ❌ | ❌ |
| Create, update or delete tasks | ✅ | ✅ | ❌ |
| Create subtasks | ✅ | ✅ | ❌ |
| Update subtasks | ✅ | ✅ | ❌ |
| Delete subtasks | ✅ | ❌ | ❌ |
| Create, update or delete notes | ✅ | ❌ | ❌ |

Any logged-in user can create a project.

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB database, either local or on MongoDB Atlas
- A free [Mailtrap](https://mailtrap.io) account, for testing emails

### Installation

```bash
git clone https://github.com/raxpcodes/Crewboard.git
cd Crewboard
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
PORT=8080
SERVER_URL=http://localhost:8080
CORS_ORIGIN=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=a_long_random_string
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=a_different_long_random_string
REFRESH_TOKEN_EXPIRY=10d

MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=your_mailtrap_username
MAILTRAP_SMTP_PASS=your_mailtrap_password
```

Verification and password reset emails will appear in your own Mailtrap inbox.

### Run

```bash
npm run dev    # restarts on file changes
npm start      # normal start
```

To check that it's running, open `http://localhost:8080/api/v1/healthcheck`.

## API Endpoints

Protected routes need a valid access token, sent as a cookie (set at login) or in an `Authorization: Bearer <token>` header.

### Auth: `/api/v1/users`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Create an account | Public |
| POST | `/login` | Log in | Public |
| POST | `/logout` | Log out | Logged in |
| GET | `/current-user` | Get the logged-in user | Logged in |
| GET | `/verify-email/:verificationToken` | Verify an email address | Public |
| POST | `/resend-email-verification` | Send the verification email again | Logged in |
| POST | `/refresh-token` | Get a new access token | Refresh token |
| POST | `/change-password` | Change the password | Logged in |
| POST | `/forgot-password` | Request a password reset email | Public |
| POST | `/reset-password/:resetToken` | Set a new password | Public |

### Projects: `/api/v1/projects`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List your projects | Logged in |
| POST | `/` | Create a project | Logged in |
| GET | `/:projectId` | Get project details | All roles |
| PUT | `/:projectId` | Update a project | Admin |
| DELETE | `/:projectId` | Delete a project | Admin |
| GET | `/:projectId/members` | List members | All roles |
| POST | `/:projectId/members` | Add a member by email | Admin |
| PUT | `/:projectId/members/:userId` | Change a member's role | Admin |
| DELETE | `/:projectId/members/:userId` | Remove a member | Admin |

### Tasks and subtasks: `/api/v1/tasks`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/:projectId` | List tasks in a project | All roles |
| POST | `/:projectId` | Create a task | Admin, Project Admin |
| GET | `/:projectId/t/:taskId` | Get task details | All roles |
| PUT | `/:projectId/t/:taskId` | Update a task | Admin, Project Admin |
| DELETE | `/:projectId/t/:taskId` | Delete a task | Admin, Project Admin |
| POST | `/:projectId/t/:taskId/subtasks` | Create a subtask | Admin, Project Admin |
| PUT | `/:projectId/st/:subTaskId` | Update a subtask | All roles |
| DELETE | `/:projectId/st/:subTaskId` | Delete a subtask | Admin |

Creating and updating tasks accepts `multipart/form-data`, with files in the `attachments` field.

### Notes: `/api/v1/notes`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/:projectId` | List notes in a project | All roles |
| POST | `/:projectId` | Create a note | Admin |
| GET | `/:projectId/n/:noteId` | Get note details | All roles |
| PUT | `/:projectId/n/:noteId` | Update a note | Admin |
| DELETE | `/:projectId/n/:noteId` | Delete a note | Admin |

### Health check: `/api/v1/healthcheck`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | Check that the server is running | Public |

## Design Decisions

**Checking that a subtask belongs to the project.** The permission middleware only confirms the user's role in the project given in the URL. A subtask stores its task's ID but not its project's, so the API follows subtask → task → project before changing it. Otherwise, a member of one project could edit another project's subtasks by changing the ID in the URL. The cost is an extra database query. Storing the project ID on each subtask would avoid that, but would duplicate data.

## Known Limitations

- Emails go to a Mailtrap sandbox and are not delivered to real inboxes.
- Users can log in without verifying their email.
- A project can be left without an Admin if the last one is removed or changes role.
- Uploaded files are stored on the server's own disk, not in cloud storage.
- There are no automated tests yet. Endpoints were tested by hand in Postman.

## Acknowledgements

Built from a project brief by Hitesh Choudhary . I wrote and tested the controllers by hand and each Endpoint were tested manually.No AI was used in the writing code for  this project , however it was used for debugging purpose.
