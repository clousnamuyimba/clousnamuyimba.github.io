/**
 * Photo & video album, grouped into sections.
 *
 * To add a photo: put the full-size image in public/album/ (max about 1600px, JPEG)
 * and a small copy (about 640px wide) in public/album/thumbs/ with the same name,
 * then add an entry to the right section below.
 * Videos: type "video", an MP4 in public/album/ and a still image in thumbs/ as its cover.
 */
const photo = (name, caption, alt, w, h, date) => ({
  type: "image",
  src: `./album/${name}.jpg`,
  thumb: `./album/thumbs/${name}.jpg`,
  caption,
  alt,
  width: w,
  height: h,
  date,
});

export const ALBUM_SECTIONS = [
  {
    id: "students",
    title: "Students & EdTech clubs",
    text: "Hands-on AI and EdTech sessions with learners.",
    items: [
      {
        type: "video",
        src: "./album/edtech-club-session.mp4",
        thumb: "./album/thumbs/edtech-club-session.jpg",
        caption: "Inside an EdTech club session",
        alt: "Video of pupils working on laptops during an EdTech club session",
        width: 1296,
        height: 720,
        date: "2025-07-05",
      },
      photo("students-around-the-screen", "One screen. One mentor. Endless curiosity.", "Students in school uniform gather closely around a computer screen with Clous", 1588, 1212),
      photo("exploring-on-the-laptop", "Students explore AI together", "Clous works on a laptop while a crowd of students watches over his shoulder", 1048, 1212),
      photo("problem-solution-session", "Learners present problems and their solutions", "Clous points to a chalkboard of problems and solutions while learners work on laptops", 1600, 900, "2026-06-28"),
      photo("junior-school-edtech-club", "Junior school EdTech club: preparing project presentations", "Pupils typing on laptops and desktop computers in a classroom while Clous looks on", 1600, 1200, "2025-07-19"),
      photo("ict-lab-session", "Hands-on discovery in the ICT lab", "Clous guides students at desktop computers in a school ICT lab", 1308, 536),
      photo("library-laptop-session", "Laptop session in the school library", "Clous walks among pupils working on laptops in a library", 1334, 778),
      photo("classroom-laptops", "Learners working on laptops in class", "Pupils at wooden desks using laptops, with Clous seated among them", 1584, 1270),
      photo("guiding-learners", "Guiding learners at the computer", "Clous demonstrates on a computer to a small group of learners", 1024, 706),
      photo("with-students", "With students", "Clous in a navy suit standing with six students in school uniform", 1600, 1200, "2025-07-15"),
    ],
  },
  {
    id: "teachers",
    title: "Teacher training",
    text: "Helping teachers bring digital tools into their classrooms.",
    items: [
      photo("teachers-computer-lab", "Teachers at a digital-skills session", "A group of teachers seated in a school computer lab, one raising a hand, with Clous standing at the back", 1600, 900, "2026-06-24"),
      photo("sharebility-mentors-meeting", "Sharebility EdTech Club mentors' meeting", "Clous presents from a laptop to mentors, with slides on a projector screen", 1600, 1066),
      photo("with-fellow-educators", "With fellow educators", "Clous standing with four educators in a school staff room", 1600, 900, "2026-06-23"),
    ],
  },
  {
    id: "events",
    title: "Workshops & events",
    text: "Taking AI and EdTech to the stage.",
    items: [
      photo("edutech-club-workshop", "Taking AI & EdTech to the stage at an Edutech Club workshop", "Clous at a laptop beside Edutech Club banners and a large screen", 1334, 1030),
      {
        type: "image",
        src: "./album/speaking.jpg",
        thumb: "./album/thumbs/speaking.jpg",
        caption: "Speaking",
        alt: "Clous speaking into a microphone, wearing a dark suit and tie",
        width: 588,
        height: 876,
      },
    ],
  },
  {
    id: "visits",
    title: "School visits",
    text: "Meeting the schools and communities behind the work.",
    items: [photo("mk-nursery-school", "Visit to MK Nursery School", "Clous standing with a man at the gate of MK Nursery School", 1200, 1600, "2026-06-13")],
  },
];

/** Every item in display order (used for the full-screen viewer). */
export const ALBUM = ALBUM_SECTIONS.flatMap((s) => s.items.map((item) => ({ ...item, section: s.id })));
