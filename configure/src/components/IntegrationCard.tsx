import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IntegrationDialog } from "./IntegrationDialog";
import { handleImageFallback } from "./SortableCatalogCard";

interface IntegrationCardProps {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export function IntegrationCard({ id, name, icon, description }: IntegrationCardProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="h-full cursor-pointer rounded-2xl border-slate-200/80 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg sm:p-6">
          <div className="flex h-full flex-col">
            <div className="flex flex-1 flex-col items-center text-center">
              <div className="mb-4 h-14 w-14 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
                <img
                  src={icon}
                  alt={name}
                  className="h-full w-full object-contain"
                  onError={handleImageFallback}
                />
              </div>
              <h3 className="mb-1.5 text-base font-semibold text-slate-900 sm:text-lg">{name}</h3>
              <p className="text-xs text-slate-500 sm:text-sm">{description}</p>
            </div>
            <div className="mt-5 flex justify-center">
              <Button
                variant="secondary"
                className="rounded-lg px-4 py-2 text-sm font-medium"
              >
                Setup
              </Button>
            </div>
          </div>
        </Card>
      </DialogTrigger>
      
      <DialogContent className="w-[95%] sm:w-auto">
        <IntegrationDialog id={id} name={name} icon={icon} />
      </DialogContent>
    </Dialog>
  );
}