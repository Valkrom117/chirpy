# Chirpy

Chirpy is a small Twitter‑like microblogging app where users can post short messages ("chirps"), view a global feed, and explore basic social features. It’s a learning project focused on practicing backend fundamentals, routing, and basic data handling.

---

## Features

- Create new chirps with text content
- View a list/feed of recent chirps
- View individual chirp details
- Basic validation and error handling

---

## Why This Project Exists

Chirpy was built as a guided project to learn:

- How to structure a small web application
- How routing and handlers/controllers work
- How to read/write data (e.g., database or in‑memory storage)
- How to handle forms / JSON requests and responses
- How to organize code for readability and reuse

---

## Tech Stack

- **Language:** node.js/Typescript
- **Framework / Libraries:** Express, Drizzle-ORM
- **Database / Storage:** Postgres, in‑memory

---

## Getting Started

- Node.js (v21.7.0 or higher)
- PostgreSQL
- npm or yarn

---

### Prerequisites

- Typescript version `5.9.3` or higher
- Drizzle-ORM

---

### Installation

```bash
git clone https://github.com/Valkrom117/chirpy.git
cd chirpy
```

---

### Running the App

```bash
npm run dev
```

Then open:

    http://localhost:8080 (or whatever port you use)

Usage

    Open the app in your browser
    Create a new chirp using the form
    Browse the list of existing chirps
    Click a chirp to see its details
    (If supported) edit or delete your chirps

Project Status

This is a learning project built by following a guide, and is not intended for production use. I may refactor or extend it with:

    Authentication and user accounts
    Likes / replies
    Pagination, search, or filters
    Better styling and responsive design

Lessons Learned

While building Chirpy, I practiced:

    Designing and documenting HTTP APIs
    Separating handlers, services, and data access
    Handling errors and validation cleanly
    Writing small, testable functions (if you added tests)

Future Improvements

    Add real authentication and sessions/JWT
    Persist data in a real database
    Add tests for core functionality
    Deploy to a hosting platform (Render, Fly.io, etc.)


You can trim sections you don’t use (like tests or Docker) and fill in the `<placeholders>` with what you actually did.  

If you share your tech stack and how you run Chirpy, I can tailor this mockup to match your exact project.

Why might this not be the best portfolio project 