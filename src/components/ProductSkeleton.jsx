export default function ProductSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-5 space-y-3">
          <div className="flex justify-between">
            <div className="h-4 w-16 rounded-full skeleton" />
            <div className="h-6 w-12 rounded-full skeleton" />
          </div>
          <div className="h-44 w-full rounded-xl skeleton" />
          <div className="h-3 w-20 rounded skeleton" />
          <div className="h-4 w-full rounded skeleton" />
          <div className="h-4 w-3/4 rounded skeleton" />
          <div className="h-3 w-28 rounded skeleton" />
          <div className="h-6 w-24 rounded skeleton" />
          <div className="h-9 w-full rounded-full skeleton mt-2" />
        </div>
      ))}
    </div>
  );
}
