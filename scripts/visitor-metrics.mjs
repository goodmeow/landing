#!/usr/bin/env node
// Aggregate landing nginx access logs into daily human vs bot/scanner visitor
// counts for /visitor-metrics.json. Run from cron hourly; existing history is
// retained with monotonic (max) merge so container recreation cannot erase
// earlier counts for the same UTC day.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputPath = resolve(root, 'metrics/visitor-metrics.json')
const dockerBin = '/usr/bin/docker'

const BOT_UA =
  /bot|crawl|spider|slurp|headless|python|curl|wget|go-http|okhttp|libwww|scan|fetcher|preview|facebookexternalhit|bytespider|claudebot/i
const SCANNER_PATH =
  /\.(git|svn|hg|env|php|asp|aspx)|wp-|\.well-known|cgi-bin|actuator|vendor\/|config|backup/i
const LOG_LINE =
  /^(\S+) - - \[([^\]]+)\] "([^\]]+)" (\d+) \S+ "[^"]*" "([^"]*)" "([^"]*)"/

const MONTHS = {
  Jan: '01',
  Feb: '02',
  Mar: '03',
  Apr: '04',
  May: '05',
  Jun: '06',
  Jul: '07',
  Aug: '08',
  Sep: '09',
  Oct: '10',
  Nov: '11',
  Dec: '12',
}

function readInputs(argv) {
  const inputs = []
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--input' && argv[index + 1]) {
      inputs.push(readFileSync(argv[index + 1], 'utf8'))
      index += 1
    }
  }
  if (inputs.length > 0) return inputs
  return [
    execFileSync(dockerBin, ['logs', '--since', '30d', 'landing_www'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  ]
}

function emptyDay() {
  return { human: 0, bot: 0, humanIps: new Set(), botIps: new Set() }
}

function parseLogs(text) {
  const days = new Map()
  for (const line of text.split('\n')) {
    const match = LOG_LINE.exec(line)
    if (!match) continue
    const [, ip, timestamp, request, , userAgent, forwarded] = match
    const requestParts = request.split(' ')
    const path = (requestParts[1] ?? '/').split('?')[0]
    const dateMatch = /^(\d{2})\/([A-Za-z]{3})\/(\d{4})/.exec(timestamp)
    if (!dateMatch) continue
    const month = MONTHS[dateMatch[2]]
    if (!month) continue
    const date = `${dateMatch[3]}-${month}-${dateMatch[1]}`
    if (!days.has(date)) days.set(date, emptyDay())
    const day = days.get(date)
    const client = (forwarded || ip).split(',')[0].trim()
    const isBot = BOT_UA.test(userAgent) || SCANNER_PATH.test(path)
    if (isBot) {
      day.bot += 1
      day.botIps.add(client)
    } else {
      day.human += 1
      day.humanIps.add(client)
    }
  }
  return days
}

function readExistingDays() {
  if (!existsSync(outputPath)) return new Map()
  try {
    const parsed = JSON.parse(readFileSync(outputPath, 'utf8'))
    const days = new Map()
    for (const day of parsed.days ?? []) {
      if (typeof day.date !== 'string') continue
      days.set(day.date, {
        human: Number(day.human) || 0,
        bot: Number(day.bot) || 0,
        humanIps: Number(day.humanIps) || 0,
        botIps: Number(day.botIps) || 0,
      })
    }
    return days
  } catch {
    return new Map()
  }
}

const existing = readExistingDays()
const parsed = parseLogs(readInputs(process.argv.slice(2)).join('\n'))

for (const [date, day] of parsed) {
  const previous = existing.get(date) ?? {
    human: 0,
    bot: 0,
    humanIps: 0,
    botIps: 0,
  }
  existing.set(date, {
    human: Math.max(previous.human, day.human),
    bot: Math.max(previous.bot, day.bot),
    humanIps: Math.max(previous.humanIps, day.humanIps.size),
    botIps: Math.max(previous.botIps, day.botIps.size),
  })
}

const days = [...existing.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([date, counts]) => ({ date, ...counts }))

const output = {
  generatedAt: new Date().toISOString(),
  source: 'www.goodmeow.my.id nginx access logs',
  days,
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`)
console.log(
  `visitor metrics updated: ${days.length} day(s), latest ${days.at(-1)?.date ?? '-'} ` +
    `(human ${days.at(-1)?.human ?? 0}, bot ${days.at(-1)?.bot ?? 0})`,
)
