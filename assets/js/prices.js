/*
  MopStars prices. Change the numbers here and both the homepage price
  checker and the booking form update.

  A price is: from + (bedrooms - 1) x perBed + (bathrooms - 1) x perBath
  "from" covers 1 bedroom and 1 bathroom.
*/
window.MOPSTARS = {
  // Where booking requests are sent (your Formspree form).
  formEndpoint: "https://formspree.io/f/xjknrkzl",

  services: [
    { id: "regular", name: "Regular home clean", desc: "Kitchen, bathrooms, dusting, vacuum and mop", from: 120, perBed: 15, perBath: 20, best: true },
    { id: "deep", name: "Deep clean", desc: "Behind furniture, grout, vents and skirting", from: 250, perBed: 30, perBath: 35 },
    { id: "move", name: "Move in / move out", desc: "End of tenancy clean for tenants and landlords", from: 280, perBed: 40, perBath: 40 },
    { id: "spring", name: "Spring clean", desc: "Interior windows, curtains, high dusting", from: 200, perBed: 25, perBath: 25 },
    { id: "commercial", name: "Office and commercial", desc: "After hours, tailored to your site", from: null }
  ],

  // Discounts apply to regular home cleans only
  frequencies: [
    { id: "oneoff", name: "One-off", off: 0, note: "Just this once" },
    { id: "weekly", name: "Weekly", off: 0.15, note: "Save 15%" },
    { id: "fortnightly", name: "Fortnightly", off: 0.10, note: "Save 10%" },
    { id: "monthly", name: "Monthly", off: 0.05, note: "Save 5%" }
  ],

  extras: [
    { id: "oven", name: "Inside oven", price: 45, desc: "Racks, trays, glass door and inside walls degreased and wiped clean." },
    { id: "fridge", name: "Inside fridge", price: 30, desc: "We take everything out, wipe and sanitise the shelves, drawers and door seals, then put it all back." },
    { id: "rangehood", name: "Rangehood and stovetop", price: 25, desc: "Rangehood filters soaked and degreased, plus a deep clean of the stovetop." },
    { id: "cupboards", name: "Inside cupboards", price: 40, desc: "Inside kitchen cupboards and drawers wiped out. Works best when they are empty." },
    { id: "windows", name: "Interior windows", price: 50, desc: "Inside glass, sills and window tracks. Outside glass is not included." },
    { id: "blinds", name: "Blinds and sills", price: 30, desc: "Blinds dusted slat by slat and window sills wiped down." },
    { id: "balcony", name: "Balcony or patio", price: 35, desc: "Deck swept and mopped, railings and outdoor furniture wiped." },
    { id: "linen", name: "Linen change", price: 20, desc: "Beds stripped and remade with your fresh linen. Washing is not included." }
  ],

  // Arrival windows customers can ask for. You confirm the exact time.
  slots: [
    { time: "8:00 am", part: "Morning" },
    { time: "10:30 am", part: "Morning" },
    { time: "1:00 pm", part: "Afternoon" },
    { time: "3:30 pm", part: "Afternoon" }
  ],

  // How many days ahead people can pick
  daysAhead: 14,

  price(serviceId, beds, baths) {
    const s = this.services.find((x) => x.id === serviceId);
    if (!s || s.from == null) return null;
    return s.from + (beds - 1) * s.perBed + (baths - 1) * s.perBath;
  }
};
