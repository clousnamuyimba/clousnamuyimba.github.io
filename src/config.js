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
    role: "Educator · Innovator · Coach",
    // Organisations shown as badges on the home and About pages
    orgs: ["Sharebility Uganda", "Edify Uganda", "EduTech Teachers Network"],
    location: "Kampala, Uganda",
    education: "Makerere University",
    scholarship: "Mastercard Foundation Scholar",
    // Short version for the home page
    summary:
      "As an innovator and coach, I help teachers bring digital tools into their classrooms through training, mentoring and weekly sessions. Mastercard Foundation Scholar, Makerere University.",
    // Longer version for the About page
    bio: [
      "I'm Namuyimba Clous, an educator, innovator and coach based in Kampala, Uganda, and a Mastercard Foundation Scholar from Makerere University.",
      "I work as an educator with Sharebility Uganda, Edify Uganda and the EduTech Teachers Network. I mentor and coach teachers, and every week I lead teacher-sensitization sessions on using digital tools in the classroom.",
      "Beyond the classroom, I'm a manager at Lerick's Group of Companies in Kampala and connected to Clous Foundation International.",
    ],
    roles: [
      {
        title: "Educator",
        org: "Sharebility Uganda · Edify Uganda · EduTech Teachers Network",
        text: "Teaching and supporting teachers to use digital tools well, including weekly teacher-sensitization sessions with Sharebility Uganda.",
      },
      {
        title: "Coach & Mentor",
        org: "Teachers and educators",
        text: "Mentoring and coaching teachers as they build confidence with technology in their classrooms.",
      },
      {
        title: "Innovator",
        org: "EdTech in Uganda",
        text: "Finding practical, low-cost ways to close education information gaps and make blended learning work.",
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
    // What people can contact me about (Contact page)
    services: [
      { title: "Teacher training", text: "Sessions on using digital tools in teaching, for schools and teacher groups." },
      { title: "Coaching & mentoring", text: "One-to-one or group coaching for teachers and education leaders." },
      { title: "Speaking", text: "Talks and panels on EdTech, blended learning and education in Uganda." },
      { title: "EdTech projects", text: "Collaborations on education innovation and digital learning." },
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
