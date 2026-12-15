// scatter：作品卡片的「散落」計算（工作單 14，專案規格書 §5.3 散落規則）。
//
// 主要責任：
// 1. createScatter(count, random)：替每一張卡片算出 { level, jitter, tilt }，純函式、不碰瀏覽器。
//    - level：高度級別，-1（上）／0（中）／1（下）；任何連續三張各一（不重複）。
//    - jitter：高度的隨機微調比例，-1～1（實際 px 由使用處乘上 10px 之類的數值）。
//    - tilt：傾斜角度（度），帶正負號；絕對值分三級：微 0.5–1.1、中 2.2–2.8、大 3.8–4.4，任何連續三張各一級。
//      方向規則：相鄰兩張同向時只允許「微＋大」這一組，其他組合一律反向；連續三張不可全部同向。
// 2. 亂數由呼叫端傳入（預設 Math.random），測試時可傳入固定亂數；本檔不呼叫 Math.random 以外的任何東西。
//
// 限制：
// - 只是純函式；使用處（stores/projects.js）必須在 onMounted 之後才呼叫，
//   否則預先產生的 HTML（vite-ssg）與第一次 client render 會因亂數不同而不一致。
// - 本檔不決定 px；錯落高度由使用處的 CSS 決定。

// 傾斜三級的絕對值範圍（度）：微、中、大
export const TILT_RANGES = [
  { min: 0.5, max: 1.1 },
  { min: 2.2, max: 2.8 },
  { min: 3.8, max: 4.4 },
]

// 高度三級
const LEVELS = [-1, 0, 1]

// 從清單中以亂數挑一個；亂數剛好為 1 時夾在最後一個，避免超出範圍
function pick(list, random) {
  return list[Math.min(list.length - 1, Math.floor(random() * list.length))]
}

// 在 [min, max] 之間取值；亂數為 0～1
function between(min, max, random) {
  return min + random() * (max - min)
}

// 算出「任何連續三個都不重複」的序列：前兩個隨機挑、之後每個只剩一個選擇（等於前面第三個）。
// values 為三種可能的值；回傳長度為 count 的陣列
function threeCycle(values, count, random) {
  const result = []
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      result.push(pick(values, random))
    } else if (i === 1) {
      result.push(pick(values.filter((v) => v !== result[0]), random))
    } else {
      result.push(values.find((v) => v !== result[i - 1] && v !== result[i - 2]))
    }
  }
  return result
}

// 這一對相鄰的傾斜級別（0 微、1 中、2 大）是否為「微＋大」，只有這一組可以同向
function isMicroLargePair(a, b) {
  return (a === 0 && b === 2) || (a === 2 && b === 0)
}

/**
 * 替 count 張卡片算出散落結果，回傳 [{ level, jitter, tilt }]（規則見檔頭）。
 * - count：非負整數；0 回傳空陣列；其他值丟出錯誤。
 * - random：回傳 [0, 1) 的函式，預設 Math.random。
 * 副作用：只呼叫 random；不碰瀏覽器。
 */
export function createScatter(count, random = Math.random) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('createScatter 的 count 必須是非負整數')
  }

  const levels = threeCycle(LEVELS, count, random)
  const tiers = threeCycle([0, 1, 2], count, random)

  // 方向：+1 或 -1。第一張隨機；之後預設與前一張反向，
  // 只有「微＋大」這一組才隨機決定同向或反向，且連續三張不可全部同向（前兩張已同向時，第三張一定反向）
  const signs = []
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      signs.push(random() < 0.5 ? -1 : 1)
      continue
    }
    const previous = signs[i - 1]
    const canSame = isMicroLargePair(tiers[i - 1], tiers[i]) && !(i >= 2 && signs[i - 2] === previous)
    const same = canSame && random() < 0.5
    signs.push(same ? previous : -previous)
  }

  return levels.map((level, i) => {
    const { min, max } = TILT_RANGES[tiers[i]]
    return {
      level,
      jitter: between(-1, 1, random),
      tilt: signs[i] * between(min, max, random),
    }
  })
}
