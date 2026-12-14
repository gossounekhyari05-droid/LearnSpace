# LearnSpace

## Overview

LearnSpace is a web application designed to help students organize their academic activities and manage their daily routines.

Students often need to manage academic commitments, tasks and deadlines while also taking care of their personal well-being. Keeping track of these aspects can be challenging when they are managed separately.

LearnSpace addresses this need by providing a single platform to plan school and university commitments, manage daily tasks and monitor personal well-being, promoting a more organized and balanced approach to studying.


## Features

- **User Authentication:** User registration and login.
- **Subject Management:** Create, edit and delete subjects, with optional CFU information.
- **Calendar:** Manage exams and tests.
- **To-Do List:** Create and manage daily tasks, track their completion status and associate them with subjects.
- **Home Dashboard:** View upcoming academic commitments, daily tasks and a monthly calendar.
- **Learning Resources:** Access educational content and resources about study techniques.
- **Well-being:** Monitor daily habits related to sleep, mood, physical activity, hydration, breaks and personal time.
- **Notifications:** Receive updates about relevant activities and changes within the application.
- **Settings:** Manage personal account settings.

## Technologies Used

### Frontend

- **HTML5** – Defines the structure of the web pages.
- **CSS3** – Handles the layout and visual design.
- **JavaScript** – Manages user interactions and dynamic content.

### Backend

- **Python** – Main programming language for the server-side logic.
- **Flask** – Web framework used to handle routes and API requests.
- **Flask-SQLAlchemy** – Flask extension that integrates SQLAlchemy with the application.
- **Flask-Migrate** – Flask extension used to manage database migrations.
- **SQLAlchemy** – ORM used to interact with the database.
- **Alembic** – Handles the generation and execution of database migrations.

### Database

- **SQLite** – Stores user data, subjects, tasks, calendar events, notifications and well-being records.

### Real-Time Communication

- **Server-Sent Events (SSE)** – Enables the server to send notification updates to the browser through a persistent HTTP connection.


## Project Structure

```text
LearnSpace/
│
├── backend/
│   ├── app.py
│   ├── models.py
│   └── instance/
│        └── learnspace.db
├── frontend/
│   ├── benessere.html
│   ├── benessere.js
│   ├── calendario.html
│   ├── calendario.js
│   ├── home.js
│   ├── index.html
│   ├── landing.html
│   ├── login.html
│   ├── login.js
│   ├── logout.js
│   ├── materie.html
│   ├── materie.js
│   ├── notifications.js
│   ├── pensiero.js
│   ├── register.html
│   ├── register.js
│   ├── risorse.html
│   ├── settings.html
│   ├── settings.js
│   ├── sidebar.js
│   ├── style.css
│   ├── todo.html
│   ├── todo.js
│   └── welcome.html
│
├── instance/
├── migrations/
├── requirements.txt
├── README.md
└── LearnSpace_Presentazione.pdf
```

### Folder Description

- **backend/** – Contains the Flask application and database models.
- **frontend/** – Contains the HTML, CSS and JavaScript files that define the user interface and client-side functionality.
- **backend/instance/** – Contains the SQLite database used by the application.
- **migrations/** – Contains the database migration files managed by Flask-Migrate and Alembic.
- **requirements.txt** – Lists the Python dependencies required by the application.


## Architecture

LearnSpace follows a client-server architecture, divided into three main components:

- **Frontend:** Built with HTML, CSS and JavaScript. It provides the user interface and handles user interactions.
- **Backend:** Developed with Python and Flask. It manages application logic, authentication and API requests.
- **Database:** Uses SQLite to store and manage application data through Flask-SQLAlchemy.

The frontend communicates with the backend through HTTP requests to REST API endpoints. The backend processes these requests and interacts with the database to retrieve or update information.

The technologies were selected according to the project's requirements:

- **Flask** was chosen for its simplicity and flexibility, making it suitable for developing the application's backend and REST API.
- **SQLite** provides a lightweight database solution that does not require a separate database server.
- **Server-Sent Events (SSE)** were chosen because notifications only require communication from the server to the browser. This makes SSE suitable for the application's notification system without requiring the bidirectional communication provided by WebSockets.

## Getting Started

### Prerequisites

Before running LearnSpace, make sure you have installed:

- **Python 3** – Required to run the backend.
- **pip** – Python package manager.
- **Git** – Required to clone the repository.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/gossounekhyari05-droid/LearnSpace
   ```

2. Navigate to the project directory:

   ```bash
   cd LearnSpace
   ```

3. Create a virtual environment:

   ```bash
   python -m venv .venv
   ```

4. Activate the virtual environment:

   **Windows (PowerShell):**

   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

5. Install the required dependencies:

   ```bash
   pip install -r requirements.txt
   ```

6. Initialize the database:

   ```bash
   flask --app backend.app db upgrade
   ```

### Running the Application

1. From the root project directory, start the Flask application:

   ```bash
   .\.venv\Scripts\python.exe -c "from backend.app import app; app.run(debug=False)"
   ```

2. Open your browser and navigate to:

   ```text
   http://127.0.0.1:5000
   ```

## Real-Time Notifications (SSE)

LearnSpace implements a real-time notification system using **Server-Sent Events (SSE)**.

SSE is a web technology that allows the server to send updates to the browser through a persistent HTTP connection. Unlike traditional polling, where the browser periodically sends requests to check for updates, SSE keeps the connection open so the server can send events to the client.

### How It Works

1. **Notification Creation:** When certain actions are performed, the backend creates and stores a notification in the SQLite database.
2. **Event Detection:** The backend periodically checks the database every 2 seconds for new notifications.
3. **Event Transmission:** When a new notification is detected, the server sends it to the browser through the SSE connection.
4. **Frontend Update:** JavaScript receives the event through the `EventSource` API and dynamically updates the notification list without reloading the page.

### Key Benefits

- Notification updates without repeated polling requests from the browser.
- Persistent notifications stored in the database.
- Notifications associated with individual users.
- Automatic reconnection supported by the browser's `EventSource` API.


## Project Presentation

The project presentation is available here:

[View the LearnSpace Project Presentation](LearnSpace_Presentazione.pdf)


## AI Usage Declaration

Generative AI tools were used during the development of LearnSpace.

ChatGPT (OpenAI): Used to generate the application's code and provide support with conceptual clarification, brainstorming and debugging.

The project design, architectural decisions, requirements and features were defined by the author, who also reviewed the code. 

The author takes responsibility for the final implementation of the project and its submitted work.
