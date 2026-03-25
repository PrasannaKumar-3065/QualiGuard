#!/bin/bash
# QualiGuard QMS - Local Development Launcher
# Usage: ./start.sh
# Or on Windows: npx vite

echo "Starting QualiGuard QMS (frontend-only mode)..."
echo "Data is stored in your browser's localStorage."
echo "Open http://localhost:5173 in your browser."
echo ""
npx vite
