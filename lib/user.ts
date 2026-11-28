export type UserRole = "admin" | "teacher";

export type PublicProfile = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: UserRole;
  allowedClasses: string[];
  status: "Active" | "Invited";
};

export const MAX_PROFILE_NAME_LENGTH = 80;

export function displayName(profile: Pick<PublicProfile, "firstName" | "lastName" | "email">) {
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
  return name || profile.email;
}

const nameSegmenter = new Intl.Segmenter();

export function profileIdentity(profile: Pick<PublicProfile, "firstName" | "lastName" | "email">) {
  const firstName = profile.firstName?.trim() ?? "";
  const lastName = profile.lastName?.trim() ?? "";
  const initial = (name: string) => nameSegmenter.segment(name).containing(0)?.segment.toUpperCase() ?? "";
  const lastInitial = initial(lastName);

  return {
    shortName: firstName && lastInitial ? `${firstName} ${lastInitial}.` : firstName || lastName || profile.email,
    initials: initial(firstName) + lastInitial || initial(profile.email),
  };
}
