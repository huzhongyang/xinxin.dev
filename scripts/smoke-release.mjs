import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(scriptDir, '..')
const DEFAULT_BASE_URL = 'https://www.0x7a79.com'
const DEFAULT_TIMEOUT_MS = 15000
const UNKNOWN_POST_PATH = '/writing/__smoke_missing_post__'

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

function normalizeBaseUrl(rawUrl) {
  let parsedUrl
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    throw new Error(`Invalid target URL: "${rawUrl}"`)
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol "${parsedUrl.protocol}" in "${rawUrl}"`)
  }
  return rawUrl.replace(/\/+$/, '')
}

function normalizePostPath(rawPath) {
  if (typeof rawPath !== 'string') return ''
  const trimmed = rawPath.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed)
      return parsed.pathname.replace(/\/+$/, '') || '/'
    } catch {
      return ''
    }
  }
  const withoutHashOrQuery = trimmed.split(/[?#]/)[0]
  return withoutHashOrQuery.replace(/\/+$/, '') || '/'
}

function isArticlePath(postPath) {
  return postPath.startsWith('/writing/') && postPath.length > '/writing/'.length
}

export function parseArgs(argv) {
  const options = {
    baseUrl: process.env.SMOKE_BASE_URL || DEFAULT_BASE_URL,
    expectedFile: null,
    expectedJson: null,
    timeoutMs: DEFAULT_TIMEOUT_MS,
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--url') {
      const nextValue = argv[index + 1]
      if (!nextValue || nextValue.startsWith('--')) {
        throw new Error('Missing value for --url')
      }
      options.baseUrl = nextValue
      index += 1
    } else if (arg.startsWith('--url=')) {
      const value = arg.slice('--url='.length)
      if (!value) throw new Error('Missing value for --url=')
      options.baseUrl = value
    } else if (arg === '--expected-file') {
      const nextValue = argv[index + 1]
      if (!nextValue || nextValue.startsWith('--')) {
        throw new Error('Missing value for --expected-file')
      }
      options.expectedFile = nextValue
      index += 1
    } else if (arg.startsWith('--expected-file=')) {
      const value = arg.slice('--expected-file='.length)
      if (!value) throw new Error('Missing value for --expected-file=')
      options.expectedFile = value
    } else if (arg === '--expected-json') {
      const nextValue = argv[index + 1]
      if (!nextValue || nextValue.startsWith('--')) {
        throw new Error('Missing value for --expected-json')
      }
      options.expectedJson = nextValue
      index += 1
    } else if (arg.startsWith('--expected-json=')) {
      const value = arg.slice('--expected-json='.length)
      if (!value) throw new Error('Missing value for --expected-json=')
      options.expectedJson = value
    } else if (arg === '--timeout-ms') {
      const nextValue = argv[index + 1]
      if (!nextValue || nextValue.startsWith('--')) {
        throw new Error('Missing value for --timeout-ms')
      }
      options.timeoutMs = Number(nextValue)
      index += 1
    } else if (arg.startsWith('--timeout-ms=')) {
      options.timeoutMs = Number(arg.slice('--timeout-ms='.length))
    } else {
      throw new Error(`Unknown CLI argument: "${arg}"`)
    }
  }

  if (options.expectedFile && options.expectedJson) {
    throw new Error('Specify only one of --expected-file or --expected-json')
  }
  if (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0) {
    throw new Error(`Invalid --timeout-ms value: "${options.timeoutMs}"`)
  }
  options.baseUrl = normalizeBaseUrl(options.baseUrl)
  return options
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return { hasFrontmatter: false, data: {} }

  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#') || /^\s+/.test(line)) continue
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) continue
    const key = line.slice(0, colonIndex).trim()
    let value = line.slice(colonIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1)
    }
    if (value === 'true') data[key] = true
    else if (value === 'false') data[key] = false
    else data[key] = value
  }
  return { hasFrontmatter: true, data }
}

function parseTimestamp(value) {
  if (!value) return 0
  const parsed = Date.parse(String(value))
  return Number.isNaN(parsed) ? 0 : parsed
}

function getConfiguredWritingSource(repoRoot) {
  const configPath = path.join(repoRoot, 'content.config.ts')
  if (!fs.existsSync(configPath)) {
    throw new Error(
      `Missing content.config.ts at ${configPath}; pass --expected-file or --expected-json`,
    )
  }
  const configText = fs.readFileSync(configPath, 'utf8')
  const writingBlockMatch = configText.match(
    /writing\s*:\s*defineCollection\s*\(\s*\{([\s\S]*?)\}\s*\)/,
  )
  if (!writingBlockMatch) {
    throw new Error(
      'Cannot locate writing collection in content.config.ts; pass --expected-file or --expected-json',
    )
  }
  const sourceMatch = writingBlockMatch[1].match(/source\s*:\s*(['"])([^'"]+)\1/)
  if (!sourceMatch) {
    throw new Error(
      'Unsupported writing collection source in content.config.ts; pass --expected-file or --expected-json',
    )
  }
  return sourceMatch[2]
}

function collectMarkdownFiles(baseDir, recursive) {
  const collected = []
  for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
    const fullPath = path.join(baseDir, entry.name)
    if (entry.isDirectory()) {
      if (recursive) {
        collected.push(...collectMarkdownFiles(fullPath, true))
      }
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      collected.push(fullPath)
    }
  }
  return collected
}

export function deriveExpectedPosts({ repoRoot = REPO_ROOT } = {}) {
  const contentDir = path.join(repoRoot, 'content')
  const writingDir = path.join(contentDir, 'writing')
  if (!fs.existsSync(writingDir)) {
    throw new Error(
      `Missing content/writing directory at ${writingDir}; pass --expected-file or --expected-json`,
    )
  }

  const configuredSource = getConfiguredWritingSource(repoRoot)
  let includedRelativeFiles = []

  if (!configuredSource.includes('*')) {
    const sourceFilePath = path.resolve(contentDir, configuredSource)
    if (!fs.existsSync(sourceFilePath)) {
      throw new Error(`Configured writing source does not exist: ${configuredSource}`)
    }
    const relativeToWriting = path.relative(writingDir, sourceFilePath).split(path.sep).join('/')
    if (relativeToWriting.startsWith('..')) {
      throw new Error(`Configured writing source is outside content/writing: ${configuredSource}`)
    }
    includedRelativeFiles = [relativeToWriting]
  } else if (configuredSource === 'writing/*.md') {
    includedRelativeFiles = collectMarkdownFiles(writingDir, false).map(filePath =>
      path.relative(writingDir, filePath).split(path.sep).join('/'),
    )
  } else if (configuredSource === 'writing/**/*.md') {
    includedRelativeFiles = collectMarkdownFiles(writingDir, true).map(filePath =>
      path.relative(writingDir, filePath).split(path.sep).join('/'),
    )
  } else {
    throw new Error(
      `Unsupported writing source pattern "${configuredSource}"; pass --expected-file or --expected-json`,
    )
  }

  const includedSet = new Set(includedRelativeFiles)
  const allFiles = collectMarkdownFiles(writingDir, true).map(filePath =>
    path.relative(writingDir, filePath).split(path.sep).join('/'),
  )
  const publicPosts = []
  const draftPosts = []

  for (const relativeFile of allFiles) {
    const markdown = fs.readFileSync(path.join(writingDir, relativeFile), 'utf8')
    const { hasFrontmatter, data } = parseFrontmatter(markdown)
    const slug = relativeFile.replace(/\.md$/, '')
    const postPath = `/writing/${slug}`
    const isIncluded = includedSet.has(relativeFile)
    const isPublished = data.published === true
    const isDraft = data.draft === true

    if (isIncluded && isPublished && !isDraft) {
      if (!hasFrontmatter || typeof data.title !== 'string' || !data.title.trim()) {
        throw new Error(`Public post ${relativeFile} is missing required frontmatter title`)
      }
      publicPosts.push({
        slug,
        path: postPath,
        title: data.title.trim(),
        modified: String(data.modified || data.created || data.date || ''),
        modifiedTimestamp: parseTimestamp(data.modified || data.created || data.date),
      })
    } else {
      const fallbackTitle =
        typeof data.title === 'string' && data.title.trim() ? data.title.trim() : slug
      draftPosts.push({
        slug,
        path: postPath,
        title: fallbackTitle,
      })
    }
  }

  publicPosts.sort((first, second) => {
    if (second.modifiedTimestamp !== first.modifiedTimestamp) {
      return second.modifiedTimestamp - first.modifiedTimestamp
    }
    return first.path.localeCompare(second.path)
  })

  return {
    publicPosts: publicPosts.map(({ slug, path: postPath, title, modified }) => ({
      slug,
      path: postPath,
      title,
      modified,
    })),
    draftPosts,
  }
}

export function validateExpectedManifest(rawManifest) {
  if (!rawManifest || typeof rawManifest !== 'object' || Array.isArray(rawManifest)) {
    throw new Error('Expected manifest must be a JSON object with a "publicPosts" array')
  }
  if (!Array.isArray(rawManifest.publicPosts)) {
    throw new Error('Expected manifest must explicitly provide a "publicPosts" array')
  }
  if (rawManifest.draftPosts !== undefined && !Array.isArray(rawManifest.draftPosts)) {
    throw new Error('Expected manifest "draftPosts" must be an array when provided')
  }

  const publicPosts = []
  const publicPathSet = new Set()
  for (const [index, entry] of rawManifest.publicPosts.entries()) {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Expected publicPosts[${index}] must be an object`)
    }
    const normalizedPath = normalizePostPath(entry.path)
    if (!isArticlePath(normalizedPath)) {
      throw new Error(`Expected publicPosts[${index}] has invalid article path: "${entry.path}"`)
    }
    if (typeof entry.title !== 'string' || !entry.title.trim()) {
      throw new Error(`Expected publicPosts[${index}] (${normalizedPath}) missing non-empty title`)
    }
    if (publicPathSet.has(normalizedPath)) {
      throw new Error(`Expected publicPosts contains duplicate path: ${normalizedPath}`)
    }
    publicPathSet.add(normalizedPath)
    publicPosts.push({
      path: normalizedPath,
      title: entry.title.trim(),
    })
  }

  const draftPosts = []
  const draftPathSet = new Set()
  for (const [index, entry] of (rawManifest.draftPosts ?? []).entries()) {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Expected draftPosts[${index}] must be an object`)
    }
    const normalizedPath = normalizePostPath(entry.path)
    if (!isArticlePath(normalizedPath)) {
      throw new Error(`Expected draftPosts[${index}] has invalid article path: "${entry.path}"`)
    }
    if (publicPathSet.has(normalizedPath)) {
      throw new Error(
        `Expected manifest lists ${normalizedPath} in both publicPosts and draftPosts`,
      )
    }
    if (!draftPathSet.has(normalizedPath)) {
      draftPathSet.add(normalizedPath)
      draftPosts.push({
        path: normalizedPath,
        title: typeof entry.title === 'string' ? entry.title.trim() : normalizedPath,
      })
    }
  }

  return { publicPosts, draftPosts }
}

export function parseExpectedFixture(options) {
  if (options.expectedJson) {
    let parsed
    try {
      parsed = JSON.parse(options.expectedJson)
    } catch (error) {
      throw new Error(`Invalid --expected-json payload: ${error.message}`, { cause: error })
    }
    return validateExpectedManifest(parsed)
  }
  if (options.expectedFile) {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(options.expectedFile, 'utf8'))
    } catch (error) {
      throw new Error(
        `Failed to read --expected-file "${options.expectedFile}": ${error.message}`,
        {
          cause: error,
        },
      )
    }
    return validateExpectedManifest(parsed)
  }
  return validateExpectedManifest(deriveExpectedPosts())
}

function stripHtmlNoise(html) {
  return html
    .replace(/<!--([\s\S]*?)-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '')
}

function extractBalancedElement(html, tagName, openTagRegex) {
  const openMatch = openTagRegex.exec(html)
  if (!openMatch) return null

  const startIndex = openMatch.index
  const openTagEnd = startIndex + openMatch[0].length
  if (openMatch[0].endsWith('/>')) {
    return {
      outerHtml: openMatch[0],
      innerHtml: '',
      startIndex,
      endIndex: openTagEnd,
    }
  }

  const restHtml = html.slice(openTagEnd)
  const tagRegex = new RegExp(`<(/?)${tagName}(?=[\\s/>])[^>]*>`, 'gi')
  let depth = 1

  for (const tagMatch of restHtml.matchAll(tagRegex)) {
    const matchedTag = tagMatch[0]
    const isClosing = tagMatch[1] === '/'
    const isSelfClosing = !isClosing && matchedTag.endsWith('/>')
    if (isClosing) {
      depth -= 1
    } else if (!isSelfClosing) {
      depth += 1
    }
    if (depth === 0) {
      const innerEnd = openTagEnd + tagMatch.index
      const endIndex = innerEnd + matchedTag.length
      return {
        outerHtml: html.slice(startIndex, endIndex),
        innerHtml: html.slice(openTagEnd, innerEnd),
        startIndex,
        endIndex,
      }
    }
  }

  return null
}

function extractScopeHtml(cleanHtml, preferredTag) {
  const preferred = extractBalancedElement(
    cleanHtml,
    preferredTag,
    new RegExp(`<${preferredTag}(?=[\\s>])[^>]*>`, 'i'),
  )
  if (preferred) return preferred.outerHtml

  const mainScope = extractBalancedElement(cleanHtml, 'main', /<main(?=[\s>])[^>]*>/i)
  if (mainScope) return mainScope.outerHtml

  const bodyScope = extractBalancedElement(cleanHtml, 'body', /<body(?=[\s>])[^>]*>/i)
  if (bodyScope) return bodyScope.outerHtml

  return cleanHtml
}

function hasClassToken(tagHtml, classToken) {
  const classMatch = tagHtml.match(/(?:^|\s)class\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
  if (!classMatch) return false
  const rawClasses = classMatch[1] ?? classMatch[2] ?? ''
  return rawClasses.split(/\s+/).includes(classToken)
}

function hasAriaBusyTrue(tagHtml) {
  return /(?:^|\s)aria-busy\s*=\s*(?:"true"|'true'|true)(?:\s|>|$)/i.test(tagHtml)
}

function findLoadingSkeletonReasons(html) {
  const cleanHtml = stripHtmlNoise(html)
  const bodyScope = extractScopeHtml(cleanHtml, 'body')
  const reasons = []

  for (const tagMatch of bodyScope.matchAll(/<[a-z][a-z0-9-]*\b[^>]*>/gi)) {
    const tagHtml = tagMatch[0]
    if (hasClassToken(tagHtml, 'loading-skeleton')) {
      reasons.push('rendered .loading-skeleton element in SSR HTML')
      break
    }
  }

  const mainScope = extractScopeHtml(cleanHtml, 'main')
  for (const tagMatch of mainScope.matchAll(/<[a-z][a-z0-9-]*\b[^>]*>/gi)) {
    if (hasAriaBusyTrue(tagMatch[0])) {
      reasons.push('rendered aria-busy="true" container in SSR HTML')
      break
    }
  }

  return reasons
}

export function extractHrefPaths(html) {
  const cleanHtml = stripHtmlNoise(html)
  const scopeHtml = extractScopeHtml(cleanHtml, 'main')
  const paths = []

  for (const anchorMatch of scopeHtml.matchAll(
    /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi,
  )) {
    const rawHref = anchorMatch[1] ?? anchorMatch[2] ?? ''
    const normalizedPath = normalizePostPath(rawHref)
    if (isArticlePath(normalizedPath)) {
      paths.push(normalizedPath)
    }
  }

  return paths
}

function unwrapCdata(text) {
  return text
    .trim()
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .trim()
}

export function parseRssFeed(xml) {
  const errors = []
  const items = []
  const cleanXml = xml.replace(/<!--([\s\S]*?)-->/g, '')

  if (!/<rss(?=[\s>])[^>]*>/i.test(cleanXml) || !/<\/rss\s*>/i.test(cleanXml)) {
    errors.push('missing <rss>...</rss> root element')
    return { valid: false, errors, items }
  }

  const channelMatch = cleanXml.match(/<channel(?=[\s>])[^>]*>([\s\S]*?)<\/channel\s*>/i)
  if (!channelMatch) {
    errors.push('missing <channel>...</channel> element')
    return { valid: false, errors, items }
  }

  const channelInner = channelMatch[1]
  const channelHeader = channelInner.replace(/<item(?=[\s>])[\s\S]*?<\/item\s*>/gi, '')
  for (const field of ['title', 'link', 'description']) {
    const fieldMatch = channelHeader.match(
      new RegExp(`<${field}(?=[\\s>])[^>]*>([\\s\\S]*?)</${field}\\s*>`, 'i'),
    )
    if (!fieldMatch || !unwrapCdata(fieldMatch[1])) {
      errors.push(`missing non-empty channel <${field}>`)
    }
  }

  const openItemCount = Array.from(channelInner.matchAll(/<item(?=[\s>])[^>]*>/gi)).length
  const closeItemCount = Array.from(channelInner.matchAll(/<\/item\s*>/gi)).length
  if (openItemCount !== closeItemCount) {
    errors.push(`unbalanced <item> tags (open: ${openItemCount}, close: ${closeItemCount})`)
    return { valid: false, errors, items }
  }

  let itemIndex = 0
  for (const itemMatch of channelInner.matchAll(/<item(?=[\s>])[^>]*>([\s\S]*?)<\/item\s*>/gi)) {
    itemIndex += 1
    const itemContent = itemMatch[1]
    const titleMatch = itemContent.match(/<title(?=[\s>])[^>]*>([\s\S]*?)<\/title\s*>/i)
    const linkMatch = itemContent.match(/<link(?=[\s>])[^>]*>([\s\S]*?)<\/link\s*>/i)
    const title = titleMatch ? unwrapCdata(titleMatch[1]) : ''
    const rawLink = linkMatch ? unwrapCdata(linkMatch[1]) : ''
    const normalizedPath = normalizePostPath(rawLink)

    if (!title) {
      errors.push(`RSS item #${itemIndex} missing non-empty <title>`)
    }
    if (!rawLink || !isArticlePath(normalizedPath)) {
      errors.push(`RSS item #${itemIndex} has invalid <link>: "${rawLink}"`)
    } else {
      items.push({ title, rawLink, path: normalizedPath })
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    items,
  }
}

