# Student Management System

A clean, responsive Student Management System dashboard built with HTML, CSS, and JavaScript, featuring persistent browser storage (`localStorage`) and a structured Git/GitHub workflow.

## Features

- **Add Student Records**: Create student profiles with ID, full name, email, department, academic year, GPA, and enrollment status, with client-side validation and duplicate ID checks.
- **Display Student Records**: Clean, responsive dashboard table showing student avatars, IDs, departments, academic years, GPAs, and status badges.
- **Edit Student Records**: Update existing student details seamlessly using the inline form edit mode.
- **Delete Student Records**: Remove records safely with a confirmation modal.
- **Instant Student Search**: Filter students in real time by full name or Student ID, with live match counts and a clear empty-search message.
- **Student Details View**: Inspect a student's complete profile in a dedicated details modal with a quick edit shortcut.
- **Live Statistics Dashboard**: Real-time summary cards displaying total student count, active enrollment count, unique departments, and average GPA.
- **Persistent Storage**: Automatically saves and loads student records using `localStorage`.

## Technologies Used

- **HTML5** — Semantic dashboard markup and accessible forms/modals
- **CSS3** — Responsive Grid/Flexbox layout, modern design tokens, and adaptive breakpoints
- **JavaScript (ES6+)** — State management, validation, DOM rendering, and `localStorage` persistence
- **Git & GitHub** — Version control, branching, merging, and collaboration

## Git Workflow & Commands Demonstrated

1. `git clone https://github.com/anuraagsubramanyaks/student-management-system.git` — Clone the remote repository
2. `git status` — Inspect the working tree and staging area
3. `git pull` — Sync the latest commits from `origin`
4. `git add .` — Stage all modified and new files
5. `git commit -m "Update project"` — Commit staged changes with a message
6. `git push` — Push local commits to the remote repository
7. `git branch` — List and create branches (e.g. `feature/student-details`)
8. `git switch` — Switch between `main` and feature branches
9. `git merge` — Merge completed feature branches back into `main`
10. `git log --oneline --graph --all` — Visualize the repository commit graph
