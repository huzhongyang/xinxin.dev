---
title: Markdown 排版预览
published: false
draft: true
description: 从雨后散步到整理照片，检查长文在不同屏幕上的可读性。
created: 2026-12-30 10:00:00
modified: 2026-12-30 10:00:00
author: zy
tags: [Markdown]
stick: false
---

# 雨后的散步笔记

从湖边往回走，**路灯亮了**，水面上还有一点 _蓝色_。原计划走 ~~五公里~~ 三公里，按下 <kbd>⌘</kbd> + <kbd>S</kbd> 保存 `walk.md`。

<mark>记得备份</mark>，<del>删除原图</del>。转义 \*星号\* 与 \_下划线\_，还有雨伞 ☔。

## 沿途记录

[文章列表](/writing) · [外部链接](https://example.org) · <https://example.org/notes/walk>

![散步日记的头像](/images/avatar.png)

### 整理照片

- 按日期分组
  - 湖边
    - 日落前的水面
  - 街角
- 备份原片

1. 选择照片
   1. 校正曝光
   2. 裁剪画面
2. 导出相册

- [x] 写好说明
- [ ] 在手机上检查长标题换行后是否仍与第一行文字对齐

#### 摘录

> 停下脚步，听一听。
>
> > 雨落在叶子上，比落在伞上轻。

##### 导出脚本

```ts
const album = ['lake', 'street'].map(name => ({ name, source: 'https://example.org/photos/2026/12/30/originals/after-the-rain/gallery/index.html' }))
```

```html
<p title="A &amp; B">1 &lt; 2 &amp;&amp; 3 &gt; 2</p>
```

```python
print("湖边", 1 < 2, "A & B")
```

###### 路线明细

| 路段 | 天气 |   距离 | 文件名                           | 观察笔记                                                     |
| :--- | :--: | -----: | :------------------------------- | :----------------------------------------------------------- |
| 湖边 |  阴  | 1.2 km | lake-after-the-rain-20261230.jpg | 湖面上的倒影被风吹散，沿着木栈道慢慢走到尽头才看见远处的灯。 |
| 街角 |  晴  | 1.8 km | street.jpg                       | 路灯刚刚亮起。                                               |

---

距离为估算值[^walk]。

[^walk]: 记录不包含停下拍照的时间。
