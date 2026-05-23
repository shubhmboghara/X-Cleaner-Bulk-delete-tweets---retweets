// X Cleaner - Content Script \(Dual Mode: Tweets + Retweets with Ghost Retweet Handling)

console.log('x-cleaner: content script loaded on', window.location.href);

let stopRequested = false;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function randomDelay(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return sleep(delay);
}

function sendProgress(deleted, skipped, scanned, status) {
  try { chrome.runtime.sendMessage({ type: 'PROGRESS', deleted, skipped, scanned, status }); } catch(e){}
}

function sendDone(deleted, skipped, scanned, status) {
  try { chrome.runtime.sendMessage({ type: 'DONE', deleted, skipped, scanned, status }); } catch(e){}
}

function sendError(status) {
  try { chrome.runtime.sendMessage({ type: 'ERROR', status }); } catch(e){}
}

function parseTweetDate(article) {
  const timeEl = article.querySelector('time');
  if (!timeEl) return null;
  const dt = timeEl.getAttribute('datetime');
  if (!dt) return null;
  return new Date(dt);
}

// ============ RETWEET DELETION FUNCTIONS ============

async function handleNormalRetweet(article, delay) {
  try {
    const unretweetBtn = article.querySelector('[data-testid="unretweet"]');
    if (!unretweetBtn) return false;

    unretweetBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(300);
    unretweetBtn.click();
    await sleep(800);

    const confirmBtn = document.querySelector('[data-testid="unretweetConfirm"]');
    if (confirmBtn) {
      confirmBtn.click();
      await sleep(delay);
      return true;
    }

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(500);
    return !article.querySelector('[data-testid="unretweet"]');
  } catch (e) {
    return false;
  }
}

async function handleGhostRetweet(article, delay) {
  try {
    const retweetBtn = article.querySelector('[data-testid="retweet"]');
    if (!retweetBtn) return false;

    retweetBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(300);
    retweetBtn.click();
    await sleep(800);

    const retweetConfirm = document.querySelector('[data-testid="retweetConfirm"]');
    if (retweetConfirm) {
      retweetConfirm.click();
      await sleep(2000); // Critical: wait for X backend to sync

      const unretweetBtn = article.querySelector('[data-testid="unretweet"]');
      if (unretweetBtn) {
        unretweetBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        await sleep(300);
        unretweetBtn.click();
        await sleep(800);

        const unretweetConfirm = document.querySelector('[data-testid="unretweetConfirm"]');
        if (unretweetConfirm) {
          unretweetConfirm.click();
          await sleep(delay);
          return true;
        }
      }
    }

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(500);
    return false;
  } catch (e) {
    return false;
  }
}

// ============ NORMAL TWEET DELETION FUNCTION ============

async function deleteNormalTweet(article, delay) {
  try {
    const caret = article.querySelector('[data-testid="caret"]');
    if (!caret) return false;

    caret.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(300);
    caret.click();
    await sleep(500);

    const menuItems = document.querySelectorAll('[role="menuitem"]');
    let deleteItem = null;
    for (const item of menuItems) {
      if (item.innerText.trim().toLowerCase() === 'delete') {
        deleteItem = item;
        break;
      }
    }

    if (!deleteItem) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(400);
      return false;
    }

    deleteItem.click();
    await sleep(500);

    const confirmBtn = document.querySelector('[data-testid="confirmationSheetConfirm"]');
    if (confirmBtn) {
      confirmBtn.click();
      await sleep(delay);
      return true;
    }

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(400);
    return false;
  } catch (e) {
    return false;
  }
}

// ============ UNIFIED PROCESSING LOOP ============

function isRetweet(tweet) {
  const socialContext = tweet.querySelector('[data-testid="socialContext"]');
  if (!socialContext) return false;
  const text = socialContext.innerText.toLowerCase();
  return text.includes('repost') || text.includes('retweet');
}

