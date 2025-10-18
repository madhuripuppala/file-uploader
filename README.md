Simple BST File Uploader (FastAPI + vanilla JS)

## Overview

This project is a minimal example showing a Python FastAPI backend that accepts file uploads, stores files under `uploads/`, keeps an in-memory Binary Search Tree (BST) of uploaded filenames, and exposes a search API. A small frontend (`index.html`, `static/app.js`) lets you upload files and search by filename.

## Run (Windows PowerShell)

# 1) Create and activate a virtualenv (recommended)

python -m venv .venv; .\.venv\Scripts\Activate.ps1

# 2) Install dependencies

pip install -r requirements.txt

# 3) Start the server

uvicorn app.main:app --reload

# 4) Open the frontend at http://127.0.0.1:8000/

## Project layout

- `app/` - FastAPI application code
- `static/` - frontend (index.html + JS)
- `uploads/` - where uploaded files are saved
- `requirements.txt` - Python deps

## Notes

- BST is in-memory and will be lost on server restart. For persistence, we can add a small SQLite store.
- This is intentionally minimal.
