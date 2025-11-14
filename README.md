# Springwell Bank API

A secure banking API built with TypeScript, Express, and MySQL.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment files:

```bash
copy .env.example .env.development
copy .env.example .env.production
```

3. Configure your `.env.development` and `.env.production` files with your database and SMTP credentials.

4. Run the development server:

```bash
npm run dev
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to CommonJS in dist folder
- `npm start` - Run production server
- `npm run clean` - Remove build artifacts

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /api/v1` - API information

## Tech Stack

- TypeScript
- Express.js
- MySQL2
- bcrypt (password hashing)
- nodemailer (email notifications)
- cors (cross-origin resource sharing)
- morgan (logging)

## Project Structure

```
├── config/         # Configuration files
├── migrations/     # Database migrations
├── models/         # Database models
├── routes/         # API routes
├── src/           # Source files
│   └── server.ts  # Main server file
└── dist/          # Compiled JavaScript (generated)
```
