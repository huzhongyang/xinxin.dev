import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { deriveExpectedPosts, runSmokeCheck } from './smoke-release.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const smokeScriptPath = path.join(scriptDir, 'smoke-release.mjs')

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildHomeHtml(posts, options = {}) {
  const skeletonMarkup = options.skeleton
    ? '<div role="status" aria-label="笔记加载中"><span class="note note-skeleton" aria-hidden="true"><span class="loading-skeleton"></span></span></div>'
    : posts
        .map(
          post =>
            `<a href="${post.path}" class="note">${post.title} <span aria-hidden="true">→</span></a>`,
        )
        .join('')

  return [
    '<!DOCTYPE html>',
    '<html lang="zh-CN">',
    '<head>',
    '<title>0x7A79 · 合肥全栈开发者</title>',
    '<style>.note-skeleton .loading-skeleton{width:75%;height:1.25rem}</style>',
    '</head>',
    '<body>',
    '<main class="site-main">',
    '<div class="home-page">',
    '<div class="intro"><h1>0x7A79</h1><p class="role">全栈开发者 · 合肥</p></div>',
    `<section aria-labelledby="notes-title" aria-busy="${options.ariaBusy ? 'true' : 'false'}">`,
    `<header><h2 id="notes-title">${posts.length ? '精选笔记' : '开发笔记'}</h2><a href="/writing" class="button"> 全部笔记 </a></header>`,
    skeletonMarkup,
    '</section>',
    '</div>',
    '</main>',
    '</body>',
    '</html>',
  ].join('')
}

function buildWritingHtml(posts, options = {}) {
  const listMarkup = options.skeleton
    ? '<div role="status" aria-label="文章列表加载中"><div class="p-2" aria-hidden="true"><span class="loading-skeleton post-skeleton-title"></span></div></div>'
    : posts
        .map(
          post =>
            `<a href="${post.path}" w-full><div><span class="text-lg font-bold">${post.title}</span><span class="text-sm">2024-11-13</span></div></a>`,
        )
        .join('')

  return [
    '<!DOCTYPE html>',
    '<html lang="zh-CN">',
    '<head>',
    '<title>文章列表 · 0x7A79</title>',
    '<style>.loading-skeleton{opacity:.5}</style>',
    '</head>',
    '<body>',
    '<main class="site-main">',
    '<div class="writing">',
    '<div class="posts">',
    `<div aria-busy="${options.ariaBusy ? 'true' : 'false'}">${listMarkup}</div>`,
    '</div>',
    '</div>',
    '</main>',
    '</body>',
    '</html>',
  ].join('')
}

function buildDetailHtml(post, options = {}) {
  const articleInner = options.soft404
    ? '<p role="status">文章不存在或尚未发布。</p>'
    : (options.customSectionHtml ??
      `<section><div class="markdown-body"><h1>${post.title}</h1>${post.bodyHtml}</div></section>`)

  return [
    '<!DOCTYPE html>',
    '<html lang="zh-CN">',
    '<head>',
    `<title>${options.docTitle ?? `${post.title} · 0x7A79`}</title>`,
    '<style>.loading-skeleton{display:block}</style>',
    '</head>',
    '<body>',
    '<main class="site-main">',
    '<div class="writing reading">',
    '<article>',
    '<a href="/writing" class="router-link-active back"> ← 返回文章列表 </a>',
    articleInner,
    '</article>',
    '</div>',
    '</main>',
    `<script id="__NUXT_DATA__" type="application/json">{"title":"${post.title}","body":"fake payload body"}</script>`,
    '</body>',
    '</html>',
  ].join('')
}

function errorHtml(statusCode = 404, message = '文章不存在或尚未发布。') {
  return `<!doctype html><html lang="zh-CN"><head><title>${statusCode} · 0x7A79</title></head><body><main><p>${message}</p></main></body></html>`
}

function buildBaseRoutes(post) {
  return {
    '/': { body: buildHomeHtml([post]) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify([{ path: post.path, title: post.title, published: true, draft: false }]),
    },
    '/writing': { body: buildWritingHtml([post]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml([post]),
    },
  }
}

function buildRssXml(posts, options = {}) {
  if (options.rawXml !== undefined) return options.rawXml
  const itemsXml = posts
    .map(post =>
      [
        '<item>',
        `<title><![CDATA[${post.title}]]></title>`,
        `<link>https://0x7a79.com${post.path}</link>`,
        `<guid isPermaLink="false">writing${post.path}.md</guid>`,
        `<description><![CDATA[${post.title}]]></description>`,
        '</item>',
      ].join(''),
    )
    .join('')

  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    '<title>我的写作博客</title>',
    '<link>https://0x7a79.com/writing</link>',
    '<description>这是我的个人写作博客的RSS源，包含最新的文章和更新。</description>',
    itemsXml,
    '</channel>',
    '</rss>',
  ].join('')
}

