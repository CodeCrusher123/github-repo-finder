# GitHub Repository Finder

A repository search tool built to practice `useReducer` for managing complex, interdependent state — search, filtering, sorting, and pagination all driven from a single reducer.

🔗 **Live Demo:** [github-repo-finder-dun.vercel.app](https://github-repo-finder-dun.vercel.app/)

📦 **Repo:** [github-repo-finder](https://github.com/CodeCrusher123/github-repo-finder)

![First Mount](./public//First_Mount.png)
![Loading screen](./public/Loading_Screen.png)
![Repository cards display](./public/Repo_Cards.png)
![Proper page numbers](./public/Pagination.png)

---

## What It Does

Search any GitHub repository by keyword, filter results to TypeScript-only, sort by stars or forks, and page through results — all with a debounced search so the GitHub API isn't hammered on every keystroke.

## Why I Built This

I'd used multiple `useState` calls on earlier projects to manage similar things — loading state, error state, fetched data, filters — and it always got messy fast, especially when several pieces of state needed to update together in response to one action. Once I learned `useReducer`, I rebuilt this project from an earlier version specifically to put that knowledge to use: one reducer, one source of truth, and every state transition (`FETCH_START`, `FETCH_SUCCESS`, `SET_FILTER`, `SORT_BY`, etc.) explicit and traceable in one place.

I deliberately kept `debouncedQuery` as a separate `useState` rather than folding it into the reducer. It's a simple, isolated piece of UI state, and I wanted to stay comfortable with `useState` where it was the right tool rather than force everything into the reducer just because I'd learned something new.

## Key Features

- 🔍 **Debounced search** — waits 1 second after typing stops before hitting the API, so partial queries don't trigger unnecessary requests
- ⏎ **Instant search on Enter** — if you know what you want, you don't have to wait for the debounce timer
- 🧵 **TypeScript filter** — narrow results to TypeScript repos only
- 📊 **Sort by stars or forks**
- 📄 **Pagination** — 10 results per page, resets to page 1 automatically on every new search or filter change
- ⏳ **Skeleton loading states** — for both the initial empty state and active fetches
- 🚫 **Request cancellation** — in-flight requests are aborted if a new search fires before the old one resolves, preventing race conditions

## Tech Stack

- React + TypeScript
- Vite (`create vite@latest`)
- `useReducer`, `useState`, `useEffect`, `useMemo`, `useRef`
- Vercel Serverless Function (API proxy)
- GitHub REST API

## Architecture Note: The API Proxy

The app doesn't call the GitHub API directly from the browser. I originally built a small local proxy server so I could keep my personal GitHub token in a `.env` file while running the app locally with Vite. When I moved to deploying on Vercel, I rebuilt that proxy as a Vercel serverless function, so the token stays server-side and is never exposed in the client bundle. I generated my own GitHub token specifically to get a higher rate limit, since GitHub's unauthenticated search API is limited to very few requests per minute.

## Challenges I Ran Into

**The Enter-key vs. debounce conflict.** I wanted two things to be true at once: typing should auto-search after a pause, but pressing Enter should search immediately without waiting. Getting `handleKeyDown` and the debounce `useEffect` to cooperate without stepping on each other was trickier than expected — I solved it with `useRef` to hold the timer ID, so I could clear the pending debounce timeout the moment Enter was pressed, learned from a previous project and applied here.

**Resetting pagination correctly.** This was my first real project involving pagination, and making sure `currentPage` reliably reset to `1` whenever a new search or filter was applied — and _only_ then, not on every render — took some real trial and error before it clicked.

**Avoiding stale/overlapping requests.** Using `AbortController` to cancel in-flight fetches when a new one starts, so a slow earlier response can't overwrite a newer one.

## What's Next

I'm currently moving on to `useContext` and building custom hooks to get more comfortable with sharing state across a component tree without prop-drilling. After that, I'm heading into Next.js, and plan to bring in Zustand once I'm dealing with more complex, app-wide state than `useContext` comfortably handles.

## Running Locally

```bash
git clone <https://github.com/CodeCrusher123/github-repo-finder>
cd <github-repo-finder>
npm install
npm run dev
```

You'll need a GitHub personal access token to avoid hitting rate limits. Add it to a `.env` file:

```
GITHUB_TOKEN=your_token_here
```

---

_Part of my journey learning React — from `useState` sprawl to `useReducer`, and next: `useContext`, custom hooks, and Next.js with Zustand._

## Author

**Nilakesh Barman**

[GitHub](https://github.com/CodeCrusher123)

## Credits

- [GitHub REST API](https://docs.github.com/en/rest) — repository search data
