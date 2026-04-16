// Weekly Steps Bar Chart Widget for Scriptable
// Shows step count for each day of the current week

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const now = new Date()
const today = now.getDay()

// Get steps for each day this week
let weeklySteps = []
for (let i = 0; i < 7; i++) {
  let dayDate = new Date(now)
  dayDate.setDate(now.getDate() - (today - i))
  dayDate.setHours(0, 0, 0, 0)
  
  let endDate = new Date(dayDate)
  endDate.setHours(23, 59, 59, 999)
  
  // Don't query future days
  if (dayDate > now) {
    weeklySteps.push(0)
    continue
  }
  
  try {
    let steps = await Health.readCount({
      startDate: dayDate,
      endDate: endDate > now ? now : endDate,
      sampleType: "stepCount"
    })
    weeklySteps.push(steps || 0)
  } catch (e) {
    weeklySteps.push(0)
  }
}

const maxSteps = Math.max(...weeklySteps, 1)

// Build medium widget
let widget = new ListWidget()
widget.backgroundColor = new Color("#000000")
widget.setPadding(12, 12, 12, 12)

// Title row
let titleStack = widget.addStack()
titleStack.layoutHorizontally()
titleStack.centerAlignContent()

let icon = titleStack.addText("🚶")
icon.font = Font.systemFont(14)
titleStack.addSpacer(4)

let title = titleStack.addText("Steps")
title.font = Font.boldSystemFont(14)
title.textColor = Color.white()

titleStack.addSpacer()

// Today's count on the right
let todayCount = titleStack.addText(weeklySteps[today].toLocaleString())
todayCount.font = Font.boldMonospacedSystemFont(14)
todayCount.textColor = new Color("#FF9500")

widget.addSpacer(8)

// Bar chart area
let chartStack = widget.addStack()
chartStack.layoutHorizontally()
chartStack.bottomAlignContent()
chartStack.spacing = 6

const barMaxHeight = 80

for (let i = 0; i < 7; i++) {
  let dayStack = chartStack.addStack()
  dayStack.layoutVertically()
  dayStack.centerAlignContent()
  dayStack.size = new Size(36, barMaxHeight + 20)
  
  // Spacer pushes bar to bottom
  let barHeight = Math.max((weeklySteps[i] / maxSteps) * barMaxHeight, 3)
  let topSpacer = dayStack.addSpacer(barMaxHeight - barHeight)
  
  // Bar
  let barImage = createBar(barHeight, i === today)
  let barEl = dayStack.addImage(barImage)
  barEl.imageSize = new Size(20, barHeight)
  barEl.centerAlignImage()
  
  dayStack.addSpacer(4)
  
  // Day label
  let label = dayStack.addText(days[i])
  label.font = Font.mediumSystemFont(9)
  label.centerAlignText()
  label.textColor = i === today ? new Color("#FF9500") : new Color("#888888")
}

widget.addSpacer(4)

// Updated time
let timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
let updated = widget.addText(`Updated ${timeStr}`)
updated.font = Font.regularSystemFont(8)
updated.textColor = new Color("#444444")
updated.rightAlignText()

if (config.runsInWidget) {
  Script.setWidget(widget)
} else {
  await widget.presentMedium()
}
Script.complete()

// --- Helper ---

function createBar(height, isToday) {
  let ctx = new DrawContext()
  ctx.size = new Size(20, height)
  ctx.opaque = false
  ctx.respectScreenScale = true
  
  let color = isToday ? new Color("#FF9500") : new Color("#FF9500", 0.4)
  ctx.setFillColor(color)
  
  // Rounded top corners
  let path = new Path()
  let r = Math.min(4, height / 2)
  path.addRoundedRect(new Rect(0, 0, 20, height), r, r)
  ctx.addPath(path)
  ctx.fillPath()
  
  return ctx.getImage()
}