export function extractRssLinks(xml) {
  return parseRssFeed(xml).items.map(item => item.path)
}

export function extractArticleBody(html) {
  const cleanHtml = stripHtmlNoise(html)
  const articleScope = extractScopeHtml(cleanHtml, 'article')

  for (const tagName of ['div', 'section']) {
    const openRegex = new RegExp(
      `<${tagName}(?=[\\s>])[^>]*\\sclass\\s*=\\s*(?:"(?:[^"]*\\s)?markdown-body(?:\\s[^"]*)?"|'(?:[^']*\\s)?markdown-body(?:\\s[^']*)?')[^>]*>`,
      'i',
    )
    const extracted = extractBalancedElement(articleScope, tagName, openRegex)
    if (extracted) {
      return extracted.innerHtml
    }
  }

  return null
}

function isHiddenTagAttrs(attrs) {
  return (
    /(?:^|\s)hidden(?:\s*=|\s|$)/i.test(attrs) ||
    /(?:^|\s)aria-hidden\s*=\s*(?:"true"|'true'|true)(?:\s|$)/i.test(attrs) ||
    /(?:^|\s)style\s*=\s*(?:"[^"]*(?:display\s*:\s*none|visibility\s*:\s*hidden)[^"]*"|'[^']*(?:display\s*:\s*none|visibility\s*:\s*hidden)[^']*')/i.test(
      attrs,
    )
  )
}

