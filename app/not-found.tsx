import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center space-y-6">
        <p className="text-6xl md:text-8xl font-black tracking-tighter">404</p>
        <div className="space-y-2">
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight">Página no encontrada</h1>
          <p className="text-xs text-neutral-500 uppercase tracking-widest">El recurso que buscas no existe o fue movido.</p>
        </div>
        <Link
          href="/"
          className="inline-block px-8 py-4 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
