import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  fullBleed?: boolean;
}

export function Layout({
  children,
  className,
  fullBleed = false,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main
        className={cn(
          "flex-1 fade-in",
          !fullBleed && "container mx-auto px-4 py-8",
          className,
        )}
      >
        {children}
      </main>
      <Footer />
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "bg-card border-border/60 text-foreground",
            description: "text-muted-foreground",
          },
        }}
      />
    </div>
  );
}
