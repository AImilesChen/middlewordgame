"use client";

const PIECES = [
  { left: "10%", delay: "0ms", color: "#267653", size: 8 },
  { left: "18%", delay: "90ms", color: "#E5A447", size: 7 },
  { left: "26%", delay: "40ms", color: "#387AC1", size: 8 },
  { left: "35%", delay: "130ms", color: "#267653", size: 6 },
  { left: "44%", delay: "20ms", color: "#E5A447", size: 9 },
  { left: "53%", delay: "100ms", color: "#387AC1", size: 7 },
  { left: "62%", delay: "60ms", color: "#267653", size: 8 },
  { left: "71%", delay: "150ms", color: "#E5A447", size: 7 },
  { left: "80%", delay: "30ms", color: "#387AC1", size: 8 },
  { left: "89%", delay: "110ms", color: "#267653", size: 6 },
];

export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
      aria-hidden="true"
    >
      {PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="confetti-piece absolute top-2 rounded-xs"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 1.4,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
          }}
        />
      ))}
    </div>
  );
}
