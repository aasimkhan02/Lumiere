import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/navbar/navbar.tsx'
import Footer from './components/layout/footer/footer.tsx'
import Home from './pages/home/home.tsx'

const App = () => {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  )
}

export default App
