# Blog

## 开发与验证

使用 Node.js 26、Bun 1.x 和 Vite+。切换 Node 主版本后应重新安装原生依赖。

```sh
bun install --frozen-lockfile
bun run dev
vp check
bun run typecheck
bun run build
node .output/server/index.mjs
```

Nuxt 负责开发和构建。Vite+ 负责格式、Lint 和提交前检查。类型检查先使用 TypeScript 7，再通过 TypeScript 6 兼容别名运行依赖旧编译器接口的 vue-tsc。

## 发布冒烟检查

在与部署版本一致的工作树中运行，只发 GET，不写数据库。默认检查 `https://www.0x7a79.com`，预览站可用 `--url` 或环境变量 `SMOKE_BASE_URL` 指定。

```sh
bun run smoke:release
bun run smoke:release --url http://127.0.0.1:3000
bun run test:smoke
```

默认按 `content.config.ts` 和 `content/writing/` 推导公开清单。首页展示前两篇，`/writing`、`/api/getAllPosts` 和 `/rss.xml` 应包含全部公开文章且不含草稿，每篇详情必须在初始 HTML 中有正文。仅当清单确认为零篇时才允许空站；清单解析失败、HTTP 异常、结构无效或内容不一致均以非零退出，全部通过退出码为 0。

可用 `--expected-file posts.json` 或 `--expected-json` 传入同形清单，按修改时间降序排列，例如 `{"publicPosts":[{"path":"/writing/sort","title":"排序"}],"draftPosts":[]}`。回放测试仅使用 Node 内置模块和本地 HTTP 服务，无需安装依赖或启动浏览器。

## todo

### P0（先修，影响可用性/发布）

1. [ ] 恢复 Journey 菜单前核对路由大小写
2. [x] 清理旧进度页及 typed.js、ipad-cursor 引用
3. [x] 将 ESLint 迁移至 Vite+，配置提交前检查
4. [x] 统一 Node 版本并验证 better-sqlite3

### P1（强烈建议，影响 SEO/体验）

1. [ ] 文章正文不要包在 `ClientOnly`，恢复 SSR 内容输出
2. [ ] 增加全站和文章级 SEO 元信息（description / OG / Twitter / canonical）
3. [ ] 修复左侧菜单高亮状态同步（前进后退/直接访问场景）
4. [ ] 修复文章列表选中态同步（当前仅初始化一次）
5. [ ] RSS 信息改为可配置（域名、版权年份）并校正更新时间逻辑

### P2（可迭代，提升质量）

1. [ ] 内容 schema 调整为“必要字段 + 可选字段”，兼容测试文档
2. [ ] 统一外链策略（新开页 + `rel="noopener noreferrer"`）
3. [ ] 图片渲染补尺寸或占位，降低 CLS
4. [ ] 清理无效配置警告（`@nuxtjs/google-fonts` 未配置字体）
