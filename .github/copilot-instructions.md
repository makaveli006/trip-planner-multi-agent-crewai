# Copilot Instructions

## Python Environment

- Always use the `uv` virtual environment located at `backend/.venv/` in the project root.
- Never use `pip install` directly. Always install Python packages with:

  ```
  uv add <package-name>
  ```

- To run Python commands, activate the venv first:
  - Windows: `backend\.venv\Scripts\activate`
  - Unix: `source backend/.venv/bin/activate`
- The backend working directory is `backend/`. Run all backend commands from there.
- The Python interpreter to use is `backend/.venv/Scripts/python` (Windows) or `backend/.venv/bin/python` (Unix).

## Package Management

- Do not suggest `pip`, `pip3`, `conda`, or `poetry` — this project uses `uv` exclusively.
- To add a runtime dependency: `uv add <package>`
- To add a dev-only dependency: `uv add --dev <package>`
- To sync the environment from `pyproject.toml`: `uv sync`
- Lock file is `backend/uv.lock` — do not edit it manually.

## Terminal

- Always use **Command Prompt (`cmd`)** for running terminal commands.
- Do not use PowerShell, WSL, or bash — use `cmd` exclusively.
- Activate the venv in cmd with: `backend\.venv\Scripts\activate`
