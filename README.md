# 🔍 GitHub Repository Finder

A dynamic React & TypeScript application built to search, filter, and inspect GitHub repositories in real time using the GitHub REST API. 

This project served as my primary milestone for transitioning complex application state away from scattered `useState` hooks to a centralized `useReducer` architecture.

---

## ✨ Features

- **Real-Time Debounced Search:** Prevents unnecessary API calls by debouncing user input by 1000ms.
- **Language Filtering:** Quick-toggle filtering specifically for TypeScript repositories.
- **Client-Side Sorting:** Instantly sort fetched results by **Stars** or **Forks** without re-fetching from the server.
- **Client-Side Pagination:** Smooth multi-page navigation breaking results into chunks of 10 items per page with active state styling.
- **Request Cancellation:** Built-in `AbortController` support to cancel pending network requests if query params change rapidly.
- **Skeleton UI & Empty States:** Clean placeholder state before queries and loading indicators during fetching.
- **Secure Token Handling:** Configured with environment variables to securely handle personal GitHub API access tokens.

---

## 🛠️ Key Takeaways & Technical Growth

This project marks my first complete application using the `useReducer` hook. Here is what I learned and improved during development:

### 1. Replacing Multiple `useState` Hooks with `useReducer`
Before refactoring, state management required managing separate state variables (`isLoading`, `data`, `error`, `filterTS`, `sortBy`, `query`, `currentPage`). Managing these individually created race conditions and tedious state synchronization.

By moving to a centralized reducer, all state transitions live inside a single state object updated predictably via dispatched actions:

```typescript
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null, data: null };
    case "FETCH_SUCCESS":
      return { ...state, isLoading: false, data: action.payload };
    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}
```

### 2. Client-Side Pagination & Edge Case Handling
Implemented client-side pagination from scratch using useMemo to slice sorted items into pages
````typescript
const totalItemsPerPage = 10;
const paginatedRepos = useMemo(() => {
  const startIndex = (state.currentPage - 1) * totalItemsPerPage;
  const endIndex = startIndex + totalItemsPerPage;
  return sortedItems.slice(startIndex, endIndex);
}, [sortedItems, state.currentPage]);
````
Lesson Learned: Discovered that whenever a user types a new query or changes a filter, the current page must be explicitly reset to Page 1, otherwise the app can get stuck requesting a non-existent higher page on a smaller dataset.

### 3. Understanding Dispatch, Actions, and Payloads
Gained hands-on experience structuring strongly-typed explicit actions:

- Actions & Types: Defining string constants for event types (FETCH_SUCCESS, SET_FILTER).

- Payloads: Attaching dynamic values to update state cleanly across form events and pagination clicks.
  
### 4. Hiding API Keys with Environment Variables
Learned the importance of keeping API credentials out of source control by creating a local `.env` file for GitHub Personal Access Tokens and ensuring it remains inside .gitignore.  

## 🚀 Getting Started
### Prerequisites
Make sure you have Node.js installed on your machine.
### Installation
 1. Clone the repository:
```Bash
git clone [https://github.com/your-username/github-repo-finder.git](https://github.com/your-username/github-repo-finder.git)
cd github-repo-finder
```
 2. Install dependencies:
```bash
npm install
```
3. Configure Environment Variables:
 Create a `.env` file in the root directory and add your GitHub Personal Access Token:
````
VITE_GITHUB_TOKEN=your_personal_access_token_here
````
4. Start the development server:
```Bash
npm run dev
```

