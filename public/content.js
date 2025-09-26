// CineScore Content Script
// // console.log('🎬 CineScore: Content script loaded');
// // console.log('🎬 Current URL:', window.location.href);
// // console.log('🎬 Page readyState:', document.readyState);

let isEnabled = false;

// Get configuration from config.js
const CONFIG = window.NETFLIX_IMDB_CONFIG || {
  OMDB_API_KEY: 'YOUR_API_KEY_HERE',
  OMDB_API_URL: 'https://www.omdbapi.com/',
  DEBUG_MODE: false
};

const API_KEY = CONFIG.OMDB_API_KEY;
const OMDB_API_URL = CONFIG.OMDB_API_URL;
const DEBUG_MODE = CONFIG.DEBUG_MODE || false;

// Cache for IMDB ratings to avoid duplicate API calls
const ratingsCache = new Map();

// Validate API key configuration
function validateConfig() {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    // // console.error('❌ CineScore: API key not configured!');
    // // console.error('Please edit config.js and add your OMDb API key.');
    // // console.error('Get your free API key at: https://www.omdbapi.com/apikey.aspx');
    return false;
  }
  
  if (DEBUG_MODE) {
    // // console.log('✅ CineScore: Configuration loaded successfully');
    // // console.log('🔑 API Key:', API_KEY.substring(0, 4) + '...' + API_KEY.substring(API_KEY.length - 4));
    // // console.log('🌐 API URL:', OMDB_API_URL);
  }
  
  return true;
}

// Initialize the extension
async function initialize() {
  try {
    // // console.log('🎬 CineScore: Initializing...');
    
    // Validate configuration first
    if (!validateConfig()) {
      // // console.error('❌ CineScore: Initialization failed due to invalid configuration');
      return;
    }
    
    // Get the current enabled state from storage
    const result = await chrome.storage.sync.get(['netflixImdbEnabled']);
    isEnabled = result.netflixImdbEnabled || false;
    
    // // console.log('🎬 CineScore: Initialized, enabled:', isEnabled);
    // // console.log('🎬 Chrome storage result:', result);
    
    if (isEnabled) {
      // // console.log('🎬 Starting to observe Netflix page...');
      startObserving();
    } else {
      // // console.log('🎬 Extension disabled, not observing');
    }
  } catch (error) {
    // // console.error('❌ CineScore: Error initializing:', error);
  }
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // // console.log('🎬 Received message from popup:', message);
  
  if (message.type === 'TOGGLE_IMDB_RATINGS') {
    isEnabled = message.enabled;
    // // console.log('🎬 Netflix IMDB Ratings: Toggled to', isEnabled ? 'ON' : 'OFF');
    
    if (isEnabled) {
      // // console.log('🎬 Starting observation after toggle...');
      startObserving();
    } else {
      // // console.log('🎬 Stopping observation after toggle...');
      stopObserving();
      removeAllRatings();
    }
  }
});

// Start observing Netflix page for movie/show elements
function startObserving() {
  // console.log('🎬 Netflix IMDB Ratings: Starting to observe Netflix page');
  // console.log('🎬 Document body:', document.body);
  
  // Create a MutationObserver to watch for dynamically loaded content
  if (window.netflixImdbObserver) {
    // console.log('🎬 Disconnecting existing observer');
    window.netflixImdbObserver.disconnect();
  }
  
  window.netflixImdbObserver = new MutationObserver((mutations) => {
    // Filter out mutations that don't contain popup-related elements
    const relevantMutations = mutations.filter(mutation => {
      if (mutation.type !== 'childList' || mutation.addedNodes.length === 0) {
        return false;
      }
      
      // Check if any added nodes are popup-related
      return Array.from(mutation.addedNodes).some(node => 
        node.nodeType === Node.ELEMENT_NODE && isPopupRelatedElement(node)
      );
    });
    
    if (relevantMutations.length === 0) {
      return; // Skip processing if no relevant mutations
    }
    
    // console.log('🎬 MutationObserver triggered with', relevantMutations.length, 'popup-related mutations');
    
    relevantMutations.forEach((mutation, index) => {
      // console.log(`🎬 Popup Mutation ${index}:`, mutation.type, 'addedNodes:', mutation.addedNodes.length);
      
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        // Look for Netflix movie/show containers in the added nodes
        mutation.addedNodes.forEach(async (node, nodeIndex) => {
          if (node.nodeType === Node.ELEMENT_NODE && isPopupRelatedElement(node)) {
            // console.log(`🎬 Processing popup-related node ${nodeIndex}:`, node.className, node.tagName);
            try {
              await processNetflixElements(node);
            } catch (error) {
              // console.error('❌ Error processing popup node:', error);
            }
          }
        });
      }
    });
    
    // Clean up any ratings that might have appeared in recommendation sections
    setTimeout(cleanupRecommendationRatings, 100);
  });
  
  // Start observing
  // console.log('🎬 Starting MutationObserver on document.body');
  window.netflixImdbObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Set up periodic cleanup every 3 seconds
  if (window.netflixCleanupInterval) {
    clearInterval(window.netflixCleanupInterval);
  }
  window.netflixCleanupInterval = setInterval(cleanupRecommendationRatings, 3000);
  
  // Process existing elements
  // console.log('🎬 Processing existing elements on page');
  processNetflixElements(document.body).catch(error => {
    // console.error('❌ Error processing existing elements:', error);
  });
}

