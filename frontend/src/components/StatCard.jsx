export default function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-400">{title}</p>
        <Icon size={22} className="text-blue-400" />
      </div>

      <h2 className="text-3xl font-bold text-white mt-4">{value}</h2>
      <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
    </div>
  );
}