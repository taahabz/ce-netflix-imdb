# CineScore Chrome Extension

Shows IMDb ratings on Netflix popups.

## API

Get your free OMDb API key at: https://www.omdbapi.com/apikey.aspx

Configure in `public/config.js`:
```javascript
OMDB_API_KEY: 'your_api_key_here'
```

## Setup

```bash
npm install
npm run build
```

## Loading in Chrome

1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" → select the `build` folder
4. Enable the extension by clicking its icon

## Contributing

1. Fork the repo
2. Create a feature branch
3. Make changes and test
4. Submit a pull request