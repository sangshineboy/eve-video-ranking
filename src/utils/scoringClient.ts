import type { ScoreBreakdown } from '../types/ranking'

export interface ScoringInput {
  view: number
  reply: number
  danmaku: number
  favorite: number
  coin: number
  partCount: number
}

export interface ScoringOutput {
  score: number
  breakdown: ScoreBreakdown
}

function roundHalfUp(value: number, decimals = 0): number {
  if (!Number.isFinite(value) || value < 0) return 0
  const factor = 10 ** decimals
  return Math.floor(value * factor + 0.5 + 1e-12) / factor
}

/** 前端试算引擎：严格对齐 scripts/score.mjs 的 aigirl-weekly-score-v1 */
export function calculateScoreClient(input: ScoringInput): ScoringOutput {
  const V = Math.max(0, Math.floor(Number(input.view) || 0))
  const R = Math.max(0, Math.floor(Number(input.reply) || 0))
  const M = Math.max(0, Math.floor(Number(input.danmaku) || 0))
  const F = Math.max(0, Math.floor(Number(input.favorite) || 0))
  const K = Math.max(0, Math.floor(Number(input.coin) || 0))
  const N = Math.max(1, Math.floor(Number(input.partCount) || 1))

  const P = roundHalfUp(4 / (N + 3), 3)

  if (V === 0 && R === 0 && M === 0 && F === 0 && K === 0) {
    return {
      score: 0,
      breakdown: {
        P,
        A: 1,
        B: 0,
        C: 0,
        D: 1,
        viewTerm: 0,
        replyTerm: 0,
        coinTerm: 0,
        favoriteTerm: 0,
        rawScore: 0,
      },
    }
  }

  const A = V === 0 ? 1 : Math.min(1, (1_000_000 + V) / (2 * V))
  const bDen = V + 10 * K + 50 * R
  const B = bDen === 0 ? 0 : roundHalfUp(Math.min(1, (20 * F + 10 * K) / bDen), 2)
  const cDen = 2 * V + 10 * F + 20 * K
  const C = cDen === 0 ? 0 : roundHalfUp(Math.min(1, (50 * R + M) / cDen), 2)
  const dDen = Math.log10(V + F + K + 10)
  const D = dDen === 0 ? 0 : roundHalfUp(Math.log10(R + M + 10) / dDen, 3)

  const viewTerm = V * P * A
  const replyTerm = R * B * 50
  const coinTerm = K * C * 20
  const favoriteTerm = F * C
  const rawScore = (viewTerm + replyTerm + coinTerm + favoriteTerm) * D
  const score = roundHalfUp(rawScore, 0)

  return {
    score,
    breakdown: {
      P,
      A: Number(A.toFixed(6)),
      B,
      C,
      D,
      viewTerm: Number(viewTerm.toFixed(2)),
      replyTerm: Number(replyTerm.toFixed(2)),
      coinTerm: Number(coinTerm.toFixed(2)),
      favoriteTerm: Number(favoriteTerm.toFixed(2)),
      rawScore: Number(rawScore.toFixed(2)),
    },
  }
}
