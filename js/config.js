/* =====================================================================
   GYM SITE CONFIG — edit this file to rebrand the whole website.
   No build step needed for changes here: just save and refresh.
   ===================================================================== */
window.GYM_CONFIG = {
  // ---- Brand (placeholder until the client shares details) ----------
  brand: "TITAN",                     // big wordmark in logo
  brandSub: "FITNESS CLUB",           // small line under wordmark
  fullName: "Titan Fitness Club",     // used in WhatsApp messages

  // ---- WhatsApp -------------------------------------------------------
  // Country code + number, digits only (no +, spaces or dashes).
  // e.g. India 98765 43210  ->  "919876543210"
  whatsapp: "919999999999",
  phoneDisplay: "+91 99999 99999",

  // ---- Location & timings --------------------------------------------
  address: "Main Road, City Centre, India",
  hours: [
    { days: "Mon – Sat", time: "5:00 AM – 11:00 PM" },
    { days: "Sunday", time: "7:00 AM – 1:00 PM" }
  ],

  // ---- Membership durations (shown as a toggle) -----------------------
  durations: [
    { months: 1, label: "1 Month" },
    { months: 3, label: "3 Months" },
    { months: 6, label: "6 Months" },
    { months: 12, label: "12 Months" }
  ],
  defaultDuration: 3,

  // ---- Membership plans: price = TOTAL for that duration (₹) ----------
  plans: [
    {
      id: "essential",
      name: "Essential",
      tagline: "Everything you need to start strong.",
      prices: { 1: 1499, 3: 3999, 6: 6999, 12: 11999 },
      features: [
        "Full gym floor access",
        "Cardio & strength zones",
        "Fitness assessment on joining",
        "Locker & shower access"
      ]
    },
    {
      id: "performance",
      name: "Performance",
      popular: true,
      tagline: "Train smarter with coaching & classes.",
      prices: { 1: 2499, 3: 6499, 6: 11999, 12: 19999 },
      features: [
        "Everything in Essential",
        "Unlimited group classes",
        "Monthly progress review",
        "Personalised workout plan",
        "Steam & recovery zone"
      ]
    },
    {
      id: "elite",
      name: "Elite Personal",
      tagline: "1-on-1 coaching for serious results.",
      prices: { 1: 4999, 3: 13499, 6: 24999, 12: 44999 },
      features: [
        "Everything in Performance",
        "Dedicated personal trainer",
        "Custom diet & nutrition plan",
        "Body composition scans",
        "Priority slot booking"
      ]
    }
  ],

  // ---- Feature comparison table (true / false / text) -----------------
  compare: [
    ["Gym floor access", true, true, true],
    ["Locker & shower", true, true, true],
    ["Group classes", false, "Unlimited", "Unlimited"],
    ["Workout plan", "Starter", "Personalised", "Fully custom"],
    ["Progress review", false, "Monthly", "Weekly"],
    ["Personal trainer", false, false, true],
    ["Diet & nutrition plan", false, false, true],
    ["Steam & recovery", false, true, true]
  ],

  // ---- Weekly class schedule -----------------------------------------
  schedule: {
    Mon: [["06:00", "Strength Foundations", "60 min"], ["07:30", "HIIT Burn", "45 min"], ["18:30", "Power Lifting", "60 min"], ["20:00", "Mobility Flow", "45 min"]],
    Tue: [["06:00", "CrossFit WOD", "60 min"], ["08:00", "Yoga Stretch", "60 min"], ["19:00", "Boxing Conditioning", "60 min"]],
    Wed: [["06:00", "Strength Foundations", "60 min"], ["07:30", "Spin & Core", "45 min"], ["18:30", "HIIT Burn", "45 min"], ["20:00", "Yoga Stretch", "60 min"]],
    Thu: [["06:00", "CrossFit WOD", "60 min"], ["18:30", "Power Lifting", "60 min"], ["20:00", "Mobility Flow", "45 min"]],
    Fri: [["06:00", "HIIT Burn", "45 min"], ["07:30", "Strength Foundations", "60 min"], ["19:00", "Boxing Conditioning", "60 min"]],
    Sat: [["07:00", "Team Bootcamp", "75 min"], ["09:00", "Yoga Stretch", "60 min"], ["17:30", "Open Gym Challenge", "90 min"]],
    Sun: [["08:00", "Recovery & Mobility", "60 min"]]
  }
};
