/**
 * Site-wide settings. Edit these to make the blog yours.
 * Leave a social link as "" to hide it.
 */
export const SITE = {
  name: "Clous",
  tagline: "Notes from the edge of AI, learning and emerging-market tech.",
  author: {
    name: "Namuyimba Clous",
    shortName: "Clous",
    role: "EdTech Advocate & Facilitator",
    location: "Kampala, Uganda",
    education: "Makerere University",
    scholarship: "Mastercard Foundation Scholar",
    // Short version for the home page
    summary:
      "EdTech advocate and facilitator in Kampala, and a Mastercard Foundation Scholar from Makerere University. I mentor and coach teachers and lead weekly sessions on digital tools with Sharebility Uganda.",
    // Longer version for the About page
    bio: [
      "I'm Namuyimba Clous, an EdTech advocate and facilitator based in Kampala, Uganda, and a Mastercard Foundation Scholar from Makerere University.",
      "With Sharebility Uganda I mentor and coach teachers, and every week I lead teacher-sensitization sessions on using digital tools in the classroom. I'm also affiliated with Edify Uganda and EduTechTrsNet.",
      "Beyond education, I'm a manager at Lerick's Group of Companies in Kampala and connected to Clous Foundation International.",
    ],
    roles: [
      {
        title: "EdTech Advocate & Facilitator",
        org: "Sharebility Uganda",
        text: "Mentoring and coaching teachers, and leading weekly teacher-sensitization sessions on digital tools.",
        extra: "Also affiliated with Edify Uganda and EduTechTrsNet.",
      },
      {
        title: "Manager",
        org: "Lerick's Group of Companies, Kampala",
      },
      {
        title: "Community",
        org: "Clous Foundation International",
      },
    ],
    media: [
      {
        outlet: "NTV Uganda",
        show: "#EdTechMondays",
        date: "May 2026",
        text: "Discussed education information gaps and blended learning in Uganda.",
      },
    ],
  },
  // WhatsApp needs a phone number in international format without "+" or spaces,
  // e.g. https://wa.me/2567XXXXXXXX — a name alone will not open a chat.
  whatsapp: "https://wa.me/clousnamuyimba",
  // Shown on the Contact page if filled in
  email: "",
  socials: {
    x: "",
    linkedin: "https://ug.linkedin.com/in/namuyimba-clous-099a8239a",
    instagram: "https://www.instagram.com/clousnamuyimba/",
    github: "",
    youtube: "",
  },
  about: {
    // Topics I write about; each links to a blog post by its slug (see src/data/posts.js)
    focus: [
      { title: "AI systems", text: "Practical AI workflows that save people time without taking away their judgment.", post: "ai-workflow-automation" },
      { title: "Emerging-market tech", text: "Products designed for shared phones, prepaid data and mobile money from day one.", post: "tech-for-emerging-markets" },
      { title: "Digital pedagogy", text: "Teaching that works on a small screen, with AI as a teaching assistant.", post: "digital-pedagogy" },
      { title: "Future hardware", text: "Affordable, repairable devices that run AI offline and last longer.", post: "future-hardware" },
    ],
  },
};
