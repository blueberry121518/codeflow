# CodeFlow

Visualize your code logic as a hierarchical tree map using GPT-5.1 and React Flow.

## Features

- Upload code files (.ts, .js, .py, .rs)
- GPT-5.1 powered code analysis with high reasoning effort
- Interactive hierarchical flow visualization
- Full-page React Flow canvas
- Automatic validation and error fixing using GPT-5.1

## Setup

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

3. Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:

```
OPENAI_API_KEY=your_actual_api_key_here
```

**Note:** This application uses GPT-5.1 exclusively. Ensure your OpenAI API key has access to GPT-5.1.

## Running the Application

### Start the Backend (Port 8000)

```bash
cd backend
npm run dev
```

### Start the Frontend (Port 3000)

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Upload a code file using the drag-and-drop interface or browse button
2. Wait for GPT-5.1 to analyze your code
3. View the hierarchical flow graph showing the logic structure
4. Use the controls to zoom, pan, and navigate the graph

## Project Structure

```
codeflow/
├── frontend/          # React + Tailwind CSS
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.tsx
│   │   │   ├── LoadingScreen.tsx
│   │   │   └── FlowCanvas.tsx
│   │   ├── App.tsx
│   │   └── types.ts
│   └── package.json
├── backend/           # Express + TypeScript
│   ├── src/
│   │   ├── services/
│   │   │   ├── codeAnalyzer.ts
│   │   │   └── flowValidator.ts
│   │   ├── index.ts
│   │   └── types.ts
│   └── package.json
└── .env.example
```

## Technologies

- **Frontend**: React, TypeScript, Tailwind CSS, React Flow, Dagre
- **Backend**: Express, TypeScript, OpenAI API
- **AI**: GPT-5.1 (via OpenAI API)

