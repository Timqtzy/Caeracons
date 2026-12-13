import React from 'react'
import {createRoot} from 'react-dom/client'
import {Bell} from 'caeracons'

createRoot(document.getElementById('root')).render(<>
  <button><Bell />Default</button>
  <button><Bell animation={true} />Animated</button>
  <button><Bell sound animate="click" />Sound only</button>
</>)
