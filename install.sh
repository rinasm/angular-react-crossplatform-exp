#!/bin/bash

# Installation script for Angular-React MFE Architecture
# This script automates the installation process

echo "🚀 Installing Angular-React MFE Architecture"
echo ""

# Check for npm cache permission issues
echo "Checking npm cache permissions..."
if ! npm cache verify > /dev/null 2>&1; then
    echo "⚠️  Warning: npm cache may have permission issues"
    echo "If installation fails, run: sudo chown -R \$(whoami) ~/.npm"
    echo "See TROUBLESHOOTING.md for more details"
    echo ""
fi

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Install root dependencies
echo -e "${BLUE}[1/5] Installing root dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Root dependencies installed${NC}"
echo ""

# Step 2: Install and build shared package
echo -e "${BLUE}[2/5] Installing and building shared package...${NC}"
cd shared
npm install
npm run build
cd ..
echo -e "${GREEN}✓ Shared package built${NC}"
echo ""

# Step 3: Install Angular Host dependencies
echo -e "${BLUE}[3/5] Installing Angular Host dependencies...${NC}"
cd angular-host
npm install --legacy-peer-deps --force
cd ..
echo -e "${GREEN}✓ Angular Host dependencies installed${NC}"
echo ""

# Step 4: Install React MFE dependencies
echo -e "${BLUE}[4/5] Installing React MFE dependencies...${NC}"
cd react-mfe
npm install --force
cd ..
echo -e "${GREEN}✓ React MFE dependencies installed${NC}"
echo ""

# Step 5: Final check
echo -e "${BLUE}[5/5] Running final checks...${NC}"
if [ -d "shared/dist" ] && [ -d "angular-host/node_modules" ] && [ -d "react-mfe/node_modules" ]; then
    echo -e "${GREEN}✓ All packages installed successfully!${NC}"
else
    echo -e "${YELLOW}⚠ Warning: Some packages may not be installed correctly${NC}"
fi
echo ""

echo -e "${GREEN}🎉 Installation complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Start React MFE:  cd react-mfe && npm start"
echo "2. Start Angular:    cd angular-host && npm start"
echo "3. Open browser:     http://localhost:4200"
echo ""
echo "For more details, see QUICK_START.md"