function stripHiddenElements(html) {
  let output = html
  const openTagRegex = /<([a-z][a-z0-9-]*)\b([^>]*)>/gi
  let guard = 0

  while (guard < 500) {
    guard += 1
    let removed = false
    for (const match of output.matchAll(openTagRegex)) {
      const tagName = match[1].toLowerCase()
      const attrs = match[2] || ''
      if (!isHiddenTagAttrs(attrs)) continue

      const startIndex = match.index
      if (VOID_TAGS.has(tagName) || match[0].endsWith('/>')) {
        output = `${output.slice(0, startIndex)} ${output.slice(startIndex + match[0].length)}`
      } else {
        const balanced = extractBalancedElement(
          output.slice(startIndex),
          tagName,
          new RegExp(`^<${tagName}(?=[\\s/>])[^>]*>`, 'i'),
        )
        const cutEnd = balanced ? startIndex + balanced.endIndex : startIndex + match[0].length
        output = `${output.slice(0, startIndex)} ${output.slice(cutEnd)}`
      }
      removed = true
      break
    }
    if (!removed) break
  }

  return output
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

export function stripHtml(html) {
  const cleanHtml = stripHtmlNoise(html)
  return decodeHtmlEntities(cleanHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim()
}

function extractVisibleBodyContent(bodyHtml) {
  const visibleHtml = stripHiddenElements(stripHtmlNoise(bodyHtml))
  const withoutPrimaryHeading = visibleHtml.replace(/<h1\b[^>]*>[\s\S]*?<\/h1\s*>/gi, ' ')
  const text = stripHtml(withoutPrimaryHeading)
  return {
    text,
    hasContent: text.length > 0,
  }
}

function extractDocumentTitle(html) {
  const cleanHtml = stripHtmlNoise(html)
  const titleMatch = cleanHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)
  return titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : ''
}

function isValidHtmlDocument(html) {
  const hasHtmlOpen = /<!doctype\s+html/i.test(html) || /<html(?=[\s>])/i.test(html)
  const hasHtmlClose = /<\/html\s*>/i.test(html)
  return hasHtmlOpen && hasHtmlClose
}

function assertPathConsistency({ surface, actualPaths, expectedPaths, draftPathSet, errors }) {
  const expectedSet = new Set(expectedPaths)
  const seen = new Set()
  const duplicates = new Set()

  for (const actualPath of actualPaths) {
    if (seen.has(actualPath)) {
      duplicates.add(actualPath)
    }
    seen.add(actualPath)
  }

  for (const duplicatePath of duplicates) {
    errors.push(`${surface} contains duplicate article path ${duplicatePath}`)
  }

  for (const expectedPath of expectedPaths) {
    if (!seen.has(expectedPath)) {
      errors.push(`${surface} missing expected public post ${expectedPath}`)
    }
  }

  for (const actualPath of seen) {
    if (draftPathSet.has(actualPath)) {
      errors.push(`${surface} leaked draft/non-public post ${actualPath}`)
    } else if (!expectedSet.has(actualPath)) {
      errors.push(`${surface} returned unexpected unknown post ${actualPath}`)
    }
  }
}

async function fetchText(url, timeoutMs) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'user-agent': 'xinxin-dev-release-smoke/1.0',
        accept: '*/*',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    })
    const text = await response.text()
    return {
      ok: true,
      status: response.status,
      headers: response.headers,
      text,
    }
  } catch (error) {
    const detail = error?.cause?.message
      ? `${error.message} (${error.cause.message})`
      : error.message
    return {
      ok: false,
      status: 0,
      error: detail,
      text: '',
    }
  }
}

