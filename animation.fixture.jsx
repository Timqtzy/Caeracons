import React from 'react'
import {createRoot} from 'react-dom/client'
import {Bell} from '@caeracons/react'

createRoot(document.getElementById('root')).render(<>
  <button><Bell effect="spin" />Default</button>
  <button><Bell animation={true} effect="bounce" duration={750} />Animated</button>
  <button><Bell sound animate="click" />Sound only</button>
</>)
