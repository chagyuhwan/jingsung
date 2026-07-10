import { cpSync, mkdirSync, existsSync, writeFileSync, readdirSync, statSync, rmSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const publicDir = join(root, 'public')

const COPY_ITEMS = [
  'index.html',
  'favicon.ico',
  'about',
  'assets',
  'cases',
  'contact',
  'css',
  'js',
  'products',
  'config',
]

function copyItem(name) {
  const src = join(root, name)
  const dest = join(publicDir, name)
  if (!existsSync(src)) return
  cpSync(src, dest, { recursive: true, force: true })
}

mkdirSync(publicDir, { recursive: true })

for (const item of COPY_ITEMS) {
  copyItem(item)
}

writeFileSync(join(publicDir, '_redirects'), '/admin/*  /admin/index.html  200\n', 'utf8')
console.log('Synced static files to public/')
