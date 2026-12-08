import Link from "next/link";

interface ExploreMoreProps {
  currentPath: string;
  tone?: "surface" | "white";
}

const LINKS = [
  {
    href: "/",
    tag: "Daily",
    title: "Daily Middle Word",
    description: "One shared English puzzle every day at 00:00 UTC with streak tracking.",
  },
  {
    href: "/unlimited",
    tag: "Endless",
    title: "Middle Word Unlimited",
    description: "Play endless rounds across Easy, Classic, and Hard difficulty tiers.",
  },
  {
    href: "/archive",
    tag: "Past Dates",
    title: "Daily Archive",
    description: "Catch up on previous MiddleWordGame.win daily puzzles by date.",
  },
  {
    href: "/timed",
    tag: "60s–180s",
    title: "Time Attack",
    description: "Race a 60s, 120s, or 180s countdown clock on Classic word ranges.",
  },
  {
    href: "/challenge",
    tag: "1 vs 1",
    title: "Friend Challenge",
    description: "Share a spoiler-free link so friends play the exact same puzzle.",
  },
  {
    href: "/solver",
    tag: "Filter Tool",
    title: "Middle Word Solver",
    description: "Filter dictionary words between two boundaries and find the midpoint.",
  },
  {
    href: "/hints",
    tag: "Spoiler-Safe",
    title: "Daily Hints",
    description: "Progressive spoiler-safe clues for today's MiddleWordGame.win puzzle.",
  },
  {
    href: "/how-to-play",
    tag: "Rules",
    title: "How to Play",
    description: "Complete rules, dictionary distance examples, and hint mechanics.",
  },
  {
    href: "/strategy",
    tag: "Guide",
    title: "Winning Strategy",
    description: "Master binary search narrowing and solve Classic puzzles in 5–6 guesses.",
  },
];

export function ExploreMoreSection({ currentPath, tone = "surface" }: ExploreMoreProps) {
  const visible = LINKS.filter((item) => item.href !== currentPath).slice(0, 6);
  const isSurface = tone === "surface";

  return (
    <section
      className={`-mb-16 border-t border-[#D5E1DA] py-16 sm:py-20 ${
        isSurface ? "bg-[#F3F6F4]" : "bg-white"
      }`}
    >
      <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
        <div className="pt-1.5">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
            More Modes —
          </p>
        </div>

        <div>
          <h2 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[34px]">
            Explore more ways to play.
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group rounded-2xl border border-[#D5E1DA] p-5 transition hover:border-[#267653] ${
                  isSurface ? "bg-white" : "bg-[#F3F6F4] hover:bg-white"
                }`}
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                  {item.tag}
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24] group-hover:text-[#267653]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
