export default function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cdc-600 mx-auto" />
      <p className="ml-3 text-gray-500">Loading compliance records...</p>
    </div>
  );
}
