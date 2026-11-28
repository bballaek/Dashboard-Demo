"use client";

import type { CSSProperties } from "react";
import { Button } from "@base-ui/react/button";
import type { Student } from "@/lib/demo/seed";
import { cn } from "@/lib/utils";
import avatarStyles from "./group-member-avatars.module.css";

const avatarLimit = 4;
const nameSegmenter = new Intl.Segmenter();
const avatarColors = [
  "bg-gray-200",
  "bg-[var(--color-badge-info-bg)]",
  "bg-[var(--color-badge-success-bg)]",
  "bg-[var(--color-badge-warning-bg)]",
];
const avatarClass = "grid h-8 min-w-8 shrink-0 place-items-center rounded-full border-2 border-[var(--color-surface)] text-xs font-semibold text-gray-1200";

export function GroupMemberAvatars({ groupId, members, onOpen }: {
  groupId: string;
  members: Student[];
  onOpen: () => void;
}) {
  if (!members.length) return <span className="text-gray-1100">—</span>;

  const visibleMembers = members.slice(0, avatarLimit);
  const overflow = members.length - visibleMembers.length;
  const circleCount = visibleMembers.length + Number(overflow > 0);

  return (
    <Button
      type="button"
      aria-haspopup="dialog"
      aria-label={`View ${members.length} ${members.length === 1 ? "member" : "members"} in group ${groupId}`}
      title={members.map(({ name }) => name).join(", ")}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      className={cn(avatarStyles.stack, "inline-flex cursor-pointer items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}
    >
      <span aria-hidden="true" dir="ltr" className="flex items-center -space-x-2">
        {visibleMembers.map((member, index) => (
          <span
            key={member.studentId}
            className={cn(avatarClass, avatarStyles.avatar, "w-8", avatarColors[index])}
            style={{ "--avatars-to-right": circleCount - 1 - index } as CSSProperties}
          >
            {nameSegmenter.segment(member.name.trim()).containing(0)?.segment.toLocaleUpperCase() || "?"}
          </span>
        ))}
        {overflow > 0 && <span className={cn(avatarClass, "bg-gray-200 px-1 tabular-nums")}>+{overflow}</span>}
      </span>
    </Button>
  );
}
