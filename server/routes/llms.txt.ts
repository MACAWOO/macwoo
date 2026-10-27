/* eslint-disable @typescript-eslint/no-explicit-any */
import { defineEventHandler, setResponseHeaders } from 'h3'
import { serverSupabase } from '../utils/supabase'

// /llms.txt (https://llmstxt.org): a plain-markdown map of the site for LLM
// crawlers and answer engines. Built per request from Supabase so newly
// published posts, projects and case studies show up without a redeploy.
const SITE = 'https://macawoo.co'

const clean = (s?: string | null) => (s || '').replace(/\s+/g, ' ').trim()
const line = (title: string, path: string, note?: string | null) =>
  `- [${clean(title)}](${SITE}${path})${clean(note) ? `: ${clean(note)}` : ''}`

async function published(table: string, columns: string) {
  const { data, error } = await serverSupabase()
    .from(table)
    .select(columns)
    .eq('published', true)
  if (error) {
    console.error(`llms.txt: failed to load ${table}:`, error)
    return []
  }
  return (data || []) as any[]
}

export default defineEventHandler(async (event) => {
  setResponseHeaders(event, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
  })

  const [blogs, studies, projects] = await Promise.all([
    published('blog_posts', 'slug, title, excerpt, date'),
    published('case_studies', 'slug, title, tagline'),
    published('portfolio_projects', 'slug, title, tagline, subtitle')
  ])
  blogs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))

  const out = [
    '# Macawoo',
    '',
    '> Macawoo is a creative and strategic branding agency based in Kochi, Kerala, India, serving clients across India and the UAE. It offers branding and design, digital marketing, and video production, blending creative work with business strategy to build brands that drive growth.',
    '',
    'Contact: info@macawoo.co, +91 9747477502, or the form at https://macawoo.co/contact.',
    '',
    '## Services',
    '',
    line('Branding & Design', '/services/branding-design', 'Brand strategy, brand identity, packaging design, UI/UX design, corporate design and creative design, delivered through a Discover, Define, Design, Deliver process.'),
    line('Digital Marketing', '/services/digital-marketing', 'Content marketing, performance marketing (Google, Meta, LinkedIn ads), organic marketing (SEO) and social media marketing.'),
    line('Video Production', '/services/video-production', 'Brand films, commercial ads, social reels, corporate explainers, real estate and travel videos, testimonial shoots, FPV drone filming, VFX, post-production, motion graphics and 2D/3D animation.'),
    '',
    '## Company',
    '',
    line('About Macawoo', '/about', 'Who we are, what we believe, and our vision.'),
    line('Portfolio', '/portfolio', 'Selected branding, design and campaign work.'),
    line('Case Studies', '/case-studies', 'Detailed client results: challenge, approach, solution and outcomes.'),
    line('Blog', '/blog', 'Articles on branding, design, marketing and video.'),
    line('Careers', '/careers', 'Open roles at Macawoo.'),
    line('Contact', '/contact', 'Start a project with Macawoo.')
  ]

  if (studies.length) {
    out.push('', '## Case Studies', '', ...studies.map(s => line(s.title, `/case-studies/${s.slug}`, s.tagline)))
  }
  if (projects.length) {
    out.push('', '## Portfolio', '', ...projects.map(p => line(p.title, `/portfolio/${p.slug}`, p.tagline || p.subtitle)))
  }
  if (blogs.length) {
    out.push('', '## Blog Posts', '', ...blogs.map(b => line(b.title, `/blog/${b.slug}`, b.excerpt)))
  }

  out.push(
    '',
    '## Optional',
    '',
    line('Privacy Policy', '/privacy'),
    line('Terms and Conditions', '/terms'),
    line('Sitemap', '/sitemap.xml'),
    ''
  )

  return out.join('\n')
})
