export function getInitials(name?: string) {
  if (!name) return "KH";

  return (
    name
      .trim()
      .split(" ")
      .map((part) => part[0])
      .slice(-2)
      .join("")
      .toUpperCase() || "KH"
  );
}

export function getAvatarBg(name?: string) {
  const colors = [
    "bg-indigo-600",
    "bg-amber-600",
    "bg-teal-600",
    "bg-sky-600",
    "bg-emerald-600",
    "bg-rose-600",
    "bg-purple-600",
  ];

  if (!name) return colors[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}

export function formatDate(isoDate?: string) {
  if (!isoDate) return "";

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}
