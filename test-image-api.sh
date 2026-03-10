#!/bin/bash

curl -X POST http://localhost:4000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A professional portrait of a person",
    "location": "New York",
    "ethnicity": "Asian",
    "language": "English"
  }' -s | jq '.' 2>&1 | head -50
