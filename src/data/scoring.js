// Composite priority scoring + per-persona view resolution (PRD §9 / §9A / §9B).
//
// The persona lens is a *hybrid* model over ONE shared item pool - it never
// splits the data. Each active persona applies three layers:
//   1. Re-ranking      - composite score weighted by the persona (scoreItem).
//   2. Relevance filter - items below the persona's relevanceThreshold drop out
//                         of the primary list into an "Also flagged" section.
//   3. Reframing        - whySurfaced / factorChips / recommendation are merged
//                         from personaViews[persona] over the item's base.

// Fixed dollar reference (largest authored impact). Keeping this constant rather
// than deriving it from the live list means the ranking is stable as items are
// executed, snoozed, or dismissed.
export const DOLLAR_REF = 12400

export function dollarFactor(dollarImpact) {
  return Math.min((dollarImpact || 0) / DOLLAR_REF, 1)
}

// score = Σ weight[factor] × factorValue  (dollar factor derived from $ impact)
export function scoreItem(item, weights) {
  if (!weights) return 0
  const f = item.factors || {}
  return (
    (weights.dollar || 0) * dollarFactor(item.dollarImpact) +
    (weights.urgency || 0) * (f.urgency || 0) +
    (weights.blastRadius || 0) * (f.blastRadius || 0) +
    (weights.safety || 0) * (f.safety || 0) +
    (weights.customer || 0) * (f.customer || 0)
  )
}

// Merge personaViews[persona] OVER the item's base - persona overrides win,
// missing fields fall back to base. `relevance` is required on the persona view.
export function resolveView(item, personaId) {
  const base = item.base || {}
  const pv = (item.personaViews && item.personaViews[personaId]) || {}
  return {
    whySurfaced: pv.whySurfaced ?? base.whySurfaced,
    factorChips: pv.factorChips ?? base.factorChips ?? [],
    recommendation: pv.recommendation ?? base.recommendation,
    relevance: pv.relevance ?? 0,
  }
}

const byScoreDesc = (a, b) =>
  b.score - a.score ||
  b.item.dollarImpact - a.item.dollarImpact ||
  (a.item.id < b.item.id ? -1 : 1)

// Resolve every item for the active persona and partition into:
//   primary     - relevance ≥ threshold, ranked by composite score (the focus)
//   alsoFlagged - below threshold, still surfaced (muted, collapsed section)
// Each entry is { item, view, score, relevance, included }.
export function buildPersonaView(items, personaId, personas) {
  const persona = personas[personaId] || {}
  const threshold = persona.relevanceThreshold ?? 0.5
  const weights = persona.weights

  const enriched = items.map((item) => {
    const view = resolveView(item, personaId)
    return {
      item,
      view,
      score: scoreItem(item, weights),
      relevance: view.relevance,
      included: view.relevance >= threshold,
    }
  })

  return {
    primary: enriched.filter((e) => e.included).sort(byScoreDesc),
    alsoFlagged: enriched.filter((e) => !e.included).sort(byScoreDesc),
  }
}

// Kept for any caller that just wants a ranked array (no relevance split).
export function rankItems(items, weights) {
  return items
    .map((item) => ({ item, score: scoreItem(item, weights) }))
    .sort(byScoreDesc)
    .map((x) => x.item)
}
