import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AudioProvider } from './context/AudioProvider'
import { AudioContext } from './context/AudioContext'
import { useAudio } from './context/AudioContext'
import Navbar from './components/Navbar'
import AudioController from './components/AudioController'
import NowPlaying from './components/NowPlaying'
import HomePage from './pages/HomePage'
import CharactersPage from './pages/CharactersPage'
import HousesPage from './pages/HousesPage'
import BooksPage from './pages/BooksPage'
import DragonsPage from './pages/DragonsPage'
import DetailPage from './pages/DetailPage'

/**
 * APP SHELL
 * ---------
 * This component wraps the underlying logic with the AudioProvider
 * so the theme and sounds can be accessed everywhere.
 */
function AppContent() {
  const { theme } = useAudio();

  return (
    <div 
      className="min-h-screen transition-colors duration-400" 
      data-theme={theme}
      style={{ 
        backgroundColor: 'var(--citadel-bg)', 
        color: 'var(--citadel-text)' 
      }}
    >
      <AudioController />
      <NowPlaying />
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/characters" element={<CharactersPage />} />
        <Route path="/houses" element={<HousesPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/dragons" element={<DragonsPage />} />
        <Route path="/detail/:type/:id" element={<DetailPage />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AudioProvider>
        <AppContent />
      </AudioProvider>
    </BrowserRouter>
  )
}

export default App