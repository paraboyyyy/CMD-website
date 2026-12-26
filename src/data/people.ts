// FALLBACK CONTENT — shown when Supabase is not connected or cannot be reached.
// Admins manage the real list at /admin/people. Keep only real people here: this can appear on the live site.

export type Person = {
  name: string;
  role: string;
  group: "lead" | "postdoc" | "phd" | "master" | "undergrad";
  focus: string;
  email?: string;
  photo?: string;
  links?: { label: string; href: string }[];
  bio?: string;
};

export const people: Person[] = [
  {
    name: "Moh. Adhib Ulil Absor, S.Si., M.Sc., Ph.D.",
    role: "Supervisor / Lead",
    group: "lead",
    focus: "Spintronics and strongly correlated electron systems; electronic and magnetic properties of condensed matter",
    links: [
      { label: "Google Scholar", href: "https://scholar.google.co.id/citations?user=LA_l66EAAAAJ&hl=id" },
      { label: "UGM profile", href: "https://acadstaff.ugm.ac.id/Adhib" },
    ],
  },
];

export const groupLabels: Record<Person["group"], string> = {
  lead: "Group leads",
  postdoc: "Postdoctoral researchers",
  phd: "PhD candidates",
  master: "Master's students",
  undergrad: "Undergraduate researchers",
};

export const alumni: { name: string; then: string; now: string }[] = [];
