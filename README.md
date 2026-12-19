# Harmonia Guitars — Frontend

A web app for guitarists to build a weekly practice schedule around the songs, techniques and genres they want to learn.

Built with **React 19, React Router, Axios and jsPDF**. Data comes from the [Harmonia Guitars backend](https://github.com/scartisp/harmonia-guitars-backend), an Express and MongoDB REST API.

**Live site:** https://scartisp.github.io/harmonia-guitars-frontend

## Features

### Song library
- **Lists:** search results (while searching), top songs, new songs, one list per genre, and all songs.
- **Top songs need real reviews.** A song only counts as top with at least 3 reviews and an average of 8/10 or more. New songs start unrated (shown as `–`). The thresholds are in `src/utils/ratings.js`.
- **Search** by song name, artist, technique or genre. "All" searches everything; the pills narrow it down. **Must include** filters (technique, genre, artist) must all match.
- **Reviews:** rate a song 1-10 from its details dialog. The browser remembers what it already reviewed.
- **Add, edit and delete songs.** Edits send only the fields that changed. Covers are cropped to the card shape and uploaded as a 1200×760 JPEG.
- **YouTube playback** in the card, or a YouTube search link for stock songs without a video.

### Technique library
- Filter by difficulty, genre and type. Within a group any ticked box matches; every group with a tick has to match. Techniques used in "any" genre match every genre.

### Schedule library
- **Lists:** search results, top schedules, beginner, lead guitar, rhythm guitar, one per genre, new, and all.
- Same search and filters as the song library (schedule name, techniques, songs, genres, level).
- Clicking a schedule opens its own page (`#/scheduleLibrary/<id>`) with every day, song, technique and goal, its rating, a review control, **download PDF**, and **make it my schedule** (copies it into the schedule builder).
- **Add Schedule** opens the schedule builder with public switched on.

### Schedule builder (new schedule)
- Title, description, cover image, level and focus.
- Pick practice days in the week; open a day to see and edit what's on it. The **+** opens a picker to search songs and techniques. A song brings its techniques along, indented under it and without their own time.
- Change times with the steppers (5-minute steps), remove items, drag to reorder.
- Goals with a title and a target date.
- **Public** publishes the schedule to the library a few seconds after the last change, and right away when you leave the page or close the tab. Turning it off unpublishes it.
- **Clear schedule** empties it and removes the published copy.
- **Download PDF** saves a printable copy to your downloads.
- There are no accounts: the schedule is kept in this browser (localStorage), along with the token that lets this browser keep editing or unpublishing it.

## Running locally

Requires Node.js 20+.

```bash
npm install
npm start
```

The app opens at `http://localhost:3000` and uses the deployed API. To use a local backend instead, create `.env.development.local` containing:

```
REACT_APP_API_URL=http://localhost:3002
```

then start the backend (`npm run dev:memory` in the backend runs it with stock data and no database).

To deploy to GitHub Pages: `npm run deploy`.

## Project structure

```
src/pages/        one component per route (Home, SongLibrary, TechniqueLibrary, ScheduleLibrary,
                  ScheduleDetail, NewSchedule and its draft/publishing hook)
src/components/   components grouped by page, plus shared/ (modal, search, ratings, list container, button)
src/utils/        search, ratings, schedule helpers, PDF export, image cropping, YouTube link parser
src/config.js     API base URL and image URL helper
```

## Roadmap

- [x] Song library connected to the API: create, read, update, delete
- [x] Working search and filters
- [x] Song and schedule reviews
- [x] Technique library loaded from the API
- [x] Practice schedule builder with publishing and PDF export
- [ ] User accounts
- [ ] Component tests with React Testing Library
