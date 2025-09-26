import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [isEnabled, setIsEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load saved state from chrome storage
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get(['netflixImdbEnabled'], (result) => {
        setIsEnabled(result.netflixImdbEnabled || false)
        setIsLoading(false)
      })
    } else {
      // Fallback for development
      setIsLoading(false)
    }
  }, [])

  // Save state to chrome storage and notify content script
  const handleToggle = () => {
    const newState = !isEnabled
    setIsEnabled(newState)
    
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({ netflixImdbEnabled: newState })
      
      // Send message to content script if Netflix tab is active
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].url?.includes('netflix.com')) {
          chrome.tabs.sendMessage(tabs[0].id!, { 
            type: 'TOGGLE_IMDB_RATINGS', 
            enabled: newState 
          })
        }
      })
    }
  }

  if (isLoading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="header">
        <div className="title-container">
          <img src="logo.png" alt="CineScore" className="logo" />
          <h1 className="title">CineScore</h1>
        </div>
        <p className="subtitle">Show IMDb ratings on Netflix shows and movies</p>
      </div>
      
      <div className="toggle-section">
        <div className="toggle-info">
          <span className="toggle-label">Enable Ratings</span>
          <span className="toggle-status">{isEnabled ? 'ON' : 'OFF'}</span>
        </div>
        
        <button 
          className={`toggle-button ${isEnabled ? 'enabled' : 'disabled'}`}
          onClick={handleToggle}
          aria-label={`${isEnabled ? 'Disable' : 'Enable'} IMDb ratings`}
        >
          <div className="toggle-slider"></div>
        </button>
      </div>
      
      <div className="info">
        <p className="info-text">
          {isEnabled 
            ? 'IMDb ratings will appear on Netflix movies and shows' 
            : 'Click the toggle above to enable IMDb ratings'
          }
        </p>
      </div>
      
      <div className="credit">
        <p className="credit-text">
          made by <a href="https://github.com/taahabz" target="_blank" rel="noopener noreferrer" className="credit-link">taahabz</a>
        </p>
      </div>
    </div>
  )
}

export default App