// Stop observing
function stopObserving() {
  // console.log('Netflix IMDB Ratings: Stopped observing');
  
  if (window.netflixImdbObserver) {
    window.netflixImdbObserver.disconnect();
    window.netflixImdbObserver = null;
  }
  if (window.netflixCleanupInterval) {
    clearInterval(window.netflixCleanupInterval);
    window.netflixCleanupInterval = null;
  }
}

// Remove all existing ratings
function removeAllRatings() {
  const existingRatings = document.querySelectorAll('.netflix-imdb-rating');
  existingRatings.forEach(rating => rating.remove());
}

// Clean up any ratings that might have appeared in recommendation sections
function cleanupRecommendationRatings() {
  const recommendationSelectors = [
    '.more-like-this .netflix-imdb-rating',
    '.title-card .netflix-imdb-rating', 
    '.slider-item .netflix-imdb-rating',
    '.ptrack-container .title-card .netflix-imdb-rating',
    '.lolomoRow .netflix-imdb-rating',
    '.carousel .netflix-imdb-rating',
    '.row- .netflix-imdb-rating',
    '[class*="row-"] .netflix-imdb-rating'
  ];
  
  recommendationSelectors.forEach(selector => {
    try {
      const unwantedRatings = document.querySelectorAll(selector);
      unwantedRatings.forEach(rating => {
        // console.log('🎬 CLEANING UP: Removing rating from recommendation section:', rating.parentElement?.className);
        rating.remove();
      });
    } catch (e) {
      // Ignore selector errors
    }
  });
}

// Check if an element is popup-related and should be processed
function isPopupRelatedElement(element) {
  // Skip common non-popup elements that cause noise
  const skipClasses = [
    'player-timedtext',
    'lolomoRow',
    'PlayBackRatePanelYPSC',
    'billboard',
    'jawbone-content',
    'player-',
    'nm-collections',
    'more-like-this',
    'similarTo',
    'recommendation',
    'carousel',
    'slider',
    'row-',
    'title-card',
    'boxshot'
  ];
  
  const className = element.className || '';
  
  // Skip if it's a known non-popup element
  for (const skipClass of skipClasses) {
    if (className.includes(skipClass)) {
      return false;
    }
  }
  
  // Skip if element is inside a carousel or recommendation section
  let currentElement = element;
  while (currentElement && currentElement !== document.body) {
    const currentClass = currentElement.className || '';
    if (currentClass.includes('row-') || 
        currentClass.includes('carousel') || 
        currentClass.includes('slider') ||
        currentClass.includes('more-like-this') ||
        currentClass.includes('recommendation') ||
        currentClass.includes('similarTo') ||
        currentClass.includes('title-card') ||
        currentClass.includes('lolomoRow')) {
      return false;
    }
    currentElement = currentElement.parentElement;
  }
  
  // Only process if it's specifically a preview modal or main popup
  const isMainPopup = element.querySelector && (
    element.querySelector('.previewModal--detailsMetadata') ||
    element.querySelector('.about-header') ||
    element.querySelector('.previewModal--section-header') ||
    element.querySelector('[data-uia="about-container"]') ||
    element.querySelector('.about-wrapper')
  );
  
  // Also check if this element itself is part of the main popup structure
  const hasMainPopupParent = element.closest('.previewModal') || 
                            element.closest('[role="dialog"]') ||
                            element.closest('.detail-modal');
  
  return !!(isMainPopup || hasMainPopupParent);
}