async function startMockSite(routes) {
  const requests = []
  const server = http.createServer((request, response) => {
    const requestUrl = request.url || '/'
    requests.push({ method: request.method, url: requestUrl })
    const route = routes[requestUrl] ?? routes[requestUrl.split('?')[0]]
    if (!route) {
      response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
      response.end(errorHtml(404))
      return
    }
    response.writeHead(route.status ?? 200, {
      'content-type': route.contentType ?? 'text/html; charset=utf-8',
    })
    response.end(route.body)
  })

  await new Promise(resolve => {
    server.listen(0, '127.0.0.1', resolve)
  })

  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  return {
    baseUrl,
    requests,
    async close() {
      await new Promise(resolve => server.close(resolve))
    },
  }
}

function runSmokeCli(args) {
  return new Promise(resolve => {
    execFile(
      process.execPath,
      [smokeScriptPath, ...args],
      { encoding: 'utf8' },
      (error, stdout, stderr) => {
        resolve({
          exitCode: error ? Number(error.code ?? 1) : 0,
          stdout,
          stderr,
        })
      },
    )
  })
}

test('scene 1: historical failure replay (HTTP 200 empty API [] and soft-404 detail) fails with exit code 1', async () => {
  const sortPost = {
    path: '/writing/sort',
    title: '排序',
    bodyHtml: '<p>冒泡排序演示</p>',
  }
  const mockSite = await startMockSite({
    '/': { body: buildHomeHtml([sortPost]) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: '[]',
    },
    '/writing': { body: buildWritingHtml([]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml([sortPost]),
    },
    '/writing/sort': {
      body: buildDetailHtml(sortPost, { soft404: true, docTitle: '文章列表 · 0x7A79' }),
    },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      JSON.stringify({ publicPosts: [{ path: '/writing/sort', title: '排序' }], draftPosts: [] }),
    ])

    assert.equal(cliResult.exitCode, 1)
    assert.match(cliResult.stderr, /empty array \[\]/)
    assert.match(cliResult.stderr, /GET \/writing missing expected public post \/writing\/sort/)
    assert.match(cliResult.stderr, /soft-404 "文章不存在或尚未发布"/)
    assert.ok(mockSite.requests.every(entry => entry.method === 'GET'))
  } finally {
    await mockSite.close()
  }
})

test('scene 1b: detail empty body, title-only, hidden-only, payload-only, and SSR skeleton all fail', async () => {
  const sortPost = {
    path: '/writing/sort',
    title: '排序',
    bodyHtml: '<h1>排序</h1><div hidden>隐藏内容</div><!-- 仅注释 -->',
  }
  const mockSite = await startMockSite({
    '/': { body: buildHomeHtml([sortPost], { skeleton: true }) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify([
        { path: '/writing/sort', title: '排序', published: true, draft: false },
      ]),
    },
    '/writing': { body: buildWritingHtml([sortPost]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml([sortPost]),
    },
    '/writing/sort': {
      body: buildDetailHtml(sortPost, {
        customSectionHtml:
          '<section><div class="markdown-body"><h1>排序</h1><div hidden>隐藏正文</div><span aria-hidden="true">隐藏说明</span><p style="display: none">隐藏样式段落</p><!-- comment --></div></section>',
      }),
    },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      JSON.stringify({ publicPosts: [{ path: '/writing/sort', title: '排序' }], draftPosts: [] }),
    ])

    assert.equal(cliResult.exitCode, 1)
    assert.match(cliResult.stderr, /loading-skeleton/)
    assert.match(cliResult.stderr, /empty SSR article body/)
  } finally {
    await mockSite.close()
  }
})

