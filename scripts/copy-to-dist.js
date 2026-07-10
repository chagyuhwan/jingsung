import { cpSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const publicDir = join(root, 'public')
const distDir = join(root, 'dist')

mkdirSync(distDir, { recursive: true })

if (existsSync(publicDir)) {
  cpSync(publicDir, distDir, { recursive: true, force: true })
  console.log('Copied public/ to dist/')
} else {
  console.error('public/ not found. Run npm run sync:public first.')
  process.exit(1)
}
