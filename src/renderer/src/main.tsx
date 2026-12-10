import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Local offline fonts (Bangla + English)
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/500.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/hind-siliguri/700.css'
import '@fontsource/noto-sans-bengali/400.css'
import '@fontsource/noto-sans-bengali/500.css'
import '@fontsource/noto-sans-bengali/700.css'
import '@fontsource/baloo-da-2/700.css'
import '@fontsource/baloo-da-2/800.css'
import '@fontsource/tiro-bangla/400.css'
import '@fontsource/anek-bangla/600.css'
import '@fontsource/galada/400.css'
import '@fontsource/bebas-neue/400.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/800.css'
import '@fontsource/playfair-display/400.css'
import '@fontsource/playfair-display/400-italic.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/jetbrains-mono/500.css'

import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
