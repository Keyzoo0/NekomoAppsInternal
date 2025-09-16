import { promises as fs } from 'fs'
import { resolve } from 'path'

async function copyHtaccess() {
  const projectRoot = process.cwd()
  const source = resolve(projectRoot, '.htaccess')
  const target = resolve(projectRoot, 'dist/.htaccess')
  const legacyTarget = resolve(projectRoot, 'dist/htaccess')

  try {
    await fs.access(source)
  } catch (error) {
    console.warn('[copyHtaccess] .htaccess not found, skipping copy.')
    return
  }

  try {
    await fs.mkdir(resolve(projectRoot, 'dist'), { recursive: true })

    // Clean up any non-hidden htaccess artifact produced by the build
    await fs.unlink(legacyTarget).catch(() => {})

    await fs.copyFile(source, target)
    console.log('[copyHtaccess] Copied .htaccess into dist/.htaccess')
  } catch (error) {
    console.error('[copyHtaccess] Failed to copy .htaccess:', error)
    process.exitCode = 1
  }
}

copyHtaccess()
