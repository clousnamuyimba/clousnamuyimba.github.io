/**
 * Site-wide settings. Edit these to make the blog yours.
 * Leave a social link as "" to hide it.
 */
export const SITE = {
  name: "Clous",
  tagline: "Notes from the edge of AI, learning and emerging-market tech.",
  author: {
    name: "Clous",
    role: "Creative technologist · Educator · Builder",
    location: "Kampala, Uganda",
    bio:
      "I build technology that works where most of the world actually lives: on shared phones, patchy networks and tight budgets. I write about AI systems, digital learning and the hardware that will carry them.",
  },
  // WhatsApp needs a phone number in international format without "+" or spaces,
  // e.g. https://wa.me/2567XXXXXXXX — a name alone will not open a chat.
  whatsapp: "https://wa.me/clousnamuyimba",
  // Shown on the Contact page if filled in
  email: "",
  socials: {
    x: "",
    linkedin: "",
    github: "",
    youtube: "",
  },
  about: {
    // Each focus links to a blog post by its slug (see src/data/posts.js)
    focus: [
      { title: "AI systems", text: "Practical AI workflows that save people time without taking away their judgment.", post: "ai-workflow-automation" },
      { title: "Emerging-market tech", text: "Products designed for shared phones, prepaid data and mobile money from day one.", post: "tech-for-emerging-markets" },
      { title: "Digital pedagogy", text: "Teaching that works on a small screen, with AI as a teaching assistant.", post: "digital-pedagogy" },
      { title: "Future hardware", text: "Affordable, repairable devices that run AI offline and last longer.", post: "future-hardware" },
    ],
    principles: [
      { title: "Start from real constraints", text: "Design for the networks, budgets and devices people actually have." },
      { title: "Teach what I build", text: "Every project should leave people more capable, not more dependent." },
      { title: "Keep people in charge", text: "AI suggests; people decide, review and stay accountable." },
    ],
  },
};
