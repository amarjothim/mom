import { InstallTip } from "@/components/InstallTip";
import { ShopBottomNav } from "@/components/ShopBottomNav";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-16 sm:pb-0">
      <InstallTip />
      {children}
      <ShopBottomNav />
    </div>
  );
}
