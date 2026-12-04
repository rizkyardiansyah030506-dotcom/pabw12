export default function Alert({ type = "error", children }) {
  if (!children) return null;

  const styles =
    type === "success"
      ? "text-emerald-800 bg-emerald-50 border-emerald-200"
      : "text-red-800 bg-red-50 border-red-200";

  return (
    <div role="alert" className={`p-4 mb-4 text-sm rounded-lg border ${styles}`}>
      {type === "error" && <span className="font-medium">Error: </span>}
      {children}
    </div>
  );
}