test('scene 1c: draft leak, extra unknown post, duplicate link, malformed RSS, and malformed fixture fail', async () => {
  const sortPost = {
    path: '/writing/sort',
    title: '排序',
    bodyHtml: '<div class="nested"><div>嵌套正文内容</div></div>',
  }
  const draftPost = {
    path: '/writing/markdown-preview',
    title: 'Markdown 排版预览',
    bodyHtml: '<p>草稿</p>',
  }
  const mockSite = await startMockSite({
    '/': { body: buildHomeHtml([sortPost, sortPost, draftPost]) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify([
        { path: '/writing/sort', title: '排序', published: true, draft: false },
        { path: '/writing/unknown', title: '未知文章', published: true, draft: false },
      ]),
    },
    '/writing': { body: buildWritingHtml([sortPost, draftPost]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml([sortPost], {
        rawXml:
          '<?xml version="1.0"?><rss><channel><title>Blog</title><link>https://0x7a79.com</link><description>desc</description><item><title>broken</channel></rss>',
      }),
    },
    '/writing/sort': { body: buildDetailHtml(sortPost) },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      JSON.stringify({
        publicPosts: [{ path: '/writing/sort', title: '排序' }],
        draftPosts: [{ path: '/writing/markdown-preview', title: 'Markdown 排版预览' }],
      }),
    ])
    assert.equal(cliResult.exitCode, 1)
    assert.match(cliResult.stderr, /duplicate article path \/writing\/sort/)
    assert.match(cliResult.stderr, /leaked draft\/non-public post \/writing\/markdown-preview/)
    assert.match(cliResult.stderr, /unexpected unknown post \/writing\/unknown/)
    assert.match(cliResult.stderr, /unbalanced <item> tags/)

    const malformedFixtureResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      '{}',
    ])
    assert.equal(malformedFixtureResult.exitCode, 1)
    assert.match(malformedFixtureResult.stderr, /publicPosts/)
  } finally {
    await mockSite.close()
  }
})

test('scene 2: normal site with public posts passes (single post, multi-post top-2 home, short body, and --expected-file)', async () => {
  const posts = [
    {
      path: '/writing/third',
      title: '第三篇',
      bodyHtml: '<p>短文</p>',
    },
    {
      path: '/writing/second',
      title: '第二篇',
      bodyHtml: '<div><div>嵌套段落内容，验证不会被首个嵌套 div 截断</div></div>',
    },
    {
      path: '/writing/first',
      title: '第一篇',
      bodyHtml: '<pre><code>console.log("hello")</code></pre>',
    },
  ]
  const mockSite = await startMockSite({
    '/': { body: buildHomeHtml(posts.slice(0, 2)) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify(
        posts.map(post => ({
          path: post.path,
          title: post.title,
          published: true,
          draft: false,
        })),
      ),
    },
    '/writing': { body: buildWritingHtml(posts) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml(posts),
    },
    '/writing/third': { body: buildDetailHtml(posts[0]) },
    '/writing/second': { body: buildDetailHtml(posts[1]) },
    '/writing/first': { body: buildDetailHtml(posts[2]) },
  })

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-release-test-'))
  const fixturePath = path.join(tempDir, 'expected.json')
  fs.writeFileSync(
    fixturePath,
    JSON.stringify({
      publicPosts: posts.map(({ path: postPath, title }) => ({ path: postPath, title })),
      draftPosts: [{ path: '/writing/markdown-preview', title: 'Markdown 排版预览' }],
    }),
  )

  try {
    const cliResult = await runSmokeCli(['--url', mockSite.baseUrl, '--expected-file', fixturePath])
    assert.equal(cliResult.exitCode, 0, cliResult.stderr)
    assert.match(cliResult.stdout, /\[smoke\] PASSED/)
    assert.ok(mockSite.requests.length >= 7)
    assert.ok(mockSite.requests.every(entry => entry.method === 'GET'))
  } finally {
    await mockSite.close()
    fs.rmSync(tempDir, { recursive: true, force: true })
  }

  const derived = deriveExpectedPosts()
  assert.deepEqual(
    derived.publicPosts.map(post => ({ path: post.path, title: post.title })),
    [{ path: '/writing/sort', title: '排序' }],
  )
  assert.ok(derived.draftPosts.some(post => post.path === '/writing/markdown-preview'))
})

