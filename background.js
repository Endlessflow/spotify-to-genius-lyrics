chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.url?.includes("spotify.com")) return;

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: getSongInfo,
  });
});

function getSongInfo() {
  function fromMediaSession() {
    const metadata = navigator.mediaSession?.metadata;
    if (!metadata?.title || !metadata?.artist) return null;
    return { songTitle: metadata.title, artistName: metadata.artist };
  }

  function fromDocumentTitle() {
    // Spotify title format: "Song (separator) Artist (separator) Spotify"
    // Separator varies by locale so we match any single character
    const match = document.title.match(/^(.+?)\s.\s(.+?)(?:\s.\s*Spotify\s*$|\s*$)/);
    if (!match) return null;
    return { songTitle: match[1].trim(), artistName: match[2].trim() };
  }

  function fromNowPlayingWidget() {
    const songEl = document.querySelector('[data-testid="context-item-link"]');
    const artistEl = document.querySelector('[data-testid="context-item-info-artist"]');
    if (!songEl?.innerText || !artistEl?.innerText) return null;
    return { songTitle: songEl.innerText.trim(), artistName: artistEl.innerText.trim() };
  }

  const strategies = [fromMediaSession, fromDocumentTitle, fromNowPlayingWidget];

  for (const strategy of strategies) {
    const result = strategy();
    if (result) {
      chrome.runtime.sendMessage(result);
      return;
    }
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (!message.songTitle || !message.artistName) return;

  const searchQuery = `${message.songTitle} ${message.artistName}`;
  const geniusSearchUrl = `https://genius.com/api/search/multi?per_page=5&q=${encodeURIComponent(searchQuery)}`;

  fetch(geniusSearchUrl)
    .then((response) => response.json())
    .then((data) => {
      const topHitSection = data.response.sections.find(
        (section) => section.type === "top_hit"
      );
      const songHit = topHitSection?.hits?.find((hit) => hit.type === "song");

      if (songHit) {
        chrome.tabs.create({ url: songHit.result.url });
      } else {
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon48.png",
          title: "No Lyrics Found",
          message: "Genius could not find lyrics for this song.",
        });
      }
    })
    .catch(() => {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "Error",
        message: "Failed to search for lyrics. Check your connection.",
      });
    });
});
