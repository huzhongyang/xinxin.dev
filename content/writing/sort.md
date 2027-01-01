---
title: 排序
published: true
draft: false
description: "用 TypeScript 示例讲解冒泡、选择、插入、快速和堆排序，对比它们的时间复杂度、空间复杂度和稳定性。"
date: 2024-11-13
created: 2024-11-13 21:35:15
modified: 2024-11-13 23:51:43
author: zy
tags:
  - 算法
category:
aliases:
stick: false
---

# 排序

下面先给出常见排序算法的复杂度与稳定性对比，再逐一说明本文涉及的 5 种排序算法。

<img src="/posts/test.awebp" alt="常见排序算法的时间、空间复杂度与稳定性对比表" width="966" height="588" />

表中同时列出了希尔、归并、计数、桶和基数排序，方便横向比较；本文只展开下面 5 种。

> - n: 数据规模. k: 桶的个数. In-place: 占用常数内存, 不占用额外内存. Out-place: 占用额外的内存.
> - 稳定性
>
>   如果 a 原本在 b 前面, 且 a=b. 排序后 a 仍然在 b 前面. 即为稳定
>
>   a 有可能出现在 b 后面. 即为不稳定
>
> - 内排序: 所有操作在内存中完成.
> - 外排序: 数据放在磁盘中, 排序通过磁盘和内存的数据交互进行.

## 冒泡排序 Bubble Sort

> 1. 从头开始比较每一对相邻的元素 -> 执行完成一轮后, 最末尾的元素就是本轮中最大的元素
> 2. 忽略 (1) 中找到的最大元素, 重复执行, 直到元素全部有序.

<img src="/posts/test3.awebp" alt="冒泡排序动图：每轮比较相邻元素，把最大值移到未排序区间末尾" width="826" height="257" loading="lazy" />

动图使用与下方代码相同的示例数组，展示每一轮把当前最大值交换到右侧已排序区间的过程。

```ts
function bubbleSort(arr: number[]): number[] {
  for (let i = 0, len = arr.length; i < len; i++) {
    for (let j = 0; j < len - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
      }
    }
  }
  return arr
}

const arr = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(bubbleSort(arr))
```

### 优化

> 添加标志位, 每次外层循环前重置为`true`, 内层循环又发生位置交换时, 置为`false`.
>
> 如果内层循环没有任何交换发生 -> 排序完成.

```ts
function bubbleSort2(arr: number[]): number[] {
  let done: boolean
  const len = arr.length
  for (let i = 0; i < len - 1; i++) {
    done = true
    for (let j = 0; j < len - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
        done = false
      }
    }
    if (done) return arr
  }
  return arr
}

const arr2 = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(bubbleSort2(arr2))
```

## 选择排序 Selection Sort

> 1. 把数组分为已排序区间和未排序区间, 初始时已排序区间为空.
> 2. 每轮从未排序区间中找到最小元素, 与未排序区间的第一个元素交换.
> 3. 已排序区间向右扩展一位, 重复直到所有元素有序.

<img src="/posts/test1.awebp" alt="选择排序动图：每轮从未排序区间选出最小值并放到已排序区间末尾" width="811" height="248" loading="lazy" />

动图使用与下方代码相同的示例数组，展示每轮选出最小值并交换到左侧已排序区间末尾的过程。

```ts
function selectionSotr(arr: number[]): number[] {
  for (let i = 0, len = arr.length; i < len - 1; i++) {
    let min = i
    for (let j = i + 1; j < len; j++) {
      if (arr[min] > arr[j]) {
        min = j
      }
    }
    [arr[i], arr[min]] = [arr[min], arr[i]]
  }
  return arr
}

const arr3 = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(selectionSotr(arr3))
```

## 插入排序 Insertion Sort

> 1. 从第二个元素开始, 把当前元素看作待插入元素 current.
> 2. 在左侧已排序区间中从后向前比较, 把大于 current 的元素依次后移一位.
> 3. 找到合适位置后插入 current, 已排序区间向右扩展一位, 重复直到全部有序.

<img src="/posts/test2.awebp" alt="插入排序动图：逐个把待插入元素插入左侧已排序区间的正确位置" width="811" height="505" loading="lazy" />

动图使用与下方代码相同的示例数组，展示已排序区间逐步扩大、较大元素依次后移的过程。

```ts
function insertionSort(arr: number[]): number[] {
  for (let i = 1, len = arr.length; i < len; i++) {
    let preIndex = i - 1
    const current = arr[i]
    while (preIndex >= 0 && arr[preIndex] > current) {
      arr[preIndex + 1] = arr[preIndex]
      preIndex -= 1
    }
    arr[preIndex + 1] = current
  }
  return arr
}

const arr4 = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(insertionSort(arr4))
```

## 快速排序 Quick Sort

> 1. 选择一个基准元素 target (一般为首项)
> 2. 将小于等于 target 的所有元素放到左边, 大于 target 的元素放到右边
> 3. 对左右两个子序列递归执行上述过程

<img src="/posts/test4.awebp" alt="快速排序示例：以 6 为基准划分数组，再递归处理左右子序列" width="1094" height="1200" loading="lazy" />

图示以 6 为基准数，把数组划分为左右两部分，再分别递归处理子序列，直到每个元素归位。

```ts
function quickSort(arr: number[]): number[] {
  if (arr.length < 2) return arr
  const target = arr[0]
  const left = []
  const right = []
  for (let i = 1, len = arr.length; i < len; i++) {
    arr[i] > target ? right.push(arr[i]) : left.push(arr[i])
  }
  return quickSort(left).concat(target, quickSort(right))
}

const arr4 = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(quickSort(arr4))
```

示例代码为了直观，使用额外数组保存左右分区；实际工程中常改为原地分区以节省内存。

## 堆排序 Heap Sort

> 1. 把数组构建成大顶堆: 每个父节点都大于或等于它的子节点, 此时堆顶是最大值.
> 2. 把堆顶元素与当前堆的最后一个元素交换, 最大值归位到数组末尾.
> 3. 堆的有效范围减一, 对新的堆顶执行下沉(sift down)恢复大顶堆, 重复直到堆中只剩一个元素.

堆排序可以直接在数组上原地完成. 下标为 i 的节点, 左子节点是 2i + 1, 右子节点是 2i + 2, 父节点是 Math.floor((i - 1) / 2). 建堆的时间复杂度为 O(n), 每次调整堆为 O(log n), 因此整体时间复杂度为 O(n log n), 额外空间复杂度为 O(1), 并且是不稳定排序.

```ts
function heapSort(arr: number[]): number[] {
  const len = arr.length

  function siftDown(start: number, end: number) {
    let root = start
    while (true) {
      let child = root * 2 + 1
      if (child > end) break
      if (child + 1 <= end && arr[child] < arr[child + 1]) child += 1
      if (arr[root] >= arr[child]) break
      const temp = arr[root]
      arr[root] = arr[child]
      arr[child] = temp
      root = child
    }
  }

  for (let i = Math.floor(len / 2) - 1; i >= 0; i--) {
    siftDown(i, len - 1)
  }

  for (let end = len - 1; end > 0; end--) {
    const temp = arr[0]
    arr[0] = arr[end]
    arr[end] = temp
    siftDown(0, end - 1)
  }

  return arr
}

const arr5 = [3, 44, 38, 5, 47, 15, 36, 26, 27, 2, 46, 4, 19, 50, 48]
console.log(heapSort(arr5))
```
