import { imageUrl } from "../services/api.js";

// Shows the profile picture, or the first letter of the name when there is none (admins).
export default function Avatar({ user, size = "sm" }) {
  const src = imageUrl(user.profilePicture);
  const className = `avatar avatar-${size}`;

  if (src) return <img className={className} src={src} alt={`${user.fullName}'s profile`} />;
  return <span className={className} aria-hidden="true">{user.fullName.charAt(0).toUpperCase()}</span>;
}
