# DSAA

## AlgoExplain

**Understand Every DSA Problem.**

Paste a problem, choose a language, and compare how different algorithms handle the same input. Each lesson explains the intuition, correctness argument, steps, implementation, individual code lines, dry run, time and space costs, and boundary cases. Approaches vary by problem. The tutor is instructed to justify optimality and skip artificial intermediate solutions.

### Run locally

Use Node.js 22.14+ or 24 with npm. From the repository root, run

```sh
npm ci
cp .env.example .env
```

Set the server variables in `.env` and run `npm run dev`. Open the Vite URL, usually http://localhost:5173. The development server proxies `/api` to Express.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Required for generation. Use an OpenAI Platform key with billing and model access. |
| `OPENAI_MODEL` | Defaults to `gpt-4.1`. Choose a Chat Completions model supporting strict JSON schema outputs and a 16,000-token completion budget. |
| `TAVILY_API_KEY` | Optional. Enables research via Tavily Search when the analyzer identifies a knowledge gap. |
| `PORT` | Express port, default 3001. |

Restart the server after changing configuration. Keep credentials out of Git, client code, and all `VITE_` variables. The editor works without a key, but generation returns a configuration error until OpenAI is configured. Example chips only fill the editor.

### Deploy on Vercel

Import the DSAA repository and use the repository root as the project root. The checked-in Vercel config builds the Vite frontend into `dist/client` and maps `/api/health` and `/api/solutions` to Node.js functions. Add `OPENAI_API_KEY` and, if you want web research, `TAVILY_API_KEY` in the Vercel project’s environment settings for the environments you deploy. Deploy from `main`, then open the homepage and check that `/api/health` returns `{"ok":true}`.

### Standalone Node hosting

Run `npm ci`, `npm run build`, then `npm start` in the repository root. Express serves the built React app and API together. Use a Node host with outbound HTTPS and an upstream request timeout above 225 seconds. A static-only host cannot run the API. Check server availability at `GET /api/health`. This endpoint does not check provider access.

### Request lifecycle

1. `POST /api/solutions` accepts JSON with `problem` (5–12,000 characters), optional `context` (up to 1,500), `language` (C++, Python, Java, JavaScript) and `research` (boolean, default true).
2. Express applies body limits and per-IP rate limiting. Zod checks the request. The first OpenAI call identifies inputs, outputs, assumptions, constraints, expected complexity and edge cases. Ambiguous requests can return a clarification.
3. If enabled and useful, Tavily receives a short model-generated search query. Only HTTPS results from selected educational and problem sites are forwarded. A failed lookup falls back to the supplied statement. References list the sources provided to the generator.
4. The second OpenAI call produces a structured lesson. The server checks approach ordering, required fields, code-line pairing, duplicates and complexity notation. Invalid structured outputs can be retried once per stage. Validation does not prove correctness. The server never runs generated code and always marks it unverified.
5. The client renders tabs, KaTeX math and Prism highlighting. Use Ctrl/⌘ + Enter to submit and arrow keys to switch focused tabs. The ten most recent lessons live only in page memory.

### Privacy and cost

Problem text and context are sent to OpenAI. Leave out private data. Disable web search to prevent third-party search queries. Calls can incur charges even when a client cancels. The server sets `store: false` on model requests. Review provider retention terms before using sensitive data.

The API allows ten requests per minute per IP per process. For a public deployment, configure provider spend limits, configure trusted proxies to match your hosting topology, and use shared rate limiting across replicas. An open endpoint can consume your API budget.

### Tests

| Command | Coverage |
| --- | --- |
| `npm test` | Schema and HTTP validation, conditional search, filtering, retries, rate limits, and a reviewed C++ binary search fixture compiled and run when g++ is installed. |
| `npm run test:browser` | Run after a build and `npx playwright install chromium`, or set `CHROMIUM_PATH` to a Chromium executable. Covers the editor, errors, cancellation and lesson rendering on desktop and mobile. |
| `npm run test:live` | Paid provider integration suite. Requires the OpenAI key. Sends all seven examples through the real pipeline and reports the returned methods and complexities. |
| `CHECK_CPP=1 npm run test:live` | Also syntax-checks each generated C++17 implementation with g++. Use a disposable, isolated environment for untrusted compiler input. No generated programs are executed. |

The seven inputs cover Two Sum, Maximum Subarray, Binary Search, reversing a linked list, binary tree depth, unweighted shortest paths and coin change. Offline tests isolate provider responses and UI data in the tests directory. They do not establish live model quality. Review generated lessons against the exact problem constraints and run independent tests in a sandbox before relying on any implementation.

### Project layout

- `src/` contains the React pages, components, state hooks, example inputs and HTTP client.
- `server/` contains Express routes, controllers, configuration, error handling, model prompts, retrieval and response checks.
- `shared/contracts.ts` defines the types and schemas at the API boundary.
- `tests/` separates offline checks from paid integration tests.
