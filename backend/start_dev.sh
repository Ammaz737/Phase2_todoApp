#!/bin/bash
# Development server startup script

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting Todo API Development Server...${NC}"

# Check if virtual environment is activated
if [ -z "$VIRTUAL_ENV" ]; then
    echo -e "${YELLOW}Warning: Virtual environment not activated${NC}"
    echo "Run: source venv/bin/activate"
    exit 1
fi

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}Warning: .env file not found${NC}"
    echo "Copy .env.example to .env and configure it"
    exit 1
fi

# Start Uvicorn server with auto-reload
echo -e "${GREEN}Starting server on http://localhost:8000${NC}"
echo -e "${GREEN}API Docs: http://localhost:8000/docs${NC}"
echo -e "${GREEN}Health Check: http://localhost:8000/api/v1/health${NC}"
echo ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
