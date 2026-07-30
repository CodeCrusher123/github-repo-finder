import './App.css'
import { GitHubRepositoryFinder } from './GitHubRepositoryFinder'

function App() {
  
  
  return (
    <>
      <GitHubRepositoryFinder/>
      <footer className="app-footer">
        <p>Built by 
          <a href="https://github.com/CodeCrusher123" target="_blank" rel="noopener noreferrer"> Nilakesh Barman</a>
        </p>
        <span className="footer-dot">•</span>
          <a href="https://github.com/CodeCrusher123" target="_blank" rel="noopener noreferrer"> Source</a>
        <span className="footer-dot">•</span>
        <p>Powered by GitHub API</p>
    </footer>
    </>
  )
}

export default App
