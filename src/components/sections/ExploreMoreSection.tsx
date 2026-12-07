import Link from "next/link";

interface ExploreMoreProps {
  currentPath: string;
}

const LINKS = [
  {
    href: "/",
    title: "Daily Middle Word",
    description: "One shared English puzzle every day at 00:00 UTC with streak tracking.",
  },
  {
    href: "/unlimited",
    title: "Middle Word Unlimited",
    description: "Play endless rounds across Easy, Classic, and Hard difficulty tiers.",
  },
  {
    href: "/archive",
    title: "Daily Archive",
    description: "Catch up on previous MiddleWordGame.win daily puzzles by date.",
  },
  {
    href: "/timed",
    title: "Time Attack",
    description: "Race a 60s, 120s, or 180s countdown clock on Classic word ranges.",
  },
  {
    href: "/challenge",
    title: "Friend Challenge",
    description: "Share a spoiler-free link so friends play the exact same puzzle.",
  },
  {
    href: "/solver",
    title: "Middle Word Solver",
    description: "Filter dictionary words between two boundaries and find the midpoint.",
  },
  {
    href: "/hints",
    title: "Daily Hints",
    description: "Progressive spoiler-safe clues for today's MiddleWordGame.win puzzle.",
  },
  {
    href: "/how-to-play",
    title: "How to Play",
    description: "Complete rules, dictionary distance examples, and hint mechanics.",
  },
  {
    href: "/strategy",
    title: "Winning Strategy",
    description: "Master binary search narrowing and solve Classic puzzles in 5–6 guesses.",
  },
];

export function ExploreMoreSection({ currentPath }: ExploreMoreProps) {
  const visible = LINKS.filter((item) => item.href !== currentPath).slice(0, 6);

  return (
    <section className="mx-auto mt-14 max-w-[1120px] border-t border-[#E5EDE8] px-4 pt-10 sm:px-6">
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
        Explore More Modes &amp; Tools
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 transition hover:border-[#267653] hover:bg-white"
          >
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24] group-hover:text-[#267653]">
              {item.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
