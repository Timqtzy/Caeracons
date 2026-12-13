export default {
  use:{channel:'msedge',baseURL:'http://localhost:5173'},
  webServer:{reuseExistingServer:true,command:'pnpm run dev --port 5173 --strictPort',url:'http://localhost:5173'}
}
