#!/bin/bash

echo "Starting Book Exchange Website..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "MongoDB is not running. Please start MongoDB first:"
    echo "  - For local installation: sudo systemctl start mongod"
    echo "  - For macOS with Homebrew: brew services start mongodb-community"
    echo "  - Or start MongoDB manually: mongod"
    echo ""
    echo "Alternatively, you can use MongoDB Atlas (cloud) and update the connection string in server.js"
    exit 1
fi

echo "MongoDB is running. Starting the application..."
npm start