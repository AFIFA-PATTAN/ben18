# 🚀 Smart Scheduling System - Setup Guide

## ✅ Installation (Required Once)

### Install node-cron for automated reminders:

\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\backend"
npm install node-cron
\`\`\`

---

## 🎯 Start the System

### Terminal 1 - Backend
\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\backend"
npm run dev
\`\`\`

**Wait for:**
- ✅ Server running on port 5000
- ✅ Connected to MongoDB
- ✅ Reminder service started

### Terminal 2 - Frontend
\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\frontend"
npm run dev
\`\`\`

**Access:** `http://localhost:5173/scheduling`

---

## 📋 Features Implemented

### ✅ Minimal Input Design
- **Dropdowns for everything**: Mentor selection, duration, time slots, recurring options
- **No typing required** except for topic field
- **Auto-populated** slots based on availability
- **Smart defaults**: 60min duration, 15min buffer, instant booking

### ✅ Availability Matching
- Set weekly recurring schedule (per day)
- Auto-detects timezone
- Buffer time between sessions (prevents back-to-back)
- Conflict prevention

### ✅ Instant Booking
- Real-time slot availability
- One-click time selection
- Optional approval mode (mentor can toggle)
- Automatic conflict detection

### ✅ Recurring Sessions
- Weekly, Bi-weekly, Monthly options
- Auto-creates future sessions (2-12 occurrences)
- Each session has unique Jitsi link

### ✅ Jitsi Integration
- Auto-generated meeting rooms
- Unique ID per session
- **Join button appears 15 minutes before** session
- Modal opens for seamless experience

### ✅ Smart Notifications
- **24h reminder** - "Session tomorrow"
- **1h reminder** - "Session in 1 hour"
- **15m reminder** - "Get ready to join!"
- **Auto-complete** - Sessions mark as completed after end time
- **Feedback requests** - Auto-sent after completion
- **Status updates** - Confirm/reject/cancel notifications

### ✅ Conflict Resolution
- Backend prevents double-booking
- Shows error if slot taken
- Auto-filters out booked slots
- Buffer time prevents overlaps

---

## 🎨 User Flow

### As Mentor (Set Availability):

1. Click **"⏰ My Availability"** tab
2. For each day:
   - Click **"+ Add Slot"**
   - Select start time (e.g., 09:00)
   - Select end time (e.g., 17:00)
3. Set buffer time (default 15 min)
4. Click **"💾 Save Availability"**

### As Learner (Book Session):

1. Click **"➕ Book Session"** tab
2. **Select Mentor** from dropdown
3. Enter **Session Topic** (e.g., "React Hooks Tutorial")
4. Choose **Duration** from dropdown (30-120 min)
5. Pick **Date** from calendar
6. **Select Time Slot** from available options (auto-loaded)
7. Optionally check **"🔁 Make this recurring"**
   - Choose frequency (Weekly/Bi-weekly/Monthly)
   - Select number of sessions (2-12)
8. Click **"📅 Book Session"**

### Manage Bookings:

- **Upcoming tab** shows all future sessions
- **Join Now** button appears 15 min before start
- **Confirm/Reject** buttons for pending requests (mentors)
- **Cancel** button for any party

---

## 🔧 API Endpoints

### Availability
- `GET /api/scheduling/availability/:userId` - Get availability
- `POST /api/scheduling/availability` - Save availability

### Bookings
- `GET /api/scheduling/slots/:mentorId?date=...&duration=...` - Get available slots
- `POST /api/scheduling/bookings` - Create booking
- `GET /api/scheduling/bookings` - Get user bookings
- `PUT /api/scheduling/bookings/:id` - Update status
- `DELETE /api/scheduling/bookings/:id` - Cancel booking

---

## 🔔 Automated Features

### Reminders (runs every 5 minutes):
- Checks all confirmed sessions
- Sends notifications at 24h, 1h, 15m before
- Tracks which reminders sent (no duplicates)

### Auto-Complete:
- Sessions past end time → marked "completed"
- Triggers feedback requests to both parties

### Conflict Prevention:
- Backend blocks overlapping bookings
- Checks before creating/updating
- Considers buffer time

---

## 💡 Key Design Decisions

### Minimal Input Fields:
- **Only 2 text inputs**: Topic name, Buffer time
- **Everything else is dropdown/select**: Mentor, Duration, Date, Time, Recurring options
- **No complex forms**: Streamlined wizard approach

### Smart Defaults:
- Duration: 60 minutes (most common)
- Buffer: 15 minutes (prevents fatigue)
- Recurring: 4 occurrences (monthly goal)
- Instant booking: Enabled (faster workflow)

### UX Enhancements:
- Slots auto-refresh when date/duration changes
- Selected slots highlighted
- Join button only shows when appropriate
- Status color-coding (green=confirmed, yellow=pending)
- Loading states prevent double-submission

---

## 🐛 Troubleshooting

### "No slots available"
→ Mentor hasn't set availability for that day
→ All slots are booked
→ Try different date

### Join button not showing
→ Must be within 15 minutes of start time
→ Session must be confirmed (not pending)
→ Check booking status

### Reminders not sending
→ Check backend console for "Reminder service started"
→ Ensure `node-cron` is installed
→ Verify MongoDB connection

### Can't book slot
→ Check if slot already taken (conflict)
→ Verify mentor has availability
→ Ensure date is in future

---

## ✅ Testing Checklist

- [ ] Install node-cron package
- [ ] Backend starts without errors
- [ ] Reminder service logs "started"
- [ ] Frontend accessible at /scheduling
- [ ] Can set availability (mentor)
- [ ] Slots show when booking (learner)
- [ ] Can book session successfully
- [ ] Notification received by mentor
- [ ] Mentor can confirm/reject
- [ ] Recurring creates multiple sessions
- [ ] Join button appears 15min before
- [ ] Jitsi modal opens correctly
- [ ] Sessions auto-complete after end time
- [ ] Feedback requests sent after completion

---

## 📊 Data Models

### Availability
\`\`\`javascript
{
  user: ObjectId,
  timezone: String,
  weeklySlots: [{
    day: Number, // 0=Sun, 6=Sat
    startTime: String, // "09:00"
    endTime: String    // "17:00"
  }],
  bufferMinutes: Number,
  requireApproval: Boolean,
  instantBooking: Boolean
}
\`\`\`

### Booking
\`\`\`javascript
{
  mentor: ObjectId,
  learner: ObjectId,
  topic: String,
  startTime: Date,
  endTime: Date,
  duration: Number,
  status: String, // pending/confirmed/rejected/completed/cancelled
  meetingId: String,
  meetingLink: String,
  isRecurring: Boolean,
  recurringType: String, // weekly/biweekly/monthly
  parentBooking: ObjectId,
  reminders: [{ type: String, sentAt: Date }]
}
\`\`\`

---

## 🎉 Success!

Your Smart Scheduling system is complete with:
- ✅ Minimal input fields (mostly dropdowns)
- ✅ Intelligent availability matching
- ✅ Instant booking with conflict detection
- ✅ Recurring sessions support
- ✅ Automated reminders (24h, 1h, 15m)
- ✅ Jitsi integration with auto-join
- ✅ Smart notifications throughout
- ✅ Clean, themed UI
- ✅ Full backend-frontend integration

**Start the servers and enjoy your automated scheduling platform!** 🚀
