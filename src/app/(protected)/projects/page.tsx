import { controlDb, ensureSchema } from "@/lib/db";
import { ProjectsManager } from "@/components/projects-manager";

export const dynamic = "force-dynamic";

type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  created_at: Date | string;
};

export default async function Projects() {
  await ensureSchema();

  const sql = controlDb();

  const [projects, dbs, links] = await Promise.all([
    sql`
      SELECT id, name, description, created_at
      FROM jc_projects
      ORDER BY created_at DESC
    `,
    sql`
      SELECT id, name
      FROM jc_databases
      ORDER BY name
    `,
    sql`
      SELECT database_id, project_id
      FROM jc_database_projects
    `,
  ]);

  const projectRows = projects as unknown as ProjectRow[];

  const formattedProjects = projectRows.map((project) => ({
    id: project.id,
    name: project.name,
    description: project.description ?? "",
    created_at: String(project.created_at),
  }));

  return (
    <div>
      <p className="text-xs uppercase tracking-[.2em] text-[#B5E66A]">
        Organisation
      </p>

      <h1 className="mt-2 text-3xl font-semibold">
        Projects
      </h1>

      <p className="mt-2 mb-7 text-sm muted">
        Group your databases by application or workload.
      </p>

      <ProjectsManager
        projects={formattedProjects}
        databases={dbs}
        links={links}
      />
    </div>
  );
}