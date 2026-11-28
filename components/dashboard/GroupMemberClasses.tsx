import type { Student } from "@/lib/demo/seed";

export function getMemberClasses(members: readonly Pick<Student, "className">[]) {
  const classes = members.map(({ className }) => className.trim()).filter(Boolean);
  return [...new Set(classes)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function GroupMemberClasses({ members }: { members: readonly Pick<Student, "className">[] }) {
  const classes = getMemberClasses(members);
  if (!classes.length) return <span className="text-gray-1100">—</span>;

  return (
    <span className="inline-flex max-w-48 flex-wrap gap-1 align-middle">
      {classes.map((className) => (
        <span key={className} className="whitespace-nowrap rounded border border-[var(--color-border)] px-1.5 py-0.5 text-xs font-medium text-gray-1200">
          {className}
        </span>
      ))}
    </span>
  );
}
