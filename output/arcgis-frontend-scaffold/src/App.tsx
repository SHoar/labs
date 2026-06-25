import { Provider } from 'react-redux'
import { store } from './store'
import { AppShell } from './components/AppShell'
import './index.css'

function App() {
  return (
    <Provider store={store}>
      <AppShell />
    </Provider>
  )
}

export default App
