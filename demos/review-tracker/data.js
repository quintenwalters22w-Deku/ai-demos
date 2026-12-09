// Example data only. Every name, review and number below is made up for this demo.
window.DEMO_DATA = {
  business: {
    name: "Saguaro Ridge Plumbing & Heating",
    owner: "Dana Whitfield",
    phone: "(520) 555-0142",
    email: "office@example.com",
    city: "Tucson, AZ",
    hours: "Mon-Sat 7:00 AM - 6:00 PM",
    googleLink: "example.com/review/saguaro-ridge",
    sendFrom: "Saguaro Ridge"
  },
  settings: { delayHours: 3, channel: "Text message", reminderDays: 3, quietStart: "8:00 PM", quietEnd: "8:00 AM", autoReminder: true },
  templates: [
    { id: "t1", name: "Thank you (5 stars)", body: "Thank you, {name}! We're glad the crew took good care of you. Neighbors like you are why we love working in Tucson. - {owner}, {business}" },
    { id: "t2", name: "Thank you (4 stars)", body: "Thanks for the kind words, {name}. We'd love to earn that 5th star next time. If anything could have been better, call us at {phone}. - {owner}" },
    { id: "t3", name: "Make it right (1-3 stars)", body: "{name}, we're sorry we missed the mark. That's not the service we want to give. Please call me directly at {phone} so we can make it right. - {owner}, {business}" },
    { id: "t4", name: "Emergency call thanks", body: "Thank you for trusting us with an emergency, {name}. We're happy we could get there fast. Stay cool out there! - {business}" },
    { id: "t5", name: "Follow-up ask", body: "Thanks again, {name}! If you have a minute, a quick review helps other Tucson families find honest help. - {business}" }
  ],
  // daysAgo is relative to the day the demo is opened so the data always looks fresh.
  reviews: [
    { id: 1, name: "Marcus T.", rating: 5, source: "Google", daysAgo: 1, job: "Water heater replacement", text: "Showed up on time, had the old tank out and the new one in before lunch. Cleaned up better than I'd have done myself.", replied: false },
    { id: 2, name: "Priya S.", rating: 5, source: "Google", daysAgo: 2, job: "Slab leak repair", text: "Found a slab leak two other companies missed. Honest quote and no pressure. Highly recommend.", replied: false },
    { id: 3, name: "Gary L.", rating: 2, source: "Yelp", daysAgo: 3, job: "Garbage disposal", text: "Work was fine but the tech arrived about 90 minutes after the window. Nobody called to let me know.", replied: false },
    { id: 4, name: "Elena R.", rating: 5, source: "Facebook", daysAgo: 4, job: "Sewer line camera inspection", text: "They showed me the camera footage and explained everything. Fair price and kind to my dog.", replied: true, reply: "Thank you, Elena! We're glad the crew took good care of you. - Dana Whitfield, Saguaro Ridge Plumbing & Heating" },
    { id: 5, name: "Tom B.", rating: 4, source: "Google", daysAgo: 6, job: "Faucet install", text: "Good work, tidy and polite. Took a little longer than quoted but the result looks great.", replied: false },
    { id: 6, name: "Rosa M.", rating: 5, source: "Google", daysAgo: 7, job: "Emergency pipe burst", text: "Called at 10 PM with water everywhere. They were here in 40 minutes. Lifesavers.", replied: true, reply: "Thank you for trusting us with an emergency, Rosa. We're happy we could get there fast. - Saguaro Ridge" },
    { id: 7, name: "Jim H.", rating: 1, source: "Yelp", daysAgo: 9, job: "Toilet repair", text: "Still running after the visit. Had to call back and wait another two days.", replied: false },
    { id: 8, name: "Alicia V.", rating: 5, source: "Google", daysAgo: 10, job: "Tankless water heater", text: "Explained my options without upselling. The install is spotless.", replied: true, reply: "Thank you, Alicia! Neighbors like you are why we love working in Tucson. - Dana" },
    { id: 9, name: "Chris D.", rating: 5, source: "Facebook", daysAgo: 12, job: "Drain cleaning", text: "Fast, friendly, fair. Third time using them and always great.", replied: true, reply: "Thanks Chris, we appreciate you coming back! - Saguaro Ridge" },
    { id: 10, name: "Natalie P.", rating: 4, source: "Google", daysAgo: 14, job: "Hose bib replacement", text: "Quick job and fair price. Wish scheduling had been easier to reach by phone.", replied: false },
    { id: 11, name: "Sam O.", rating: 5, source: "Google", daysAgo: 16, job: "Repipe (partial)", text: "Crew of two worked all day in the heat and never complained. Walls patched neatly.", replied: true, reply: "Thank you, Sam! Please thank your family for the cold drinks too. - Dana" },
    { id: 12, name: "Kendra W.", rating: 3, source: "Yelp", daysAgo: 19, job: "Shower valve", text: "Fixed the problem but the quote went up a bit once they opened the wall. Explained why, just a surprise.", replied: true, reply: "Kendra, we're sorry for the surprise. Please call me directly at (520) 555-0142 so we can talk through it. - Dana" },
    { id: 13, name: "Luis A.", rating: 5, source: "Google", daysAgo: 22, job: "Water softener install", text: "Professional start to finish. Answered all my questions and the water already feels different.", replied: true, reply: "Thank you, Luis! - Saguaro Ridge" },
    { id: 14, name: "Bonnie F.", rating: 5, source: "Facebook", daysAgo: 25, job: "Kitchen sink replacement", text: "On time, clean, and the new sink looks fantastic.", replied: true, reply: "Thanks, Bonnie! - Dana" },
    { id: 15, name: "Wes K.", rating: 4, source: "Google", daysAgo: 28, job: "Leak detection", text: "Found the leak quickly. Would have liked a written estimate sooner.", replied: true, reply: "Thanks, Wes. We'll send estimates sooner going forward. - Dana" },
    { id: 16, name: "Dolores N.", rating: 5, source: "Google", daysAgo: 33, job: "Water heater flush", text: "Kind and patient with my questions. Thank you!", replied: true, reply: "Thank you, Dolores! - Saguaro Ridge" },
    { id: 17, name: "Hector G.", rating: 5, source: "Google", daysAgo: 38, job: "Hot water recirculation pump", text: "Hot water at the tap in seconds now. Great install.", replied: true, reply: "Thanks Hector! - Dana" },
    { id: 18, name: "Mia C.", rating: 2, source: "Facebook", daysAgo: 44, job: "Clogged drain", text: "Drain cleared but came back within a week.", replied: true, reply: "Mia, we're sorry. Please call me at (520) 555-0142 so we can make it right. - Dana" },
    { id: 19, name: "Frank J.", rating: 5, source: "Google", daysAgo: 52, job: "Gas line check", text: "Careful, thorough, and honest.", replied: true, reply: "Thank you, Frank! - Saguaro Ridge" },
    { id: 20, name: "Tasha E.", rating: 4, source: "Yelp", daysAgo: 61, job: "Outdoor spigot", text: "Solid work and fair price.", replied: true, reply: "Thanks, Tasha! - Dana" },
    { id: 21, name: "Omar Z.", rating: 5, source: "Google", daysAgo: 74, job: "Toilet install", text: "Quick and spotless.", replied: true, reply: "Thank you, Omar! - Saguaro Ridge" },
    { id: 22, name: "Heather Q.", rating: 3, source: "Google", daysAgo: 88, job: "Pressure regulator", text: "Worked fine but I had to chase a callback for the invoice.", replied: true, reply: "Heather, thanks for telling us. We're tightening up our follow-up. - Dana" },
    { id: 23, name: "Ray U.", rating: 5, source: "Facebook", daysAgo: 101, job: "Water heater install", text: "Best plumber experience I've had in Tucson.", replied: true, reply: "Thank you, Ray! - Dana" },
    { id: 24, name: "Joan Y.", rating: 4, source: "Google", daysAgo: 118, job: "Faucet repair", text: "Friendly and quick.", replied: true, reply: "Thanks, Joan! - Saguaro Ridge" },
    { id: 25, name: "Pete I.", rating: 3, source: "Yelp", daysAgo: 134, job: "Drain cleaning", text: "OK service, a little pricey for a quick job.", replied: true, reply: "Thanks for the honest feedback, Pete. - Dana" },
    { id: 26, name: "Lena X.", rating: 5, source: "Google", daysAgo: 150, job: "Sewer line repair", text: "Big job done right, and they kept me updated each day.", replied: true, reply: "Thank you, Lena! - Saguaro Ridge" },
    { id: 27, name: "Vic R.", rating: 2, source: "Google", daysAgo: 163, job: "Water heater repair", text: "Needed two visits to get it right.", replied: true, reply: "Vic, we're sorry about the second visit. - Dana" },
    { id: 28, name: "Gail M.", rating: 4, source: "Facebook", daysAgo: 174, job: "Shower install", text: "Nice work, a bit of a wait for scheduling.", replied: true, reply: "Thanks, Gail! - Saguaro Ridge" }
  ],
  // status: ready (finished, no request yet) | sent | opened | reviewed
  jobs: [
    { id: "j1", customer: "Denise Archer", job: "Water heater replacement", doneDaysAgo: 0, status: "ready" },
    { id: "j2", customer: "Paul Whitaker", job: "Garbage disposal install", doneDaysAgo: 0, status: "ready" },
    { id: "j3", customer: "Monica Reyes", job: "Slab leak repair", doneDaysAgo: 1, status: "ready" },
    { id: "j4", customer: "Andre Lopez", job: "Drain cleaning", doneDaysAgo: 1, status: "sent" },
    { id: "j5", customer: "Sheila Brandt", job: "Faucet install", doneDaysAgo: 2, status: "sent" },
    { id: "j6", customer: "Kyle Nguyen", job: "Water softener service", doneDaysAgo: 2, status: "opened" },
    { id: "j7", customer: "Ruth Calloway", job: "Toilet repair", doneDaysAgo: 3, status: "opened" },
    { id: "j8", customer: "Ben Ochoa", job: "Emergency pipe repair", doneDaysAgo: 3, status: "reviewed" },
    { id: "j9", customer: "Carmen Diaz", job: "Tankless install", doneDaysAgo: 4, status: "reviewed" },
    { id: "j10", customer: "Walt Peterson", job: "Sewer camera inspection", doneDaysAgo: 5, status: "sent" },
    { id: "j11", customer: "Iris Kaplan", job: "Shower valve replacement", doneDaysAgo: 5, status: "reviewed" },
    { id: "j12", customer: "Dev Patel", job: "Hose bib replacement", doneDaysAgo: 6, status: "ready" }
  ]
};
