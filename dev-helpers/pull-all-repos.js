#!/usr/bin/env node

const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

const parentDir = path.dirname(process.cwd())

// eslint-disable-next-line no-console
console.log(`\n📦 Scanning for git repositories in: ${parentDir}\n`)

const entries = fs.readdirSync(parentDir)
let pulledCount = 0
let skippedCount = 0

entries.forEach((entry) => {
  const fullPath = path.join(parentDir, entry)

  // Skip non-directories
  if (!fs.statSync(fullPath).isDirectory()) {
    return
  }

  // Check if it's a git repository
  const gitDir = path.join(fullPath, ".git")
  if (fs.existsSync(gitDir)) {
    try {
      // eslint-disable-next-line no-console
      console.log(`⬇️  Pulling ${entry}...`)
      execSync("git pull", { cwd: fullPath, encoding: "utf-8" })
      // eslint-disable-next-line no-console
      console.log(`   ✅ ${entry} updated`)
      pulledCount++
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(`   ⚠️  ${entry} - Pull failed or no changes`)
      skippedCount++
    }
  }
})

// eslint-disable-next-line no-console
console.log(`\n✨ Done! Pulled ${pulledCount} repos, skipped/failed ${skippedCount}\n`)

