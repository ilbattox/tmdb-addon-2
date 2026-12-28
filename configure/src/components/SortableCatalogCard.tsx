import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { SyntheticEvent } from "react";
import { GripVertical } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { type Catalog } from "@/data/catalogs";
import { streamingServices } from "@/data/streamings";
import { integrations } from "@/data/integrations";

interface SortableCatalogCardProps {
  catalog: Catalog;
  config?: { enabled: boolean; showInHome: boolean };
  onChange: (enabled: boolean, showInHome: boolean) => void;
  id: string;
  name: string;
}

export const handleImageFallback = (event: SyntheticEvent<HTMLImageElement>) => {
  const target = event.currentTarget;
  if (!target.dataset.fallbackApplied) {
    target.dataset.fallbackApplied = "true";
    target.src = "/default.svg";
  }
};

const getIntegrationInfo = (catalogId: string) => {
  const [integrationId] = catalogId.split(".");
  const integration = integrations.find(i => i.id === integrationId);
  
  return integration || { 
    id: integrationId,
    name: integrationId.toUpperCase(),
    icon: "/default.svg",
    description: "Unknown integration"
  };
};

export function SortableCatalogCard({ catalog, config, onChange, id }: SortableCatalogCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isEnabled = config?.enabled || false;
  const showInHome = config?.showInHome || false;
  let integration = getIntegrationInfo(catalog.id);

  if (integration.id === "streaming") {
    const streamindId = catalog.id.split(".")[1];
    const foundService = streamingServices.find(s => s.id === streamindId);
    integration = { ...integration, icon: foundService?.icon || integration.icon };
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        className={`h-full rounded-2xl border-slate-200/80 transition-all hover:border-primary/40 hover:shadow-md ${
          isEnabled ? "ring-1 ring-primary/15" : ""
        }`}
      >
        <CardHeader className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                className="cursor-grab rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
                {...attributes}
                {...listeners}
              >
                <GripVertical className="h-5 w-5" />
              </button>
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <img
                  src={integration.icon}
                  alt={`${integration.name} logo`}
                  className="h-full w-full rounded-lg object-contain"
                  onError={handleImageFallback}
                />
              </div>
              <div className="flex flex-col">
                <h1 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  {catalog.name}
                </h1>
                <Badge variant="outline" className="mt-1 w-fit border-slate-200 text-[10px] font-medium text-slate-500">
                  {catalog.type === "movie" ? "Movie" : "Series"}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Enable</span>
              <Switch
                checked={isEnabled}
                onCheckedChange={(checked) => onChange(checked, checked ? showInHome : false)}
              />
              <span className={`text-xs font-medium ${!isEnabled ? "text-slate-300" : "text-slate-500"}`}>
                Home
              </span>
              <Switch
                checked={showInHome}
                onCheckedChange={(checked) => onChange(isEnabled, checked)}
                disabled={!isEnabled}
              />
            </div>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}