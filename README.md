# Farm Assistance Management System — Backend

A RESTful API for the Farm Assistance Management System, developed as an academic project using NestJS, TypeScript, Prisma ORM, and PostgreSQL.

The backend manages users, farmers, assistance programs, assistance requests, inventory, distributions, feedback, audit logs, and reports.

## Technologies

- **Backend:** NestJS 12, Node.js, TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma 7
- **Authentication:** JWT, Passport
- **Validation:** class-validator, class-transformer
- **Testing:** Jest, Supertest
- **Package Manager:** npm

## Main Features

- User authentication and authorization
- Role- and permission-based access control
- Farmer and barangay management
- Assistance program management
- Assistance request processing and tracking
- Supply item and supplier management
- Inventory and stock movement monitoring
- Distribution and distribution item management
- Feedback and cancellation policy management
- Audit logs and reports
- Eligibility management

## Project Structure

```text
farm-assistance-api/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── auth/
│   ├── users/
│   ├── farmers/
│   ├── barangays/
│   ├── assistance-programs/
│   ├── assistance-requests/
│   ├── request-items/
│   ├── supply-items/
│   ├── suppliers/
│   ├── stock-movements/
│   ├── distributions/
│   ├── distribution-items/
│   ├── feedback/
│   ├── cancellation-policies/
│   ├── audit-logs/
│   ├── reports/
│   ├── eligibility/
│   └── prisma/
├── test/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Local Setup

### 1. Requirements

- Node.js
- npm
- PostgreSQL

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Update the database connection string and JWT secret with your local configuration.

### 4. Generate Prisma Client

```bash
npx prisma generate --config prisma7.config.ts
```

### 5. Apply database migrations

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

### 6. Start the development server

```bash
npm run start:dev
```

The API runs locally at:

`http://localhost:3000/api`

## Available Scripts

| Command | Description |
|---|---|
| `npm run start:dev` | Start in development mode |
| `npm run start` | Start the application |
| `npm run build` | Build the project |
| `npm run start:prod` | Run the compiled application |
| `npm run lint` | Check code quality |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Generate test coverage |


## Project Scope

This project is intended for local development, academic demonstration, and evaluation. It is not configured as a public production deployment.

## License

This project is an academic project. All rights reserved by the project authors.