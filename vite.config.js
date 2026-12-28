import {defineConfig} from 'vite'
import {packData} from './pack-plugin.js'
export default defineConfig({
 base:'./',
 plugins:[packData()],
 build:{rollupOptions:{output:{manualChunks:{three:['three']}}}}
})
