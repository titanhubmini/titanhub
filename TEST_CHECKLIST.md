# TitanHub Test Checklist

## Dashboard
- [ ] Shows real agent count (not 0)
- [ ] Shows real session count
- [ ] Shows real token usage
- [ ] Auto-refreshes every 30 seconds
- [ ] Manual refresh button works
- [ ] Quick action links work

## Agents Page
- [ ] Shows all active agents
- [ ] Displays agent status (working/idle/completed)
- [ ] Shows token usage per agent
- [ ] Shows what each agent is doing
- [ ] Auto-refreshes every 10 seconds
- [ ] Shows sub-agent relationships (parent-child)
- [ ] "View Logs" button works
- [ ] "Details" button works

## Sessions Page
- [ ] Lists all active sessions
- [ ] Shows token usage with progress bars
- [ ] Displays session age
- [ ] Shows input/output token counts
- [ ] Auto-refreshes every 30 seconds
- [ ] Color coding works (green/yellow/red)

## System Page
- [ ] Gateway status shows online
- [ ] Channel status displays
- [ ] Connected nodes list
- [ ] Auto-refreshes every 30 seconds

## Cron Page
- [ ] Lists scheduled tasks
- [ ] Shows schedule expression
- [ ] Enable/disable buttons work
- [ ] Next run time displays
- [ ] Auto-refreshes every 30 seconds

## Chat Page
- [ ] Connects to OpenClaw gateway
- [ ] Shows connection status (green dot)
- [ ] Can send messages
- [ ] Receives real responses (not simulated)
- [ ] Message history displays
- [ ] Timestamps show correctly

## Tasks Page
- [ ] Shows all TitanHub tasks
- [ ] Can add new tasks
- [ ] Can mark tasks complete
- [ ] Can delete tasks
- [ ] Filter by status works
- [ ] Tasks persist in localStorage

## Memory Page
- [ ] Loads from actual MEMORY.md files
- [ ] Displays memory/*.md files
- [ ] Search functionality works
- [ ] Can add new memories (appends to MEMORY.md)
- [ ] Shows file sources
- [ ] Auto-refreshes every minute

## Projects Page
- [ ] Lists all projects (IWHL, LSA, TitanHub)
- [ ] Shows project status
- [ ] Task counts display
- [ ] Progress bars work

## Office Page
- [ ] Pixel art office displays
- [ ] Agents shown in office
- [ ] Hover states work
- [ ] Status indicators update

## Settings Page
- [ ] Theme toggle works
- [ ] Notification preferences save
- [ ] Chat settings work

## General
- [ ] No console errors
- [ ] All pages load without crashes
- [ ] Sidebar navigation works
- [ ] Responsive on different screen sizes
- [ ] Dark theme consistent across pages
- [ ] Loading states display properly
- [ ] Error states handle gracefully

---

**Test URL:** http://localhost:3001

**Last Updated:** 2026-02-16
