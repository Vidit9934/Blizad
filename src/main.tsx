import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './routes'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/tailwind.css'
import './styles/a11y.css'

export const createRoot = ViteReactSSG({ routes, basename: import.meta.env.BASE_URL })
