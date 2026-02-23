# Book Motivation Web App 📚

AI-powered web application to motivate middle and high school students to read.

## Features
- **AI Motivation**: Generates personalized book hooks and summaries using Google Gemini.
- **Modern UI**: Built with React, Tailwind CSS, and Framer Motion.
- **Security**: API Keys are handled strictly in session memory and never stored.

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express, Google Generative AI SDK

## Setup

### Prerequisites
- Node.js (v18+)
- Gemini API Key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   # Server
   cd server
   npm install

   # Client
   cd ../client
   npm install
   ```

3. Start the application:
   ```bash
   # Server (Terminal 1)
   cd server
   npm run dev

   # Client (Terminal 2)
   cd client
   npm run dev
   ```

4. Open `http://localhost:5173` and enter your Gemini API Key.

## License
MIT
