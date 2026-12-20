export type Platform = '端游' | '手游' | '待核'

export type MetricBasis = 'cumulative' | 'weekly_delta'

export type NavTab = 'ranking' | 'rules' | 'links' | 'insights'

export type ThemeMode = 'dark' | 'light'

export interface WorkMetrics {
  view: number
  reply: number
  danmaku: number
  favorite: number
  coin: number
  like: number
  share: number
}

export interface ScoreBreakdown {
  P: number
  A: number
  B: number
  C: number
  D: number
  viewTerm: number
  replyTerm: number
  coinTerm: number
  favoriteTerm: number
  rawScore: number
}

export interface RankedWork {
  rank: number
  score: number
  bvid: string
  aid: number
  title: string
  short_title: string
  author: string
  server: string
  platform: Platform
  category: string
  summary: string
  tags: string[]
  meme_ref: string | null
  source_url: string
  published_at: string
  published_date: string
  observed_at: string
  duration: number
  part_count: number
  web_cover_url: string
  metrics: WorkMetrics
  breakdown: ScoreBreakdown
}

export interface IssueStats {
  total_works: number
  pc_works: number
  mobile_works: number
  pending_works: number
  authors: number
  total_views: number
  excluded_noise: number
  excluded_low_views?: number
  skipped_invalid: number
}

export interface RankingIssue {
  id: string
  number: string
  title: string
  label: string
  metric_basis: MetricBasis
  minimum_views?: number
  basis_label: string
  period: {
    begin: string
    end: string
    label: string
    timezone: string
  }
  published_at: string
  date: string
  observed_at: string
  picks_updated_at?: string
  deck: string
  intro: string
  stats: IssueStats
  top_authors: Array<{ name: string; count: number }>
  pick_extras: RankedWork[]
  works: RankedWork[]
}

export interface FriendLink {
  name: string
  url: string
  display_host?: string
  tag?: string
  desc?: string
}

export interface SiteConfig {
  site_name: string
  site_en: string
  tagline: string
  sub_tagline: string
  site_url: string
  github_url?: string
  feedback?: {
    video_url?: string
    qq_group?: {
      number: string
      url: string
    }
  }
  friend_links: FriendLink[]
  qr: {
    enabled: boolean
    source: 'website' | 'original' | 'custom'
    custom_url: string
  }
}

export interface RuleInfo {
  id: string
  name: string
  formula: string
  coefficients: Record<string, string>
  rounding: string
  tie_break: string
  zero_handling: string
  delta_policy: string
  sources: string[]
}

export interface RankingDataset {
  schema: string
  built_at: string
  site: SiteConfig
  rule: RuleInfo
  issues: RankingIssue[]
}