// Process Netflix elements to find movies/shows
async function processNetflixElements(container) {
  // console.log('🎬 processNetflixElements called for popup container, isEnabled:', isEnabled);
  
  if (!isEnabled) {
    // console.log('🎬 Extension not enabled, skipping processing');
    return;
  }
  
  // AGGRESSIVE FILTERING: Block all possible recommendation sections
  const blockList = [
    'more-like-this',
    'similarTo', 
    'recommendation',
    'carousel',
    'slider', 
    'row-',
    'lolomoRow',
    'title-card',
    'boxshot',
    'ptrack-container',
    'jawbone',
    'billboard',
    'hero-',
    'evidence-',
    'nm-',
    'slider-item',
    'gallery',
    'collection'
  ];
  
  // Check container and ALL ancestors for blocked classes
  let currentElement = container;
  while (currentElement && currentElement !== document.body) {
    const className = currentElement.className || '';
    const hasBlockedClass = blockList.some(blocked => className.includes(blocked));
    
    if (hasBlockedClass) {
      // console.log('🎬 BLOCKED: Found blocked class in element chain:', className);
      return;
    }
    
    // Also check for specific recommendation containers
    if (currentElement.querySelector && (
        currentElement.querySelector('.title-card') ||
        currentElement.querySelector('.slider-item') ||
        currentElement.querySelector('.ptrack-container .title-card') ||
        currentElement.textContent?.includes('More Like This') ||
        currentElement.textContent?.includes('Because you watched')
      )) {
      // console.log('🎬 BLOCKED: Found recommendation indicators');
      return;
    }
    
    currentElement = currentElement.parentElement;
  }
  
  // ONLY allow if we're explicitly in the main modal structure
  const isMainModalContext = container.closest('.previewModal') && 
                            container.closest('[role="dialog"]');
  
  // Or if the container itself has the main modal details
  const hasMainModalDetails = container.querySelector('.previewModal--detailsMetadata') ||
                             container.querySelector('.about-wrapper');
  
  if (!isMainModalContext && !hasMainModalDetails) {
    // console.log('🎬 BLOCKED: Not in confirmed main modal context');
    return;
  }
  
  // Target the specific metadata line that contains year, duration, HD badge
  const metadataContainer = container.querySelector('[data-uia="videoMetadata--container"]');
  if (!metadataContainer) {
    // console.log('🎬 No videoMetadata--container found in container');
    return;
  }
  
  const metadataLine = metadataContainer.querySelector('.videoMetadata--line');
  if (!metadataLine) {
    // console.log('🎬 No videoMetadata--line found in metadata container');
    return;
  }
  
  // console.log('🎬 Found videoMetadata--line:', metadataLine);
  // console.log('🎬 Metadata HTML:', metadataLine.outerHTML.substring(0, 300) + '...');
  
  // Skip if we already added a rating to this metadata line
  if (metadataLine.querySelector('.netflix-imdb-rating')) {
    // console.log('🎬 Rating already exists in this metadata line, skipping');
    return;
  }
  
  // Verify this is the correct metadata line by checking for year, duration, or HD badge
  const hasYearElement = metadataLine.querySelector('.year');
  const hasDurationElement = metadataLine.querySelector('.duration');
  const hasHDBadge = metadataLine.querySelector('.player-feature-badge');
  
  if (!hasYearElement && !hasDurationElement && !hasHDBadge) {
    // console.log('🎬 This metadata line does not contain year/duration/HD badge, skipping');
    return;
  }
  
  // console.log('🎬 Verified correct metadata line with year/duration/HD elements');
  
  // Extract title from popup context (look for about section)
  // console.log('🎬 Extracting title from popup context...');
  const title = extractTitleFromPopupContext(metadataLine);
  
  if (title) {
    // console.log('✅ Netflix IMDB Ratings: Found title in popup:', title);
    
    // Fetch IMDB rating
    // console.log('🎬 Fetching IMDB rating for:', title);
    try {
      const rating = await fetchIMDBRating(title);
      
      if (rating) {
        // console.log('✅ Netflix IMDB Ratings: Found rating for', title, ':', rating.imdbRating);
        
        // Create and inject the rating badge in metadata line
        // console.log('🎬 Creating rating badge for metadata line...');
        const ratingElement = createMetadataBadgeElement(rating);
        // console.log('🎬 Rating badge created:', ratingElement);
        
        // Inject rating badge at the end of metadata line (after HD badge)
        // console.log('🎬 Injecting rating badge into metadata line...');
        metadataLine.appendChild(ratingElement);
        // console.log('✅ Rating badge added to metadata line');
      } else {
        // console.log('❌ Netflix IMDB Ratings: No rating found for', title);
      }
    } catch (error) {
      // console.error('❌ Error processing metadata rating for', title, ':', error);
    }
  } else {
    // console.log('❌ Netflix IMDB Ratings: Could not extract title from popup context');
  }
}

