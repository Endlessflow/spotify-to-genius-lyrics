# Spotify to Genius Lyrics

Because song lyrics should always be one click away.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=googlechrome&logoColor=white)

## The Problem
*You're listening to a song on Spotify's web client.*<br>
*You want the lyrics.*<br>
*Oops... you don't have Spotify Premium.*<br>
*Resigned, you open a new tab, type the song name, find the Genius page, click it.*<br>
*Every. Single. Time.*

This extension does it all in one click.


## How It Works

Click the extension icon while on Spotify. It grabs the currently playing song and opens the Genius lyrics page in a new tab.

![Demo](demo.gif)

Under the hood, song detection uses a 3-level fallback strategy to try and stay resilient against Spotify UI changes:

1. **MediaSession API** gets the song info using browser standard, structured metadata and doesn't depend on Spotify's DOM at all
2. **Document title parsing** relies on parsing the browser tab title for information. 
3. **DOM test attributes** relies on Spotify's `data-testid` selectors for the now-playing widget

The first strategy that returns a result wins. That's it. Simple.

## Setup

1. Clone this repo
2. Open `chrome://extensions` and enable **Developer mode**
3. Click **Load unpacked** and select the project folder
4. Navigate to [Spotify Web Player](https://open.spotify.com), play a song, click the extension icon