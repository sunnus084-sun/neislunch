# NEIS School Lunch Menu Web App

React + Vite based web application for searching school lunch menus using NEIS Open API.

## Project Setup

- Installed React, React-DOM, Vite, and Axios
- Configured Vite for React development
- Prepared Netlify deployment configuration

## Features

1. **Education Office Selection**: Choose from 17 Korean regional education offices
2. **School Search**: Search for schools using NEIS schoolInfo API
3. **Date Selection**: Pick a reference date to view weekly meal info
4. **Weekly Meal Display**: Shows lunch menus for Monday-Friday of selected week
5. **Error Handling**: Clear error messages for API failures, no results, etc.

## API Integration

- **schoolInfo API**: Search schools by name and office code
- **mealServiceDietInfo API**: Retrieve meal information for specific dates
- API Key: 3aeace82f952472ab2151a44cf0e736b
- Base URL: https://open.neis.go.kr/hub

## Development

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Deployment

Configured for Netlify deployment with automatic redirects to index.html for SPA routing.