// Extract title from popup context by finding the About section
function extractTitleFromPopupContext(metadataElement) {
  // console.log('🎬 Extracting title from popup context:', metadataElement);
  
  // Look for the About section in the same popup
  const popup = metadataElement.closest('.previewModal') || metadataElement.closest('[role="dialog"]') || document.body;
  
  // Strategy 1: Look for "About <strong>Title</strong>" pattern in About section
  const aboutHeader = popup.querySelector('.about-header h3, .previewModal--section-header');
  if (aboutHeader) {
    // console.log('🎬 Found about header:', aboutHeader.outerHTML.substring(0, 100) + '...');
    
    const strongElement = aboutHeader.querySelector('strong');
    if (strongElement) {
      const title = cleanTitle(strongElement.textContent || strongElement.innerText);
      if (title) {
        // console.log('✅ Found title in About <strong> tag:', title);
        return title;
      }
    }
    
    // Try to extract from header text
    const headerText = aboutHeader.textContent || aboutHeader.innerText || '';
    // console.log('🎬 About header text:', headerText);
    
    const aboutMatch = headerText.match(/About\s+(.+?)$/i);
    if (aboutMatch && aboutMatch[1]) {
      const title = cleanTitle(aboutMatch[1]);
      if (title) {
        // console.log('✅ Found title in About pattern:', title);
        return title;
      }
    }
  }
  
  // Strategy 2: Look for title in document title as fallback
  const pageTitle = document.title;
  if (pageTitle && pageTitle !== 'Netflix' && !pageTitle.includes('Watch Movies')) {
    const cleanedTitle = pageTitle
      .replace(/ - Netflix.*$/i, '')
      .replace(/ \| Netflix.*$/i, '')
      .replace(/^Watch\s+/i, '');
    
    const title = cleanTitle(cleanedTitle);
    if (title) {
      // console.log('✅ Found title in document title:', title);
      return title;
    }
  }
  
  // console.log('❌ Could not extract title from popup context');
  return null;
}

// Legacy function for backwards compatibility
function extractTitleFromNetflixDOM(metadataElement) {
  return extractTitleFromPopupContext(metadataElement);
}

// Clean and normalize the extracted title
function cleanTitle(title) {
  if (!title) return null;
  
  // Remove common Netflix UI text and clean up
  title = title
    .replace(/^(Watch\s+)?/i, '') // Remove "Watch" prefix
    .replace(/\s*-\s*Netflix.*$/i, '') // Remove Netflix suffix
    .replace(/\s*\|\s*Netflix.*$/i, '') // Remove Netflix suffix with pipe
    .replace(/^(Season\s+\d+)/i, '') // Remove season info
    .replace(/^S\d+:E\d+/i, '') // Remove episode info
    .replace(/^\d{4}\s+/, '') // Remove year prefix
    .replace(/\s+HD$/, '') // Remove HD suffix
    .replace(/\s+\d+\+$/, '') // Remove rating suffix
    .trim();
  
  // Basic validation
  if (title.length < 2 || title.length > 100) {
    return null;
  }
  
  // Skip if it looks like metadata
  const skipPatterns = [
    /^\d+\s*(min|minutes|hrs|hours|seasons?|episodes?)$/i,
    /^(HD|4K|UHD|CC)$/i,
    /^\d{4}$/,  // Just a year
    /^(TV-\w+|\d+\+)$/, // Ratings
    /^(Action|Drama|Comedy|Thriller|Horror|Romance|Sci-Fi|Fantasy|Documentary)$/i // Genres
  ];
  
  for (const pattern of skipPatterns) {
    if (pattern.test(title)) {
      return null;
    }
  }
  
  return title;
}

