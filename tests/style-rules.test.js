// 樣式寫法檢查：Stylelint 擋不到、但 Vue scoped 會出錯的寫法，在這裡以程式掃描。
// 目前一項：:global(…) 規則內不得再巢狀。
// 原因：SCSS 先展開成「:global(.a) .b」才交給 Vue，Vue 處理 :global 時只保留括號內的選擇器、
// 丟掉括號後面的部分（只剩 .a）；Stylelint 看到的是兩個各自獨立的規則，擋不到。
// 正確寫法：把整串包進 :global(…)，例如 :global(.a .b)。
// 掃描 src/ 下所有 .vue 的 <style> 區塊；先移除 /* */ 與 // 註解（保留換行，行號不變）；
// 以大括號計數找出 :global(…) 後面緊接 { 的區塊結尾，區塊內還有另一個 {（不含 SCSS 的 #{ 插值）即違規。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

// 遞迴列出資料夾內的 .vue 檔，回傳相對於專案根目錄的路徑（以 / 分隔）
function vueFiles(dir) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`
    if (e.isDirectory()) return vueFiles(p)
    return e.name.endsWith('.vue') ? [p] : []
  })
}

// 把註解換成空白（換行保留），字元數與行數都不變。// 前面是冒號時（例如 url(http://…)）不算註解
function blankComments(source) {
  const blank = (m) => m.replace(/[^\n]/g, ' ')
  return source
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/(^|[^:])(\/\/[^\n]*)/g, (m, head, comment) => head + blank(comment))
}

// 找出 CSS 內「:global(…) { … }」且區塊內還有巢狀 { 的位置，回傳 :global 開頭的字元位置清單。
// 括號用計數配對（:global 內可以有 :not(.b) 等巢狀括號）
function findNestedGlobal(css) {
  const found = []
  const start = /:global\(/g
  let m
  while ((m = start.exec(css))) {
    // 找到 :global( 對應的右括號
    let i = m.index + m[0].length
    let depth = 1
    while (i < css.length && depth > 0) {
      if (css[i] === '(') depth++
      else if (css[i] === ')') depth--
      i++
    }
    if (depth !== 0) continue
    // 右括號後（可有空白）必須緊接 {，才是規則的完整選擇器結尾
    while (/\s/.test(css[i] ?? '')) i++
    if (css[i] !== '{') continue
    // 大括號計數找出對應的 }，區塊內出現另一個 {（SCSS 的 #{ 插值不算）即為巢狀
    let braces = 1
    let nested = false
    for (let j = i + 1; j < css.length && braces > 0; j++) {
      if (css[j] === '{') {
        if (css[j - 1] !== '#') nested = true
        braces++
      } else if (css[j] === '}') braces--
    }
    if (nested) found.push(m.index)
  }
  return found
}

// 掃描一個 .vue 檔的所有 <style> 區塊，回傳違規行號清單（行號對應原檔）
function nestedGlobalLines(vueSource) {
  const lines = []
  const styleBlock = /<style\b[^>]*>([\s\S]*?)<\/style>/g
  let block
  while ((block = styleBlock.exec(vueSource))) {
    const bodyStart = block.index + block[0].indexOf('>') + 1
    const css = blankComments(block[1])
    for (const pos of findNestedGlobal(css)) {
      lines.push(vueSource.slice(0, bodyStart + pos).split('\n').length)
    }
  }
  return lines
}

describe('樣式寫法檢查', () => {
  it(':global(…) 規則內不得再巢狀', () => {
    const violations = []
    for (const file of vueFiles('src')) {
      for (const line of nestedGlobalLines(readFileSync(join(root, file), 'utf-8'))) {
        violations.push(
          `${file}:${line} 的 :global(…) 內不得再巢狀，Vue 會丟掉後半段；請把整串包進 :global(…)，例如 :global(.a .b)`,
        )
      }
    }
    expect(violations, violations.join('\n')).toEqual([])
  })
})
