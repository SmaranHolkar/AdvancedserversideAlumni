# Alumni Influencers Architecture - Coursework 1 & 2

This repository encompasses a unified microservices-based web application fulfilling all assignments for **6COSC022W Coursework 1 & 2**. 
Built strictly with Express.js and SQLite, the platform provides an orchestrated "Alumni Influencing Platform" delivering robust intelligence via a decentralized ecosystem.

## Architectural Separation

The system consists of three entirely uncoupled microservices:

1. **Authentication Service (Port 3000)**: Serves as the identity provider and database layer for all API Keys. It performs deep cryptographic hashing via `crypto` and `bcrypt` while independently enforcing JWT & usage tracking.
2. **Alumni Service (Port 3002)**: The core user-facing RESTful API handling dynamic profile creation, bids, and degree parsing. It exposes secure endpoints gated underneath strict API permissions.
3. **Analytics Dashboard Service (Port 5001)**: Dedicated Business Intelligence front-end containing comprehensive dynamic metrics (8 charts rendered via Chart.js). It performs real-time queries against the Alumni Service via server-to-server validated tokens.

## Coursework 2 Highlights
- **Dashboard Data Visualization**: Contains 8 distinct analytical chart variations (Radar, Scatter, Horizontal Bar, Polar Area, Pie, Bar, Doughnut, Line) analyzing emerging technologies and retention flows dynamically fetched from API.
- **Export capabilities**: Support for seamless export-to-CSV alongside local `.png` graphic saving logic directly parsed via canvas contexts.
- **Security Posture**: 
    - Full Helmet.js protection deployed uniformly. Express-Rate-Limit throttles spam requests.
    - Deep Input Sanitization against unescaped XML/HTML strings.
    - Password Resets built out supporting secure Token invalidations.
    - Cryptographically protected API key scoping isolating AR applications from Analytics applications.

## Setup Requirements

1. **Prerequisites**: Node.js v22.x
2. Clone repository and run `npm install` inside each of the following nested roots:
   - `alumniservice/`
   - `analyticsservice/`
   - `authenticationservice/`
3. Launch each microservice individually (preferably inside disjoint terminal instances):
   ```bash
   cd authenticationservice && node index.js
   cd ../alumniservice && node index.js
   cd ../analyticsservice && node index.js
   ```

## Environment Configuration
See `.env.example` at the root directory for mapping configurations to safely boot microservices independently.
