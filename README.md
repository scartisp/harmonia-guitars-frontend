# Harmonia Guitars — Frontend

A web app for guitarists to build a weekly practice schedule around the songs, techniques and genres they want to learn.

Built with **React 19, React Router and Axios**. Data comes from the [Harmonia Guitars backend](https://github.com/scartisp/harmonia-guitars-backend), an Express and MongoDB REST API.

**Live site:** https://scartisp.github.io/harmonia-guitars-frontend

> **Status: in progress.** The **Song Library** is fully connected to the backend. The Technique Library and the practice-schedule pages are currently static designs that will be wired up next (see [Roadmap](#roadmap)).

## Features

### Working
- **Song library.** Songs are loaded from the API and shown as cards with genre, rating and techniques.
- **Add, edit and delete songs** through modal dialogs. Image uploads show a preview before saving.
- **Edits send only changed fields.** The edit form compares against the original song and sends a `PATCH` with just the differences.
- **Technique picker.** Pick up to 5 techniques from the server's list; each can be removed again.
- **YouTube playback.** Links are checked in the browser (watch, `youtu.be`, Shorts, embed and live formats) before submitting, and songs play in an embedded player.

### Designed, not yet connected
- Technique library with filters
- Schedule library and the weekly schedule builder (days, timed songs and techniques, goals)
- Search bar and filter pills

## Running locally

Requires Node.js 20+.

```bash
npm install
npm start
```

The app opens at `http://localhost:3000`. To use a local backend instead of the deployed one, set `API_BASE_URL` to `LOCAL_API` in `src/config.js` and start the backend on port 3002.

To deploy to GitHub Pages: `npm run deploy`.

## Project structure

```
src/pages/        one component per route (Home, SongLibrary, TechniqueLibrary, ScheduleLibrary, NewSchedule)
src/components/   components grouped by page, plus shared/ (search, modal, list container, button)
src/utils/        helpers (YouTube link parser)
src/config.js     API base URL
```

## Roadmap

- [x] Song library connected to the API: create, read, update, delete
- [ ] Working search and filters
- [ ] Technique library loaded from the API
- [ ] Practice schedule builder: add songs and techniques to days, set times and goals
- [ ] User accounts
- [ ] Component tests with React Testing Library
