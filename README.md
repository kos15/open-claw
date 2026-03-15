# open-claw

A lightweight AI agent that accepts natural language queries and executes shell commands on your machine to fulfill them. Built with Express.js and OpenAI's GPT-4.1 using structured outputs.

## How It Works

1. Send a message to the REST API
2. The agent uses GPT-4.1 to plan the necessary steps
3. Commands are executed on your machine via the `executeCommand` tool
4. The agent loops until it reaches a final answer, then returns the full conversation history

```
POST /message  →  Agent plans  →  Executes commands  →  Returns result
```

## Tech Stack

- **Express.js** — REST API server
- **OpenAI SDK** — GPT-4.1 with structured outputs
- **Zod** — Schema validation for AI response parsing
- **Node.js ESM** — ES Modules throughout

## Getting Started

### Prerequisites

- Node.js v20+
- An OpenAI API key

### Installation

```bash
git clone https://github.com/your-username/open-claw.git
cd open-claw
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=8000  # optional, defaults to 8000
```

### Run

```bash
node index.js
```

The server starts on `http://localhost:8000`.

## Usage

Send a `POST` request to `/message` with a JSON body:

```bash
curl -X POST http://localhost:8000/message \
  -H "Content-Type: application/json" \
  -d '{"message": "List all files in my home directory"}'
```

**Response** — the full conversation history between the user and the agent, including any tool calls made along the way.

## Project Structure

```
open-claw/
├── index.js        # Express server, /message endpoint
├── agent.js        # AI agent loop, tool definitions, Zod schemas
├── package.json
└── .env            # API keys (not committed)
```

## Security Notice

This agent can execute **arbitrary shell commands** on your machine based on AI-generated decisions. Run it only in trusted environments and never expose it to the public internet without proper authentication and sandboxing.

## License

MIT
