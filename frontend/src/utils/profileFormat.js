// Small helpers for showing profile details nicely.

// "9876543210" -> "+91 98765 43210"  (empty string stays empty)
export const formatPhone = (phone) =>
  phone && phone.length === 10 ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : phone || "";

// "2004-05-17" -> "17 May 2004"
export const formatDob = (dob) =>
  dob
    ? new Date(dob).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "";

export const GENDER_LABELS = { male: "Male", female: "Female", other: "Other" };
