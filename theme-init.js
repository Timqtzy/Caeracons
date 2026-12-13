export function initializeTheme(){
  let saved
  try{saved=localStorage.getItem('caeracons.theme')}catch{}
  const dark=saved==='dark'||(saved!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)
  const theme=dark?'dark':'light'
  document.documentElement.dataset.theme=theme
  document.documentElement.style.colorScheme=theme
  return theme
}
