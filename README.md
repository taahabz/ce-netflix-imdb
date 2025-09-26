# CineScore Chrome Extension

Shows IMDb ratings on Netflix popups.

## API

### Get Your Free OMDb API Key

1. Visit: https://www.omdbapi.com/apikey.aspx
2. Select the "FREE!" plan (1,000 daily requests)
3. Enter your email address
4. Check your email and click the activation link
5. Copy your API key (format: `a1b2c3d4`)

### Configure Your API Key

Open `public/config.js` and replace the placeholder:

```javascript
window.NETFLIX_IMDB_CONFIG = {
  OMDB_API_KEY: 'your_api_key_here', // Replace with your actual key
  // ... other settings
};
```

**Important**: Without a valid API key, the extension won't work.

## Setup

### Install Dependencies and Build

```bash
# Install required packages
npm install

# Build the extension for Chrome
npm run build
```

The build creates a `build/` folder with all the extension files ready for Chrome.

### Development Mode (Optional)

For development with hot reload:
```bash
npm run dev
```

## Loading in Chrome

### Step-by-Step Installation

1. **Open Chrome Extensions**
   - Go to `chrome://extensions/` in your browser
   - Or: Menu → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle "Developer mode" switch (top right corner)

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to and select the `build/` folder from this project
   - The extension should appear in your extensions list

4. **Activate CineScore**
   - Click the CineScore extension icon in Chrome toolbar
   - Toggle it ON to start showing ratings
   - Visit Netflix and open any movie/show popup to see ratings

### Troubleshooting

- **No ratings showing?** Make sure you've configured your API key and the extension is enabled
- **API errors?** Check that your OMDb API key is valid and active
- **Extension not loading?** Ensure you selected the `build/` folder, not the project root

## Contributing

### Development Workflow

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/ce-netflix-imdb.git
   cd ce-netflix-imdb
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature-your-feature-name
   ```

3. **Make Your Changes**
   - Edit source files in `src/` or `public/`
   - Test thoroughly on different Netflix content
   - Run `npm run build` to create updated extension

4. **Test the Extension**
   - Load your built extension in Chrome
   - Test on various Netflix movies and shows
   - Check for console errors in Chrome DevTools

5. **Submit Pull Request**
   - Push your changes to your fork
   - Create a pull request with a clear description
   - Include screenshots if UI changes are involved

### Code Guidelines

- Follow existing code style and patterns
- Test changes on multiple Netflix titles
- Ensure the extension doesn't break Netflix functionality
- Add console logs for debugging when needed