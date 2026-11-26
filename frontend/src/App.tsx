import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/navbar/navbar.tsx'
import Home from './pages/home/home.tsx'

const App = () => {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
