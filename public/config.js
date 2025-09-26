// Netflix IMDB Ratings Extension Configuration
// 
// IMPORTANT: You need to get your own OMDb API key to use this extension
// 
// Quick Setup Guide:
// 1. Go to: https://www.omdbapi.com/apikey.aspx
// 2. Choose the FREE plan (1,000 daily requests)
// 3. Enter your email address
// 4. Check your email and click the activation link
// 5. Copy your API key and replace 'YOUR_API_KEY_HERE' below
// 6. Rebuild the extension: npm run build
//
// For detailed instructions, see README.md
// For an example configuration, see config.example.js

window.NETFLIX_IMDB_CONFIG = {
  // Replace 'YOUR_API_KEY_HERE' with your actual OMDb API key
  OMDB_API_KEY: '76a5fbdd',
  
  // OMDb API base URL (you don't need to change this)
  OMDB_API_URL: 'https://www.omdbapi.com/',
  
  // Extension settings (you can customize these)
  CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  REQUEST_TIMEOUT: 5000, // 5 seconds
  
  // Debug mode (set to false for production)
  DEBUG_MODE: false
};

// Export for Node.js environments (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.NETFLIX_IMDB_CONFIG;
}
