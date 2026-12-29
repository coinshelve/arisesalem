/**
 * The posts the blog starts with. Every fact in them is already on this website, from the school
 * handbook 2025-26 and the school's own words, and is listed in docs/content-register.md. The
 * first time the school saves anything in the admin panel (/admin/blog) these become ordinary
 * stored posts, to be changed or deleted there like any other; this file is then no longer read.
 */
import type { Post } from "@/lib/blog";

const photo = (id: string) => ({ from: "library", id }) as const;

export const starterPosts: Post[] = [
  {
    id: "post-join-arise",
    slug: "how-to-join-arise-in-five-steps",
    title: "How to join ARISE, in five steps",
    summary: "One short message starts it. Here is what happens after you send it, and what each step asks of you.",
    cover: photo("primary-students-with-books"),
    date: "2026-12-29",
    published: true,
    savedAt: "2026-12-29T06:00:00.000Z",
    blocks: [
      { kind: "text", text: "Joining ARISE starts with one short message. These are the five steps, in order, and what each one asks of you." },
      { kind: "heading", text: "1. Enquire" },
      { kind: "text", text: "Send the short form on this website, or write to us on WhatsApp. We ask for the grade, your name and a phone number. An email address is optional." },
      { kind: "heading", text: "2. We will call you" },
      { kind: "text", text: "We call you *within 1 hour during school hours*. If you write in the evening or on a Sunday, that hour starts when the office opens again." },
      { kind: "heading", text: "3. Book your appointment for a campus visit" },
      { kind: "text", text: "Choose a day that suits you while we are on the phone. The school is on Perumal Malai Adivaram Road, Kurangu Chavadi, Salem." },
      { kind: "heading", text: "4. Understand the vision of ARISE" },
      { kind: "text", text: "Walk through the campus and ask how Studies, Skills and Sports share one school week. Bring every question you have." },
      { kind: "photo", photo: photo("chemistry-lab-two-students"), caption: "The chemistry lab, one of six laboratories on campus." },
      { kind: "heading", text: "5. Registration" },
      { kind: "text", text: "When you have decided, the school office completes the registration with you." },
      { kind: "heading", text: "Is my child the right age?" },
      { kind: "text", text: "LKG takes children who are four by 31 May, and Grade 1 takes children who are six. For Pre KG, ask the office." },
    ],
  },
  {
    id: "post-school-day",
    slug: "a-school-day-at-arise",
    title: "A school day at ARISE, from the first bell to home time",
    summary: "Eight periods, two breaks and lunch: the hours of the day, the uniform for each day, and when each class goes home.",
    cover: photo("biology-lab-microscopes"),
    date: "2026-12-29",
    published: true,
    savedAt: "2026-12-29T05:00:00.000Z",
    blocks: [
      { kind: "text", text: "School runs from 8.40 am to 3.30 pm, Monday to Saturday. This is how the hours are spent." },
      {
        kind: "list",
        items: [
          "*8.40 am* School begins",
          "*8.50 am* Assembly",
          "*9.05 am* The first of eight periods, each 40 minutes long",
          "*11.05 am* A ten minute break",
          "*12.35 pm* Lunch, for 30 minutes",
          "*2.25 pm* The second ten minute break",
          "*3.15 pm* Home time, kindergarten first",
        ],
      },
      { kind: "photo", photo: photo("yoga-kneeling-breathing"), caption: "Yoga has its place on the timetable." },
      { kind: "heading", text: "Later days" },
      { kind: "text", text: "On Saturdays a ninth period runs until 4 pm. Students in Grades 11 and 12 also stay for special classes after 3.30 pm on school days." },
      { kind: "heading", text: "What to wear, and what to leave at home" },
      { kind: "text", text: "The sports uniform is for Wednesdays and Saturdays, and the regular uniform for the other days. The identity card is worn every day. Mobile phones and electronic devices stay at home." },
    ],
  },
  {
    id: "post-sport-by-class",
    slug: "which-sport-starts-in-which-class",
    title: "Which sport starts in which class",
    summary: "Yoga and karate from kindergarten, chess from Grade 1, archery and horse riding from Grade 3.",
    cover: photo("karate-class-open-ground"),
    date: "2026-12-29",
    published: true,
    savedAt: "2026-12-29T04:00:00.000Z",
    blocks: [
      { kind: "text", text: "At ARISE sport is part of the school week, and it grows with the child. A sport that starts in one class carries on in the next." },
      { kind: "heading", text: "LKG and UKG" },
      { kind: "text", text: "Gymnastics, yoga, dance and karate." },
      { kind: "heading", text: "Grades 1 and 2" },
      { kind: "text", text: "Chess joins the week. Karate and taekwondo are offered as a choice." },
      { kind: "photo", photo: photo("chess-class-pairs"), caption: "Chess from Grade 1." },
      { kind: "heading", text: "Grades 3 to 8" },
      { kind: "text", text: "Silambam, archery and horse riding begin." },
      { kind: "photo", photo: photo("silambam-practice-ground"), caption: "Silambam, Tamil Nadu's own art of the staff, on the school ground." },
      { kind: "heading", text: "Also played at ARISE" },
      { kind: "list", items: ["Athletics", "Badminton", "Basketball", "Table tennis", "Swimming", "Judo"] },
    ],
  },
];
