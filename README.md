# CineScore Chrome Extension

A sleek Chrome extension that displays IMDb ratings directly on Netflix movie and show popups. Get instant ratings from IMDb without leaving Netflix!

## 🌟 Features

- **Instant IMDb Ratings**: Shows IMDb ratings right in Netflix popups
- **Beautiful Design**: Iconic yellow IMDb badge that matches Netflix's UI perfectly
- **Smart Placement**: Appears in the metadata line alongside year, duration, and HD badge
- **Modern UI**: Clean, compact popup interface with smooth animations
- **Toggle Control**: Easy on/off switch with persistent settings
- **Popup-Only**: Only shows ratings in main movie/show popups, not in recommendations
- **Caching**: Reduces API calls by caching ratings for better performance

## 📸 Screenshots

The IMDb rating appears in the Netflix popup like this:
```
2024  2h 23m  HD  [IMDb 6.7]
```

CineScore popup interface shows a clean, modern design with your logo and toggle controls.

## 🚀 Setup

### Step 1: Get Your Free OMDb API Key

1. Go to: https://www.omdbapi.com/apikey.aspx
2. Choose the "FREE!" plan (1,000 daily requests)
3. Enter your email address
4. Check your email and click the activation link
5. Copy your API key (looks like: `a1b2c3d4`)

### Step 2: Install the Extension

1. **Download this project**:
   ```bash
   git clone https://github.com/taahabz/cinescore.git
   cd cinescore
   npm install
   ```

2. **Configure your API key**:
   - Open `public/config.js`
   - Replace `'YOUR_API_KEY_HERE'` with your actual API key:
   
   ```javascript
   OMDB_API_KEY: 'a1b2c3d4', // Your actual key here
   ```

3. **Build and load**:
   ```bash
   npm run build
   ```
   
4. **Add to Chrome**:
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked" → select the `build` folder

5. **Enable CineScore**: Click the extension icon and toggle it ON

## ⚙️ Configuration

### Basic Configuration (config.js)

```javascript
window.NETFLIX_IMDB_CONFIG = {
  // Your OMDb API key (REQUIRED)
  OMDB_API_KEY: 'YOUR_API_KEY_HERE',
  
  // API settings (usually don't need to change)
  OMDB_API_URL: 'https://www.omdbapi.com/',
  
  // Performance settings
  CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 hours
  REQUEST_TIMEOUT: 5000, // 5 seconds
  
  // Debug mode for troubleshooting
  DEBUG_MODE: false // Set to true for detailed console logs
};
```

### Extension Settings

- **Toggle On/Off**: Click the extension icon in Chrome to enable/disable
- **Persistent Settings**: Your on/off preference is saved automatically

## 🛠️ Development

### Development Mode

1. **Enable Debug Mode**: Set `DEBUG_MODE: true` in `config.js`
2. **Watch for Changes**: Use `npm run dev` for development
3. **Check Console**: Open Chrome DevTools to see detailed logs

### Project Structure

```
netflix-imdb-ratings/
├── public/
│   ├── manifest.json          # Extension configuration
│   ├── config.js             # API key and settings
│   ├── content.js            # Main extension logic
│   └── content.css           # Styling for ratings
├── src/
│   ├── App.tsx              # Popup UI (React)
│   ├── App.css              # Popup styling
│   └── background.ts        # Background service worker
├── build/                   # Built extension (after npm run build)
└── README.md               # This file
```

### Available Scripts

- `npm run dev` - Development mode with hot reload
- `npm run build` - Build extension for production
- `npm run preview` - Preview the built extension

## 🔧 Troubleshooting

### Common Issues

**❌ No ratings appear**
- Check if you've configured your API key in `config.js`
- Ensure the extension is enabled (click the extension icon)
- Verify you're on Netflix (`https://www.netflix.com/*`)

**❌ "API key not configured" error**
- Open `public/config.js` and replace `'YOUR_API_KEY_HERE'` with your actual API key
- Rebuild the extension: `npm run build`
- Reload the extension in Chrome

**❌ Ratings appear in wrong places**
- This extension only shows ratings in main Netflix popups
- If you see ratings in "More Like This" sections, please report a bug

### Debug Mode

Enable debug mode to see detailed logs:

1. Set `DEBUG_MODE: true` in `config.js`
2. Rebuild: `npm run build`
3. Reload extension in Chrome
4. Open Chrome DevTools (F12) and check Console tab

### Checking Console Logs

Look for these messages in Chrome DevTools Console:
- ✅ `Netflix IMDB Ratings: Configuration loaded successfully`
- ✅ `Found rating for [movie name]`
- ❌ `API key not configured!`

## 📊 API Limits

**OMDb API Free Tier:**
- 1,000 requests per day
- Rate limit: ~1 request per second
- No payment required

**Tips to reduce API usage:**
- Ratings are cached for 24 hours by default
- Only shows ratings when you actually open movie popups
- No background requests or unnecessary calls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly with different Netflix content
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This extension is not affiliated with Netflix or IMDB. It's a third-party tool that enhances your Netflix browsing experience by displaying publicly available IMDB ratings.

## 📞 Support

If you encounter issues:

1. Check this README for troubleshooting steps
2. Enable debug mode and check console logs  
3. Create an issue on GitHub with:
   - Your Chrome version
   - Console error messages (if any)
   - Steps to reproduce the problem

## 🔄 Updates

To update the extension:

1. Pull the latest changes: `git pull origin main`
2. Install new dependencies: `npm install`
3. Rebuild: `npm run build`
4. Reload the extension in Chrome

---

**Enjoy your enhanced Netflix experience with instant IMDB ratings!** ⭐