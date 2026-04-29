'use client';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Navigation completely removed as requested
  
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <main className="p-10">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
