import { useState } from 'react'
import Navbar from './components/Navbar'
import FilmJourney from './components/FilmJourney'
import DownloadModal from './components/DownloadModal'

export default function App() {
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const handleOpenDownload = (event) => {
    event?.preventDefault?.()
    setDownloadModalOpen(true)
  }

  return (
    <div className="overflow-x-clip">
      <Navbar onOpenDownload={handleOpenDownload} />
      <FilmJourney onOpenDownload={handleOpenDownload} />
      <DownloadModal isOpen={downloadModalOpen} onClose={() => setDownloadModalOpen(false)} />
    </div>
  )
}