async function processUnified(config) {
  const { dateFrom, dateTo, delay, deleteNormal, deleteRetweets } = config;
  const fromDate = new Date(dateFrom);
  const toDate = new Date(dateTo);
  toDate.setHours(23, 59, 59, 999);

  let deleted = 0, skipped = 0, scanned = 0;
  let consecutiveEmptyScrolls = 0;

  // ===== GLOBAL USERNAME DETECTION =====
  const profileLink = document.querySelector('[data-testid="AppTabBar_Profile_Link"]');
  const myHandle = profileLink ? profileLink.getAttribute('href').split('/')[1].toLowerCase() : null;

  if (!myHandle) {
    sendError('Could not detect your username. Please ensure you are logged in.');
    return;
  }

  sendProgress(deleted, skipped, scanned, 'Scanning tweets...');

  while (!stopRequested) {
    const allTweets = document.querySelectorAll('article[data-testid="tweet"]');
    let foundTarget = false;

    for (const tweet of allTweets) {
      if (tweet.style.display === 'none' || tweet.dataset.xcleaner) continue;

      foundTarget = true;
      tweet.dataset.xcleaner = '1';
      scanned++;

      const tweetDate = parseTweetDate(tweet);

      // Skip tweets without dates
      if (!tweetDate) {
        skipped++;
        tweet.style.display = 'none';
        await randomDelay(2500, 4500);
        break; // Process one tweet per loop iteration
      }

      // Skip newer tweets
      if (tweetDate > toDate) {
        skipped++;
        tweet.style.display = 'none';
        await randomDelay(2500, 4500);
        break;
      }

      // Stop at older tweets
      if (tweetDate < fromDate) {
        skipped++;
        tweet.style.display = 'none';
        sendDone(deleted, skipped, scanned, `Done! Reached end of date range. Deleted ${deleted} items.`);
        return;
      }

      // Check if it's a retweet
      const rt = isRetweet(tweet);

      // Decide whether to process
      let shouldProcess = false;
      let isMyTweet = false;

      if (rt && deleteRetweets) {
        // Retweets: ignore author validation, process if deleteRetweets is true
        shouldProcess = true;
      } else if (!rt && deleteNormal) {
        // Normal tweets: validate author before processing
        const authorElement = tweet.querySelector('a[role="link"][href^="/"]');
        if (authorElement) {
          const authorHandle = authorElement.getAttribute('href').split('/')[1].toLowerCase();
          if (authorHandle === myHandle) {
            shouldProcess = true;
            isMyTweet = true;
          } else {
            // This is someone else's tweet - don't process it
            shouldProcess = false;
            tweet.style.display = 'none';
            skipped++;
            await randomDelay(2500, 4500);
            break; // Process one tweet per loop iteration
          }
        } else {
          // Can't find author element - skip this tweet
          shouldProcess = false;
          tweet.style.display = 'none';
          skipped++;
          await randomDelay(2500, 4500);
          break;
        }
      }

      // Always hide the tweet (whether we process it or not)
      let success = false;
      if (shouldProcess) {
        if (rt) {
          // Process as retweet
          const unretweetBtn = tweet.querySelector('[data-testid="unretweet"]');
          if (unretweetBtn) {
            success = await handleNormalRetweet(tweet, delay);
          } else {
            success = await handleGhostRetweet(tweet, delay);
          }
        } else {
          // Process as normal tweet (already validated it's the user's tweet)
          success = await deleteNormalTweet(tweet, delay);
        }
      }

      if (success) {
        deleted++;
        sendProgress(deleted, skipped, scanned, `Deleted ${deleted} items...`);
      } else if (shouldProcess) {
        skipped++;
        sendProgress(deleted, skipped, scanned, `Scanning... ${scanned} checked`);
      } else {
        skipped++;
      }

      tweet.style.display = 'none';
      await randomDelay(2500, 4500);
      break; // Process one tweet per loop iteration
    }

    if (!foundTarget) {
      consecutiveEmptyScrolls++;
      if (consecutiveEmptyScrolls >= 4) {
        sendDone(deleted, skipped, scanned, `Done! Deleted ${deleted} items.`);
        return;
      }

      window.scrollTo(0, document.body.scrollHeight);
      await sleep(3500);
      continue;
    }

    consecutiveEmptyScrolls = 0;
  }

  if (stopRequested) {
    sendDone(deleted, skipped, scanned, `Stopped. Deleted ${deleted} items.`);
  }
}

// ============ MESSAGE LISTENER ============

chrome.runtime.onMessage.addListener((msg) => {
  console.log('x-cleaner: received message in content script', msg);
  
  if (msg.action === 'START') {
    stopRequested = false;
    const path = window.location.pathname;
    const segments = path.split('/').filter(Boolean);
    
    // URL validation with warning
    const isOnRepliesPage = segments.length === 2 && segments[1] === 'with_replies';
    const isOnProfilePage = segments.length === 1;
    
    if (!isOnProfilePage && !isOnRepliesPage) {
      sendError('Please go to your profile page (x.com/username) or Replies page (x.com/username/with_replies)');
      return;
    }

    const config = {
      dateFrom: msg.dateFrom,
      dateTo: msg.dateTo,
      delay: msg.delay,
      deleteNormal: msg.deleteNormal || false,
      deleteRetweets: msg.deleteRetweets || false
    };

    processUnified(config);
  }
  
  if (msg.action === 'STOP') {
    stopRequested = true;
  }
});
