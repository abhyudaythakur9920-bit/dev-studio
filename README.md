# DevStudio Pro

DevStudio Pro is a responsive developer workspace built with React and Vite. It combines a resume builder, project portfolio, and dynamic form builder in one single-page application.

## Live Application

The project is deployed on Vercel.

**Vercel URL:** Add your deployed URL here.

## Features

### Resume Builder

- Create and edit resume information
- Switch between multiple resume themes
- Add and remove projects
- Load predefined resume profiles
- Sync profile and repository data from GitHub
- Generate sample profile data using RandomUser
- Save resume data in browser LocalStorage
- Export resume data as JSON
- Print or save the resume as a PDF

### Portfolio

- Display project cards
- Search projects by title, description, or technology
- Filter projects by category
- Navigate through paginated results
- Add and delete projects
- Persist portfolio data in LocalStorage
- Fetch GitHub profiles and repositories using the official GitHub REST API
- Import repositories as portfolio projects
- View project details through dynamic routes

### Form Builder

- Choose from predefined form templates
- Add, edit, reorder, and remove form fields
- Support text, email, telephone, URL, number, textarea, select, checkbox, date, and rating fields
- Validate required fields
- Preview forms in desktop and mobile layouts
- Submit responses and store them in LocalStorage
- Search and analyze submitted responses
- Import form schemas from JSON
- Export collected responses as JSON
- Share a public form URL

## Technologies Used

- React 19
- Vite 8
- React Router
- JavaScript ES6+
- HTML5
- CSS3
- Flexbox and CSS Grid
- Fetch API
- LocalStorage
- Vitest
- React Testing Library
- Jest DOM
- jsdom
- Oxlint

## Project Structure

```text
dev-studio/
|-- public/
|-- src/
|   |-- __tests__/
|   |   |-- integration.test.jsx
|   |   |-- ui.test.jsx
|   |   `-- unit.test.jsx
|   |-- assets/
|   |-- components/
|   |   |-- FormBuilder.jsx
|   |   |-- Home.jsx
|   |   |-- Navbar.jsx
|   |   |-- Portfolio.jsx
|   `-- ResumeBuilder.jsx
|   |-- hooks/
|   |   `-- useLocalStorage.js
|   |-- App.css
|   |-- App.jsx
|   |-- index.css
|   |-- main.jsx
|   `-- setupTests.js
|-- index.html
|-- package.json
|-- vite.config.js
`-- README.md
```

1. Clone the repository:

```bash
git clone https://github.com/abhyudaythakur9920-bit/dev-studio.git
```

2. Open the project directory:

```bash
cd dev-studio
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed by Vite.

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build locally |
| `npm test` | Runs all automated tests |
| `npm run lint` | Checks the source code with Oxlint |

## Testing

The project contains unit, integration, and UI tests.

### Unit Tests

- Tests the custom `useLocalStorage` hook
- Tests navbar rendering and navigation links

### Integration Tests

- Tests lazy loading and application routing
- Tests portfolio filtering and project creation
- Tests GitHub API integration
- Tests API error handling

### UI Tests

- Tests Home page tab interaction
- Tests resume presets, themes, and API validation
- Tests form respondent mode and the share dialog

Run the complete test suite:

```bash
npm test
```

## Architecture

- `App.jsx` manages application-level routes and lazy-loaded pages.
- `Navbar.jsx` provides navigation and print access.
- `Home.jsx` presents the project overview and feature summary.
- `ResumeBuilder.jsx` manages resume editing, API synchronization, and PDF printing.
- `Portfolio.jsx` manages project filtering, pagination, CRUD operations, and GitHub integration.
- `FormBuilder.jsx` manages form schema creation, validation, responses, and JSON import/export.
- `useLocalStorage.js` provides reusable browser storage state.
## Routing

| Route | Page |
|---|---|
| `/` | Project overview |
| `/resume` | Resume Builder |
| `/portfolio` | Portfolio |
| `/portfolio/:id` | Individual portfolio project |
| `/forms` | Form Builder |
| `*` | Not Found page |

## REST API Integration

The application uses GitHub's official REST API (`api.github.com`) to retrieve public user, organization, and repository information. Unauthenticated requests are subject to GitHub's public API rate limit. The Resume Builder also uses the RandomUser API to generate sample identity data.

The application handles:

- Loading states
- Successful responses
- Invalid input
- Missing users
- Network errors
- Empty repository responses

## Performance

- Lazy-loaded route components
- Manual vendor chunk separation
- Memoized components
- `useMemo` for expensive filtering and analytics
- `useCallback` for stable event handlers
- Debounced portfolio search
- Lazy-loaded images

## Deployment

The project is configured for deployment on Vercel using the standard Vite build command.

```text
Build command: npm run build
Output directory: dist
```

For React Router to work on direct URLs, Vercel should rewrite all routes to `index.html`.

Recommended Vercel settings:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

## Browser Storage

The application stores the following data in LocalStorage:

- Resume details
- Portfolio projects
- Form responses

No backend database is required for the current implementation.

## Future Improvements

- Add authentication
- Add a backend database
- Add real AI-based form generation
- Add automated deployment through GitHub Actions
- Add more test coverage
- Add a global state management solution

## Author

**Abhyuday Thakur**

GitHub: [abhyudaythakur9920-bit](https://github.com/abhyudaythakur9920-bit)
