import {defineConfig} from '@playwright/test'
export default defineConfig({
  testDir:'tests', timeout:30000, expect:{timeout:5000},workers:3,
  use:{baseURL:'http://127.0.0.1:4173/',viewport:{width:1440,height:900}},
  projects:['chromium','firefox','webkit'].map(browserName=>({name:browserName,use:{browserName,...(browserName==='chromium'?{channel:'chrome'}:{})}})),
  webServer:{command:'python3 -u -m http.server 4173 --bind 127.0.0.1 --directory dist',url:'http://127.0.0.1:4173/',reuseExistingServer:true,stderr:'ignore'}
})