test('scene 3: valid empty site with zero public posts passes, while unexpected post or malformed RSS fails', async () => {
  const emptyMockSite = await startMockSite({
    '/': { body: buildHomeHtml([]) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: '[]',
    },
    '/writing': { body: buildWritingHtml([]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: buildRssXml([]),
    },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      emptyMockSite.baseUrl,
      '--expected-json',
      JSON.stringify({
        publicPosts: [],
        draftPosts: [{ path: '/writing/markdown-preview', title: 'Markdown 排版预览' }],
      }),
    ])
    assert.equal(cliResult.exitCode, 0, cliResult.stderr)
    assert.match(cliResult.stdout, /Expected public posts \(0\): \(none\)/)
    assert.match(cliResult.stdout, /\[smoke\] PASSED/)
    assert.ok(emptyMockSite.requests.every(entry => entry.method === 'GET'))

    const directResult = await runSmokeCheck({
      baseUrl: emptyMockSite.baseUrl,
      expected: { publicPosts: [], draftPosts: [] },
    })
    assert.equal(directResult.ok, true)
  } finally {
    await emptyMockSite.close()
  }

  const leakyEmptySite = await startMockSite({
    '/': { body: buildHomeHtml([]) },
    '/api/getAllPosts': {
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify([
        {
          path: '/writing/markdown-preview',
          title: escapeXml('Markdown 排版预览'),
          published: false,
          draft: true,
        },
      ]),
    },
    '/writing': { body: buildWritingHtml([]) },
    '/rss.xml': {
      contentType: 'application/rss+xml; charset=utf-8',
      body: '<not-rss/>',
    },
  })

  try {
    const failResult = await runSmokeCli([
      '--url',
      leakyEmptySite.baseUrl,
      '--expected-json',
      JSON.stringify({
        publicPosts: [],
        draftPosts: [{ path: '/writing/markdown-preview', title: 'Markdown 排版预览' }],
      }),
    ])
    assert.equal(failResult.exitCode, 1)
    assert.match(failResult.stderr, /leaked draft\/non-public post/)
    assert.match(failResult.stderr, /invalid RSS structure/)
  } finally {
    await leakyEmptySite.close()
  }
})

test('scene 4: 5xx detail and getPost failures remain failure signals', async () => {
  const sortPost = { path: '/writing/sort', title: '排序', bodyHtml: '<p>正文</p>' }
  const draftPost = { path: '/writing/markdown-preview', title: 'Markdown 排版预览' }
  const mockSite = await startMockSite({
    ...buildBaseRoutes(sortPost),
    '/writing/sort': { status: 500, body: errorHtml(500, '文章加载失败，请刷新重试。') },
    '/writing/markdown-preview': {
      status: 503,
      body: errorHtml(503, '文章加载失败，请刷新重试。'),
    },
    '/api/getPost?path=%2Fwriting%2Fmarkdown-preview': {
      status: 503,
      contentType: 'application/json; charset=utf-8',
      body: '{}',
    },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      JSON.stringify({
        publicPosts: [{ path: sortPost.path, title: sortPost.title }],
        draftPosts: [{ path: draftPost.path, title: draftPost.title }],
      }),
    ])

    assert.equal(cliResult.exitCode, 1)
    assert.match(cliResult.stderr, /GET \/writing\/sort returned HTTP 500, expected 200/)
    assert.match(
      cliResult.stderr,
      /GET \/writing\/markdown-preview returned HTTP 503, expected 404 \(server\/query failure\)/,
    )
    assert.match(
      cliResult.stderr,
      /GET \/api\/getPost\?path=\/writing\/markdown-preview returned HTTP 503, expected 404 \(server\/query failure\)/,
    )
  } finally {
    await mockSite.close()
  }
})

test('scene 5: 200 null/draft regressions and 404 article body leaks fail', async () => {
  const sortPost = { path: '/writing/sort', title: '排序', bodyHtml: '<p>正文</p>' }
  const draftPost = {
    path: '/writing/markdown-preview',
    title: 'Markdown 排版预览',
    bodyHtml: '<p>草稿</p>',
  }
  const leakPost = { path: '/writing/nuxt', title: 'Nuxt', bodyHtml: '<p>草稿正文</p>' }
  const mockSite = await startMockSite({
    ...buildBaseRoutes(sortPost),
    '/writing/sort': { body: buildDetailHtml(sortPost) },
    '/writing/markdown-preview': { body: buildDetailHtml(draftPost) },
    '/writing/nuxt': { status: 404, body: buildDetailHtml(leakPost) },
    '/api/getPost?path=%2Fwriting%2Fmarkdown-preview': {
      contentType: 'application/json; charset=utf-8',
      body: 'null',
    },
  })

  try {
    const cliResult = await runSmokeCli([
      '--url',
      mockSite.baseUrl,
      '--expected-json',
      JSON.stringify({
        publicPosts: [{ path: sortPost.path, title: sortPost.title }],
        draftPosts: [
          { path: draftPost.path, title: draftPost.title },
          { path: leakPost.path, title: leakPost.title },
        ],
      }),
    ])

    assert.equal(cliResult.exitCode, 1)
    assert.match(
      cliResult.stderr,
      /GET \/writing\/markdown-preview returned HTTP 200, expected 404/,
    )
    assert.match(
      cliResult.stderr,
      /GET \/api\/getPost\?path=\/writing\/markdown-preview returned HTTP 200, expected 404/,
    )
    assert.match(cliResult.stderr, /GET \/writing\/nuxt 404 page rendered an article body/)
  } finally {
    await mockSite.close()
  }
})