// Fetch IMDB rating from OMDB API
async function fetchIMDBRating(title, year = null) {
  try {
    // console.log('🎬 fetchIMDBRating called for:', title, year ? `(${year})` : '');
    
    // Check cache first
    const cacheKey = `${title}${year ? `-${year}` : ''}`;
    if (ratingsCache.has(cacheKey)) {
      // console.log('🎬 Found cached rating for:', title);
      return ratingsCache.get(cacheKey);
    }
    
    // Build API URL
    let url = `${OMDB_API_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}`;
    if (year) {
      url += `&y=${year}`;
    }
    
    // console.log('🎬 Fetching from OMDb API:', url);
    
    const response = await fetch(url);
    // console.log('🎬 OMDb API response status:', response.status);
    
    const data = await response.json();
    // console.log('🎬 OMDb API response data:', data);
    
    if (data.Response === 'True' && data.imdbRating && data.imdbRating !== 'N/A') {
      const rating = {
        imdbRating: data.imdbRating,
        imdbVotes: data.imdbVotes,
        title: data.Title,
        year: data.Year
      };
      
      // console.log('✅ Valid IMDB rating found:', rating);
      
      // Cache the result
      ratingsCache.set(cacheKey, rating);
      return rating;
    } else {
      // console.log('❌ No valid IMDB rating in response:', data.Error || 'No rating available');
    }
    
    return null;
  } catch (error) {
    // console.error('❌ Netflix IMDB Ratings: Error fetching IMDB rating:', error);
    return null;
  }
}

// Create and inject rating element for maturity container (after 18+ and content warnings)
function createMaturityRatingElement(rating) {
  // console.log('🎬 Creating maturity rating element for:', rating);
  
  const ratingEl = document.createElement('span');
  ratingEl.className = 'netflix-imdb-rating maturity-line-rating';
  ratingEl.innerHTML = `IMDb ${rating.imdbRating}`;
  ratingEl.title = `IMDb Rating: ${rating.imdbRating}/10 (${rating.imdbVotes || 'N/A'} votes)`;
  
  // console.log('🎬 Created maturity rating element:', ratingEl);
  // console.log('🎬 Maturity rating element HTML:', ratingEl.outerHTML);
  
  return ratingEl;
}

// Create and inject rating badge for Netflix metadata line
function createMetadataBadgeElement(rating) {
  // console.log('🎬 Creating metadata badge element for:', rating);
  
  const ratingEl = document.createElement('span');
  ratingEl.className = 'netflix-imdb-rating metadata-badge';
  ratingEl.innerHTML = `IMDb ${rating.imdbRating}`;
  ratingEl.title = `IMDb Rating: ${rating.imdbRating}/10 (${rating.imdbVotes || 'N/A'} votes)`;
  
  // console.log('🎬 Created metadata badge element:', ratingEl);
  // console.log('🎬 Metadata badge element HTML:', ratingEl.outerHTML);
  
  return ratingEl;
}

// Legacy function for backwards compatibility  
function createNetflixRatingElement(rating) {
  return createMetadataBadgeElement(rating);
}

// Legacy function for backwards compatibility
function createRatingElement(rating) {
  return createNetflixRatingElement(rating);
}

// Initialize when DOM is ready
// console.log('🎬 Setting up initialization...');
if (document.readyState === 'loading') {
  // console.log('🎬 DOM still loading, waiting for DOMContentLoaded');
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  // console.log('🎬 DOM already ready, initializing immediately');
  initialize();
}

// Also try to initialize after a delay to catch late-loading Netflix content
setTimeout(() => {
  // console.log('🎬 Delayed initialization attempt...');
  if (isEnabled) {
    processNetflixElements(document.body).catch(error => {
      // console.error('❌ Error in delayed initialization:', error);
    });
  }
}, 3000);

// Log when Netflix navigation occurs
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    // console.log('🎬 Netflix navigation detected, new URL:', url);
    if (isEnabled) {
      setTimeout(() => {
        // console.log('🎬 Processing elements after navigation...');
        processNetflixElements(document.body).catch(error => {
          // console.error('❌ Error processing elements after navigation:', error);
        });
      }, 1000);
    }
  }
}).observe(document, { subtree: true, childList: true });
