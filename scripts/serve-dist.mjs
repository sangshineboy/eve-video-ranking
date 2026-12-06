import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, spawnSync } from 'node:child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const DIST_INDEX = path.join(DIST_DIR, 'index.html')

const APP_ID = 'eve-video-ranking'
const HEALTH_PATH = '/__eve_video_ranking_health'
const HOST = '127.0.0.1'
const PORT = Number(process.env.PORT || 4179)
const BASE_URL = `http://${HOST}:${PORT}/`

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}

function openBrowser(url) {
  if (process.env.NO_OPEN === '1') return
  if (process.platform === 'win32') {
    const child = spawn('cmd.exe', ['/c', 'start', '""', url], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    child.unref()
  } else if (process.platform === 'darwin') {
    const child = spawn('open', [url], { detached: true, stdio: 'ignore' })
    child.unref()
  } else {
    const child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' })
    child.unref()
  }
}

function probeExistingServer() {
  return new Promise((resolve) => {
    const req = http.get(
      {
        hostname: HOST,
        port: PORT,
        path: HEALTH_PATH,
        timeout: 700,
      },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => {
          body += chunk
        })
        res.on('end', () => {
          try {
            const data = JSON.parse(body)
            if (res.statusCode === 200 && data?.app === APP_ID) {
              resolve('same-app')
              return
            }
          } catch {
            // ignore non-json response
          }
          resolve('other-service')
        })
      },
    )

    req.on('timeout', () => {
      req.destroy()
      resolve('other-service')
    })

    req.on('error', (err) => {
      if (err && err.code === 'ECONNREFUSED') {
        resolve('free')
      } else {
        resolve('other-service')
      }
    })
  })
}

function hasCommand(cmd) {
  const res = spawnSync(cmd, ['--version'], {
    cwd: ROOT_DIR,
    stdio: 'ignore',
    shell: true,
  })
  return res.status === 0
}

function detectPkgManager() {
  if (hasCommand('pnpm.cmd')) return 'pnpm.cmd'
  if (hasCommand('pnpm')) return 'pnpm'
  if (hasCommand('npm.cmd')) return 'npm.cmd'
  if (hasCommand('npm')) return 'npm'
  return null
}

function needsDependencyRepair() {
  const viteJs = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js')
  const viteCmd = path.join(ROOT_DIR, 'node_modules', '.bin', 'vite.cmd')
  if (!fs.existsSync(viteJs) || !fs.existsSync(viteCmd)) {
    return true
  }
  try {
    const content = fs.readFileSync(viteCmd, 'utf8').toLowerCase()
    const expected = path.join(ROOT_DIR, 'node_modules').toLowerCase()
    if (content.includes('.pnpm') && !content.includes(expected)) {
      return true
    }
  } catch {
    return true
  }
  return false
}

function ensureDistBuilt() {
  if (fs.existsSync(DIST_INDEX)) {
    return
  }

  console.log('[构建] 未检测到 dist/index.html，正在自动构建静态产物...\n')
  const pkgMgr = detectPkgManager()
  if (!pkgMgr) {
    console.error('[错误] 未检测到 pnpm 或 npm，无法自动构建 dist/。请先安装依赖后重试。')
    process.exit(1)
  }

  if (needsDependencyRepair()) {
    const isPnpm = pkgMgr.startsWith('pnpm')
    const installArgs =
      isPnpm && fs.existsSync(path.join(ROOT_DIR, 'node_modules'))
        ? ['install', '--force']
        : ['install']
    console.log(`[依赖] 正在执行: ${pkgMgr} ${installArgs.join(' ')} ...`)
    const installRes = spawnSync(pkgMgr, installArgs, {
      cwd: ROOT_DIR,
      stdio: 'inherit',
      shell: true,
    })
    if (installRes.status !== 0) {
      console.error('\n[错误] 依赖安装或修复失败，请查看上方报错信息。')
      process.exit(installRes.status ?? 1)
    }
    console.log('')
  }

  console.log(`[构建] 正在执行: ${pkgMgr} run build ...`)
  const buildRes = spawnSync(pkgMgr, ['run', 'build'], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: true,
  })
  if (buildRes.status !== 0 || !fs.existsSync(DIST_INDEX)) {
    console.error('\n[错误] 静态构建失败，未生成 dist/index.html。')
    process.exit(buildRes.status ?? 1)
  }
  console.log('\n[构建] 静态产物构建完成。\n')
}

