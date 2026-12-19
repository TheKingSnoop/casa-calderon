"use client";

import { filterProjects, PROJECT_TYPES } from "@/lib/project-filters";
import {
  ListFiltersForm,
  NoMatches,
  ResultCount,
  useUrlFilters,
  type MemberOption,
} from "./list-filters-form";
import { ProjectCard, type ProjectCardData } from "./project-card";

export type { MemberOption } from "./list-filters-form";

const TYPE_OPTIONS = PROJECT_TYPES.map((value) => ({
  value,
  label: value === "professional" ? "Professional" : "Personal",
}));

/**
 * Filterable project grid. Filters live in the URL (?member=&type=) so a
 * view can be shared or bookmarked. Rendered inside <Suspense>: until this
 * client component loads (or if JavaScript is off), the fallback shows the
 * full, unfiltered list.
 */
export function ProjectBrowser({
  projects,
  members,
}: {
  projects: ProjectCardData[];
  members: MemberOption[];
}) {
  const state = useUrlFilters(members, PROJECT_TYPES);
  const visible = filterProjects(projects, state.filters);

  return (
    <div className="flex flex-col gap-6">
      <ListFiltersForm
        label="Filter projects"
        members={members}
        types={TYPE_OPTIONS}
        {...state}
      />
      <ResultCount
        shown={visible.length}
        total={projects.length}
        noun={["project", "projects"]}
      />
      {visible.length > 0 ? (
        <ProjectGrid projects={visible} />
      ) : (
        <NoMatches what="projects" onReset={() => state.update({})} />
      )}
    </div>
  );
}

export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        // Right under the page's <h1>
        <ProjectCard key={project.slug} project={project} headingLevel={2} />
      ))}
    </div>
  );
}
