import { render } from 'fict'
import HomePage from './routes/index'

const root = document.getElementById('app')
if (!root) throw new Error('Missing #app mount point')

render(HomePage, root)
