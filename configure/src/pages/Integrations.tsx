import { IntegrationCard } from "@/components/IntegrationCard";
import { integrations } from "@/data/integrations";

const Integrations = () => {
  return (
    <main className="px-1 py-8 sm:px-2">
      <div className="mb-8 flex flex-col">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Integrations</h1>
        <p className="mt-1 text-sm text-slate-500">
          Connect external services to enrich your catalogs and metadata.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {integrations.map((integration) => (
          <IntegrationCard
            key={integration.id}
            id={integration.id}
            name={integration.name}
            icon={integration.icon}
            description={integration.description}
          />
        ))}
      </div>
    </main>
  );
};

export default Integrations;