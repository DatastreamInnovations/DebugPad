import { PageContainer } from "@/components/PageContainer";

interface ToolShellProps {
  name: string;
  description: string;
  children: React.ReactNode;
}

export function ToolShell({ name, description, children }: ToolShellProps) {
  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
        <p className="mt-2 text-gray-600">{description}</p>
      </div>
      {children}
    </PageContainer>
  );
}
