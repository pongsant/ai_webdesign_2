# Longplay

A responsive, build-free vinyl collection website made with HTML, CSS, and JavaScript. Includes Mac Miller, Frank Ocean, Daniel Caesar, The Weeknd, Sade, and The Marías.

## Run locally

From this directory:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Use a web server rather than opening `index.html` directly, because the album catalog loads from JSON.

## Deploy to GitHub Pages

1. Push these files to your GitHub repository, preserving the `assets` folder.
2. In **Settings → Pages**, choose **Deploy from a branch**.
3. Select your branch and **/ (root)**, then save.

No installation, build command, API keys, or server backend required. All application and media URLs are relative, so repository subpaths work. `.nojekyll` is included.

## Before and after

The untouched original site is in `before/`, including its assets and tests. Open `/before/` on the same local server to compare it with `/`.

## Audio and local files

All 77 tracks have remote Apple preview URLs. The six included `assets/demo-1.wav` through `demo-6.wav` files are valid 30-second original instrumental demos, used only when a track has neither a preview nor supplied audio. They are not artist recordings. No songs were downloaded during this update.

Select a song, then use **Add audio for this song** to attach a file you own or have permission to use. It stays in your browser for this session, follows that song when you navigate, and is not uploaded. Reopening the page requires choosing the file again. Unsupported or missing audio shows a recovery message.

For permanent local audio, place your file in `assets/audio/` and add an `audio` property to the song in **albums-data.js**, which is the catalog loaded by the page:

```json
"audio": "assets/audio/your-recording.mp3"
```

Keep the corresponding entry in `albums.json` in sync (it is the fallback catalog). Supplied audio takes priority over the remote preview. The timeline uses the file's actual duration; tracklist durations describe the original releases. Album switching preserves playback state, and next/previous and automatic advancement wrap within the album.

## Content sources

Album titles, artist names, release years, genres, tracklists, durations, and artwork were retrieved from Apple's public iTunes catalog. Each album has a link to its original Apple Music listing; source URLs are stored in `albums.json`. Album descriptions are original editorial text. Artwork belongs to its respective owners and is not covered by the demo audio permission.

Daniel Caesar's Freudian catalog source: https://music.apple.com/us/album/freudian/1799080774

Google Fonts supplies DM Sans and Manrope when available; system sans-serif fallbacks work offline. Album covers and demo clips are local files; song previews require an internet connection.

## Verification

Behavioral checks in `tests/player.test.js` exercise album switching, track selection, play/pause state and animation class, previous/next wrapping, seeking, volume, mute restoration, automatic advancement, and preserving pause state. The tests use a lightweight DOM/audio mock; real browser rendering and audio output require a browser check.

On macOS with JavaScriptCore installed:

```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/player.test.js
```

The control tests pass, including local-file replacement, selection state, and unavailable-audio recovery. Local assets were checked. Browser access was unavailable during this update, so desktop/mobile rendering and audible playback could not be verified. Remote preview HEAD checks were blocked by DNS restrictions; their availability is unverified.
