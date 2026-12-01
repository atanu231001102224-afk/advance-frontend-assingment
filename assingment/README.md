# Assignment Workspaces

This React dashboard contains individual workspaces for Assignments 3–13. Assignments 12 and 13 demonstrate Redux Toolkit in an e-commerce storefront and student attendance management system.

## Run the dashboard

From this directory:

```sh
npm install
npm run dev
```

## Assignment 9: Blog API

In a second terminal, start the JSON Server mock API:

```sh
npm run server
```

The blog workspace uses `http://localhost:3001/blogs`, and the initial collection is in `db.json`.

## API-key assignments

Assignment 4 requires an OpenWeatherMap API key, and Assignment 10 requires an OMDb API key. Enter a key in the relevant workspace to make API requests.

## Assignments 12–13

Both workspaces use the shared Redux Toolkit store, action analytics middleware, and local state persistence. Assignment 12 loads products from the Fake Store API; its simulated sign-in accepts any valid email address. Assignment 13 uses sample student records and simulates saving attendance asynchronously.

Run the state and async-flow tests with:

```sh
npm test
```
