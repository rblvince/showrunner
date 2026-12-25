import { Link, Route, Routes } from 'react-router-dom'
import { Archive } from './components/Archive'
import { Board } from './components/Board'
import { EpisodePage } from './components/EpisodePage'

export function App() {
  return (
    <>
      <header className="flex items-baseline gap-3 border-b border-chalk/10 px-6 py-3">
        <Link to="/" className="condensed text-xl font-bold tracking-tight">
          Showrunner
        </Link>
        <span className="text-sm text-chalk-dim">the series, from script to render</span>
        <nav className="ml-auto">
          <Link to="/archive" className="text-sm underline-offset-4 hover:underline">
            Archive
          </Link>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Board />} />
        <Route path="/episodes/:n" element={<EpisodePage />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="*" element={<p className="px-6 py-8 text-chalk-dim">Nothing here. <Link className="underline" to="/">Back to the board</Link></p>} />
      </Routes>
    </>
  )
}
