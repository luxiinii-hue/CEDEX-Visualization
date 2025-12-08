import { BeakerIcon } from 'lucide-react';

export function Header() {
  return (
    <header className="mb-8">
      <div className="flex items-center gap-3">
        <BeakerIcon className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight text-gray-800">
          CEDEX Data Visualization
        </h1>
      </div>
      <p className="mt-2 text-muted-foreground">
        Upload, filter, and visualize your cell culture analysis data.
      </p>
    </header>
  );
}
