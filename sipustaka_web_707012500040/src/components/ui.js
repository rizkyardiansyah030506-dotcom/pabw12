// Kumpulan class Tailwind yang dipakai berulang di banyak halaman
export const inputClass =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5";

export const labelClass = "block mb-2 text-sm font-medium text-gray-900";

export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2.5 transition-colors disabled:opacity-50 cursor-pointer";

export const btnOutline =
  "inline-flex items-center justify-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer";

export const btnDanger =
  "inline-flex items-center justify-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer";

export const cardClass = "bg-white border border-gray-200 rounded-xl shadow-xs";

export function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
