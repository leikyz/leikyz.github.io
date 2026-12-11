# Tools

## build_routes.py

The home page is one page with clean addresses (`/about`, `/projects`, `/stack`, `/experience`, `/contact`).
GitHub Pages only serves files, so each address needs a copy of `index.html` in its own folder.

Run after every change to `index.html`:

    python _tools/build_routes.py

The git pre-commit hook runs it for you (see `_tools/pre-commit`).
