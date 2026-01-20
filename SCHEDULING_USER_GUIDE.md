# 📅 Smart Scheduling System - Quick Start Guide

## 🚀 Installation (ONE TIME ONLY)

Run this command in PowerShell:

\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\backend" ; npm install node-cron
\`\`\`

## ▶️ Start the System

### Terminal 1 - Backend
\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\backend"
npm run dev
\`\`\`

Wait for these messages:
- ✅ Server running on port 5000
- ✅ Connected to MongoDB
- ✅ Reminder service started

### Terminal 2 - Frontend
\`\`\`powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\frontend"
npm run dev
\`\`\`

Then open: `http://localhost:5173/scheduling`

---

## 🎯 How to Use Each Feature

### 1️⃣ Set Your Availability (Required First!)

**Steps:**
1. Click **"⏰ My Availability"** tab
2. For each day you're available:
   - Click **"+ Add Time Slot"**
   - Set start time (e.g., 09:00)
   - Set end time (e.g., 17:00)
3. Configure settings:
   - **Buffer Time**: Gap between sessions (default 15 min)
   - **Max Sessions Per Day**: How many sessions you can handle
   - **Require Approval**: Check if you want to manually approve bookings
   - **Allow Instant Booking**: Uncheck to review all requests first
4. Click **"💾 Save Availability"**

---

### 2️⃣ Book a Session with a Mentor

**Steps:**
1. Click **"➕ Book Session"** tab
2. **Select a Mentor** - Click on any mentor card
3. **Fill Session Details:**
   - Session Title (e.g., "React Hooks Tutorial")
   - Topic (e.g., "Frontend Development")
   - Description (optional)
   - Skills (e.g., "React, JavaScript, Hooks")
   - Duration (30, 45, 60, 90, or 120 minutes)
4. **Choose Date & Time:**
   - Pick a date from calendar
   - Click an available time slot (green = available)
5. **Optional - Make Recurring:**
   - Check "🔁 Make this a recurring session"
   - Choose frequency (Weekly/Bi-weekly/Monthly)
   - Set number of occurrences (1-12)
6. Click **"📅 Book Session"**

✅ **Result:** 
- Mentor receives notification
- If instant booking enabled → Session confirmed automatically
- If approval required → Mentor must confirm

---

### 3️⃣ View Your Sessions

#### Calendar View
- Shows all sessions for selected day
- Navigate with **Previous/Next** buttons
- Color-coded status badges
- Quick actions on each session

#### Upcoming View
- All future sessions in chronological order
- Shows role (Mentor 🎓 or Learner 📚)
- Meeting links visible
- Action buttons based on status

---

### 4️⃣ Manage Booking Requests (As Mentor)

When you receive a booking request:

1. Go to **Notifications** → Click notification
2. Or go to **Scheduling → Upcoming**
3. Find the pending booking (yellow/orange badge)
4. Click **"✓ Confirm"** to accept
5. Or click **"✗ Reject"** to decline

✅ **Result:** Learner gets notification of your decision

---

### 5️⃣ Join a Session (Both Roles)

**When:** Join button appears **15 minutes before** session start

**Steps:**
1. Go to **Scheduling → Calendar** or **Upcoming**
2. Find your session (must be confirmed)
3. Click **"🎥 Join Now"** button
4. Jitsi modal opens automatically
5. Start your mentorship session!

**Alternative:** Click **"🔗 Copy Link"** to share meeting URL

---

### 6️⃣ Cancel or Reschedule

#### To Cancel:
1. Find the booking in Calendar or Upcoming
2. Click **"Cancel Booking"**
3. Confirm cancellation
4. Other person receives notification

#### To Reschedule:
1. Cancel existing booking
2. Create new booking with new time
3. Or use the Update feature (coming from edit button)

---

### 7️⃣ Automated Features (No Action Needed!)

#### Smart Reminders 🔔
You'll automatically receive notifications:
- **24 hours before** → "Session tomorrow"
- **1 hour before** → "Session in 1 hour"
- **15 minutes before** → "Get ready to join!"

#### Auto-Complete ✅
- Sessions automatically mark as "completed" after end time
- Both participants receive feedback request
- Go to **Feedback** page to rate each other

#### Conflict Detection ⚠️
- System prevents double-booking
- Shows conflicts in **Conflicts** view
- Suggests alternative times

---

## 📊 Understanding the Stats

Top of page shows:
- **🔜 Upcoming Sessions** - Confirmed future sessions
- **✅ Completed** - Past sessions you've finished
- **📚 As Learner** - Sessions where you're learning
- **🎓 As Mentor** - Sessions where you're teaching

---

## 🎨 Status Colors

- **Green** - Confirmed session
- **Yellow/Orange** - Pending approval
- **Red** - Rejected/Cancelled
- **Blue** - Completed
- **Gray** - No-show

---

## 💡 Pro Tips

1. **Set availability early** - Mentors must set availability before learners can book
2. **Buffer time matters** - Gives you breathing room between sessions
3. **Recurring for regular mentorship** - Great for ongoing learning relationships
4. **Join early** - Join button works 15 min before, get there early to test connection
5. **Leave feedback** - Helps build trust and improves matching
6. **Check notifications** - Important updates arrive as notifications

---

## 🐛 Common Issues

### "No available slots"
→ Mentor hasn't set availability for that day
→ Try different date

### "Can't join session"
→ Wait until 15 minutes before start time
→ Ensure status is "confirmed"

### "Booking requires approval"
→ Mentor has approval setting enabled
→ Wait for mentor to confirm

### "No reminders received"
→ Check backend server is running
→ Look for "Reminder service started" message

---

## 📞 Need Help?

Check these in order:
1. Is backend running? (Server should show port 5000)
2. Is MongoDB connected? (Check backend console)
3. Is frontend running? (Usually port 5173)
4. Any errors in browser console? (F12 → Console)
5. Any errors in backend terminal?

---

## 🎉 Success Checklist

✅ I can set my availability  
✅ I can see available time slots when booking  
✅ I can book a session with a mentor  
✅ I receive notifications for bookings  
✅ I can confirm/reject booking requests  
✅ I receive automated reminders  
✅ Join button appears before session  
✅ Jitsi meeting opens in modal  
✅ Sessions auto-complete  
✅ I receive feedback requests  

**If all checked → System is working perfectly!** 🚀

---

## 🔄 Daily Workflow

### As a Mentor:
1. Set availability once (updates weekly)
2. Receive booking requests
3. Confirm or reject
4. Get reminders
5. Join sessions
6. Receive feedback

### As a Learner:
1. Browse mentors
2. Book sessions
3. Wait for confirmation
4. Get reminders
5. Join sessions
6. Leave feedback

---

**Enjoy your intelligent scheduling system!** ✨
