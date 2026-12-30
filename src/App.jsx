import { useState } from 'react'
import Navbar from './components/Navbar'
import ThreadJourney from './components/ThreadJourney'
import DownloadModal from './components/DownloadModal'
import './components/cinematic-landing.css'

export default function App() {
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const handleOpenDownload = (event) => {
    event?.preventDefault?.()
    setDownloadModalOpen(true)
  }

  return (
    <div className="overflow-x-clip">
      <Navbar onOpenDownload={handleOpenDownload} />
      <ThreadJourney onOpenDownload={handleOpenDownload} />
      <DownloadModal isOpen={downloadModalOpen} onClose={() => setDownloadModalOpen(false)} />
    </div>
  )
}