function resolveStaticFile(reqUrl) {
  let parsed
  try {
    parsed = new URL(reqUrl, BASE_URL)
  } catch {
    return null
  }
  const pathname = decodeURIComponent(parsed.pathname)

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  const candidate = path.resolve(DIST_DIR, relativePath)

  // 防止路径穿越读取 dist 目录外的文件
  const relToDist = path.relative(DIST_DIR, candidate)
  if (relToDist.startsWith('..') || path.isAbsolute(relToDist)) {
    return null
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { type: 'file', filePath: candidate }
  }

  // 目录请求：缺少末尾斜杠时 302 重定向到带斜杠路径，确保多页相对资源 ../ 正常解析
  const nestedIndex = path.join(candidate, 'index.html')
  if (fs.existsSync(nestedIndex) && fs.statSync(nestedIndex).isFile()) {
    if (!pathname.endsWith('/')) {
      return { type: 'redirect', location: `${parsed.pathname}/${parsed.search}` }
    }
    return { type: 'file', filePath: nestedIndex }
  }

  return null
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = req.url || '/'

    if (reqUrl.split('?')[0] === HEALTH_PATH) {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(JSON.stringify({ app: APP_ID, port: PORT }))
      return
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Method Not Allowed')
      return
    }

    const resolved = resolveStaticFile(reqUrl)
    if (!resolved) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('404 Not Found')
      return
    }

    if (resolved.type === 'redirect') {
      res.writeHead(302, { Location: resolved.location })
      res.end()
      return
    }

    const { filePath } = resolved

    const ext = path.extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    })

    if (req.method === 'HEAD') {
      res.end()
      return
    }

    const stream = fs.createReadStream(filePath)
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      }
      res.end('Internal Server Error')
    })
    stream.pipe(res)
  })

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(`[错误] 端口 ${PORT} 已被其他程序占用。`)
      console.error('       请关闭占用该端口的程序，或设置环境变量 PORT 后重试。')
    } else {
      console.error('[错误] 启动本地服务失败:', err?.message || err)
    }
    process.exit(1)
  })

  server.listen(PORT, HOST, () => {
    console.log('==================================================')
    console.log('  新伊甸视频榜 (New Eden Video Ranking)')
    console.log(`  本地访问地址: ${BASE_URL}`)
    console.log(`  静态产物目录: ${DIST_DIR}`)
    console.log('--------------------------------------------------')
    console.log('  [提示] 已固定本地端口，浏览器本地设置(主题等)可持久保留。')
    console.log('  [提示] 浏览期间请保持本窗口开启；关闭窗口即可停止服务。')
    console.log('==================================================\n')
    openBrowser(BASE_URL)
  })

  const shutdown = () => {
    server.close(() => process.exit(0))
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

async function main() {
  const status = await probeExistingServer()

  if (status === 'same-app') {
    console.log(`[复用] 检测到「新伊甸视频榜」本地服务已在 ${BASE_URL} 运行，正在直接打开页面...`)
    openBrowser(BASE_URL)
    return
  }

  if (status === 'other-service') {
    console.error(`[错误] 本地端口 ${PORT} 已被其他非本项目的服务占用，为避免 localStorage 串端口，未自动切换端口。`)
    console.error('       请释放该端口或通过环境变量 PORT 指定其他端口后重试。')
    process.exit(1)
  }

  ensureDistBuilt()
  startStaticServer()
}

main()
