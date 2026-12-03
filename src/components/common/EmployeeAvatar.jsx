import { useState } from "react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// eslint-disable-next-line react-refresh/only-export-components
export function extractProfilePictureUrl(record) {
  if (!record || typeof record !== "object") return "";
  const profiles = [
    record,
    record.employee,
    record.user,
    record.submittedBy,
    record.author,
    record.employee?.user,
    record.user?.employee,
    record.submittedBy?.employee,
    record.author?.employee,
  ];

  for (const profile of profiles) {
    const src =
      profile?.profilePictureUrl ||
      profile?.profilePicture ||
      profile?.avatarUrl ||
      profile?.photoUrl;
    if (typeof src === "string" && src) return src;
  }

  return "";
}

function EmployeeAvatar({
  src,
  name = "",
  sizeClass = "w-9 h-9",
  textClass = "text-[12px]",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#DCE1E7] overflow-hidden shrink-0`}
      >
        <img
          src={src}
          alt={name || "Employee avatar"}
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-[#DCE1E7] text-[#334155] ${textClass} font-semibold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

export default EmployeeAvatar;
