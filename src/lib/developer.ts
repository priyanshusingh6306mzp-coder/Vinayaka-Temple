export interface DeveloperInfo {
  name: string;
  role: string;
  bio: string;
  initials: string;
  imageSrc: string;
  links: { label: string; href: string }[];
}

export const DEVELOPER_INFO: DeveloperInfo = {
  name: "Priyanshu Singh",
  role: "B.Tech CSE Student, JSSATEN Noida · AI Engineer & Developer",
  bio: "Designed and built this website to provide devotees and visitors with a fast, minimal, mobile-first guide to Sri Vinayaka Temple's daily darshan timings and schedule.",
  initials: "PS",
  imageSrc: "/developer.jpg",
  links: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/priyanshu-singh-37911333a",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/priy.rayy",
    },
    {
      label: "GitHub",
      href: "",
    },
  ],
};
