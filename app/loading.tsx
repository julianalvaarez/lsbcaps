export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center" aria-live="polite" aria-busy="true">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-black border-t-transparent animate-spin rounded-full" />
        <p className="text-xs font-black uppercase tracking-widest text-neutral-400">Cargando...</p>
      </div>
    </div>
  );
}