export async function runSmokeCheck(options = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl || DEFAULT_BASE_URL)
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const expected =
    options.expected !== undefined
      ? validateExpectedManifest(options.expected)
      : validateExpectedManifest(deriveExpectedPosts({ repoRoot: options.repoRoot }))

  const publicPosts = expected.publicPosts
  const draftPosts = expected.draftPosts
  const expectedPaths = publicPosts.map(post => post.path)
  const expectedHomePaths = expectedPaths.slice(0, 2)
  const draftPathSet = new Set(draftPosts.map(post => post.path))
  const expectedTitleByPath = new Map(publicPosts.map(post => [post.path, post.title]))

  const errors = []
  const notes = []
  const summary = {
    baseUrl,
    expectedCount: publicPosts.length,
    apiCount: 0,
    homeLinks: [],
    writingLinks: [],
    rssLinks: [],
    checkedDetails: [],
  }

  notes.push(`Target: ${baseUrl}`)
  notes.push(
    `Expected public posts (${publicPosts.length}): ${expectedPaths.join(', ') || '(none)'}`,
  )

  const homeResponse = await fetchText(`${baseUrl}/`, timeoutMs)
  if (!homeResponse.ok) {
    errors.push(`GET / request failed for ${baseUrl}/: ${homeResponse.error}`)
  } else if (homeResponse.status !== 200) {
    errors.push(`GET / returned HTTP ${homeResponse.status}, expected 200`)
  } else if (!isValidHtmlDocument(homeResponse.text)) {
    errors.push('GET / did not return a valid HTML document')
  } else {
    const visibleHomeText = stripHtml(extractScopeHtml(stripHtmlNoise(homeResponse.text), 'main'))
    if (!visibleHomeText.includes('0x7A79')) {
      errors.push('GET / missing expected brand "0x7A79" in visible content')
    }
    for (const reason of findLoadingSkeletonReasons(homeResponse.text)) {
      errors.push(`GET / SSR HTML ${reason}`)
    }
    const homeLinks = extractHrefPaths(homeResponse.text)
    summary.homeLinks = homeLinks
    assertPathConsistency({
      surface: 'GET /',
      actualPaths: homeLinks,
      expectedPaths: expectedHomePaths,
      draftPathSet,
      errors,
    })
    notes.push(`GET / OK (200), article links: ${homeLinks.join(', ') || '(none)'}`)
  }

  const apiResponse = await fetchText(`${baseUrl}/api/getAllPosts`, timeoutMs)
  if (!apiResponse.ok) {
    errors.push(
      `GET /api/getAllPosts request failed for ${baseUrl}/api/getAllPosts: ${apiResponse.error}`,
    )
  } else if (apiResponse.status !== 200) {
    errors.push(`GET /api/getAllPosts returned HTTP ${apiResponse.status}, expected 200`)
  } else {
    try {
      const parsed = JSON.parse(apiResponse.text)
      if (!Array.isArray(parsed)) {
        errors.push('GET /api/getAllPosts did not return a JSON array')
      } else {
        summary.apiCount = parsed.length
        if (expectedPaths.length > 0 && parsed.length === 0) {
          errors.push(
            `GET /api/getAllPosts returned HTTP 200 with empty array [], expected ${expectedPaths.length} public post(s)`,
          )
        }
        const apiPaths = []
        for (const [index, item] of parsed.entries()) {
          if (!item || typeof item !== 'object' || Array.isArray(item)) {
            errors.push(`GET /api/getAllPosts item #${index + 1} is not an object`)
            continue
          }
          const itemPath = normalizePostPath(item.path)
          const itemTitle = typeof item.title === 'string' ? item.title.trim() : ''
          if (!isArticlePath(itemPath)) {
            errors.push(`GET /api/getAllPosts item #${index + 1} has invalid path "${item.path}"`)
            continue
          }
          if (!itemTitle) {
            errors.push(`GET /api/getAllPosts item ${itemPath} is missing non-empty title`)
          }
          if (item.draft === true || item.published === false) {
            errors.push(`GET /api/getAllPosts leaked draft/unpublished post ${itemPath}`)
          }
          const expectedTitle = expectedTitleByPath.get(itemPath)
          if (expectedTitle && itemTitle && itemTitle !== expectedTitle) {
            errors.push(
              `GET /api/getAllPosts title mismatch for ${itemPath}: got "${itemTitle}", expected "${expectedTitle}"`,
            )
          }
          apiPaths.push(itemPath)
        }
        assertPathConsistency({
          surface: 'GET /api/getAllPosts',
          actualPaths: apiPaths,
          expectedPaths,
          draftPathSet,
          errors,
        })
        notes.push(`GET /api/getAllPosts OK (200), count: ${parsed.length}`)
      }
    } catch (error) {
      errors.push(`GET /api/getAllPosts invalid JSON: ${error.message}`)
    }
  }

  const writingResponse = await fetchText(`${baseUrl}/writing`, timeoutMs)
  if (!writingResponse.ok) {
    errors.push(`GET /writing request failed for ${baseUrl}/writing: ${writingResponse.error}`)
  } else if (writingResponse.status !== 200) {
    errors.push(`GET /writing returned HTTP ${writingResponse.status}, expected 200`)
  } else if (!isValidHtmlDocument(writingResponse.text)) {
    errors.push('GET /writing did not return a valid HTML document')
  } else {
    const visibleWritingText = stripHtml(
      extractScopeHtml(stripHtmlNoise(writingResponse.text), 'main'),
    )
    if (visibleWritingText.includes('文章加载失败，请刷新重试')) {
      errors.push('GET /writing rendered error alert "文章加载失败，请刷新重试"')
    }
    for (const reason of findLoadingSkeletonReasons(writingResponse.text)) {
      errors.push(`GET /writing SSR HTML ${reason}`)
    }
    const writingLinks = extractHrefPaths(writingResponse.text)
    summary.writingLinks = writingLinks
    assertPathConsistency({
      surface: 'GET /writing',
      actualPaths: writingLinks,
      expectedPaths,
      draftPathSet,
      errors,
    })
    notes.push(`GET /writing OK (200), article links: ${writingLinks.join(', ') || '(none)'}`)
  }

  const rssResponse = await fetchText(`${baseUrl}/rss.xml`, timeoutMs)
  if (!rssResponse.ok) {
    errors.push(`GET /rss.xml request failed for ${baseUrl}/rss.xml: ${rssResponse.error}`)
  } else if (rssResponse.status !== 200) {
    errors.push(`GET /rss.xml returned HTTP ${rssResponse.status}, expected 200`)
  } else {
    const parsedRss = parseRssFeed(rssResponse.text)
    if (!parsedRss.valid) {
      for (const rssError of parsedRss.errors) {
        errors.push(`GET /rss.xml invalid RSS structure: ${rssError}`)
      }
    } else {
      const rssLinks = parsedRss.items.map(item => item.path)
      summary.rssLinks = rssLinks
      assertPathConsistency({
        surface: 'GET /rss.xml',
        actualPaths: rssLinks,
        expectedPaths,
        draftPathSet,
        errors,
      })
      notes.push(`GET /rss.xml OK (200), items: ${rssLinks.length}`)
    }
  }

  const detailResults = await Promise.all(
    publicPosts.map(async post => {
      const detailPath = post.path
      const detailResponse = await fetchText(`${baseUrl}${detailPath}`, timeoutMs)
      return { post, detailPath, detailResponse }
    }),
  )

  for (const { post, detailPath, detailResponse } of detailResults) {
    summary.checkedDetails.push(detailPath)
    if (!detailResponse.ok) {
      errors.push(
        `GET ${detailPath} request failed for ${baseUrl}${detailPath}: ${detailResponse.error}`,
      )
      continue
    }
    if (detailResponse.status !== 200) {
      errors.push(`GET ${detailPath} returned HTTP ${detailResponse.status}, expected 200`)
      continue
    }
    if (!isValidHtmlDocument(detailResponse.text)) {
      errors.push(`GET ${detailPath} did not return a valid HTML document`)
      continue
    }
    const cleanDetailHtml = stripHtmlNoise(detailResponse.text)
    const visibleMainText = stripHtml(extractScopeHtml(cleanDetailHtml, 'main'))
    if (visibleMainText.includes('文章不存在或尚未发布')) {
      errors.push(`GET ${detailPath} returned soft-404 "文章不存在或尚未发布"`)
      continue
    }
    if (visibleMainText.includes('文章加载失败，请刷新重试')) {
      errors.push(`GET ${detailPath} rendered error alert "文章加载失败，请刷新重试"`)
      continue
    }
    for (const reason of findLoadingSkeletonReasons(detailResponse.text)) {
      errors.push(`GET ${detailPath} SSR HTML ${reason}`)
    }

    const bodyHtml = extractArticleBody(detailResponse.text)
    if (bodyHtml === null) {
      errors.push(`GET ${detailPath} missing SSR .markdown-body article container`)
      continue
    }

    const visibleBody = extractVisibleBodyContent(bodyHtml)
    if (!visibleBody.hasContent) {
      errors.push(
        `GET ${detailPath} has empty SSR article body (no visible content outside heading/hidden nodes)`,
      )
      continue
    }

    const visibleBodyWithHeading = stripHtml(stripHiddenElements(stripHtmlNoise(bodyHtml)))
    const documentTitle = extractDocumentTitle(detailResponse.text)
    if (!visibleBodyWithHeading.includes(post.title) && !documentTitle.includes(post.title)) {
      errors.push(`GET ${detailPath} missing expected title "${post.title}" in visible HTML`)
      continue
    }

    notes.push(`GET ${detailPath} OK (200), body text length: ${visibleBody.text.length}`)
  }

  const notFoundTargets = [...draftPosts.map(post => post.path), UNKNOWN_POST_PATH].flatMap(
    postPath => [
      { label: postPath, url: `${baseUrl}${postPath}`, isPage: true },
      {
        label: `/api/getPost?path=${postPath}`,
        url: `${baseUrl}/api/getPost?path=${encodeURIComponent(postPath)}`,
        isPage: false,
      },
    ],
  )
  const notFoundResponses = await Promise.all(
    notFoundTargets.map(async ({ label, url, isPage }) => ({
      label,
      isPage,
      response: await fetchText(url, timeoutMs),
    })),
  )
  for (const { label, isPage, response } of notFoundResponses) {
    if (!response.ok) {
      errors.push(`GET ${label} request failed for ${baseUrl}${label}: ${response.error}`)
    } else if (response.status !== 404) {
      const suffix = response.status >= 500 ? ' (server/query failure)' : ''
      errors.push(`GET ${label} returned HTTP ${response.status}, expected 404${suffix}`)
    } else if (isPage) {
      if (!isValidHtmlDocument(response.text)) {
        errors.push(`GET ${label} 404 response did not return a valid HTML document`)
      } else if (extractArticleBody(response.text) !== null) {
        errors.push(`GET ${label} 404 page rendered an article body`)
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    notes,
    summary,
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const executeCli = async () => {
    const options = parseArgs(process.argv.slice(2))
    const expected = parseExpectedFixture(options)
    const result = await runSmokeCheck({
      baseUrl: options.baseUrl,
      expected,
      timeoutMs: options.timeoutMs,
    })
    for (const note of result.notes) {
      process.stdout.write(`[smoke] ${note}\n`)
    }
    if (!result.ok) {
      console.error(`[smoke] FAILED with ${result.errors.length} error(s):`)
      for (const errMessage of result.errors) {
        console.error(`  - ${errMessage}`)
      }
      process.exit(1)
    }
    process.stdout.write('[smoke] PASSED\n')
  }

  executeCli().catch(error => {
    console.error(`[smoke] FATAL: ${error.message}`)
    process.exit(1)
  })
}
