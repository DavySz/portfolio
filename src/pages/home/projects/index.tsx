import { useTranslation } from "react-i18next";
import { ProjectCard } from "../../../components/project-card";
import { SectionHeader } from "../../../components/section-header";
import { getProjects } from "./constants";

export const Projects: React.FC = () => {
  const { t } = useTranslation("home");
  return (
    <section id="projects" className="px-6 py-20 md:py-28">
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="06"
          eyebrow={t("projects.eyebrow")}
          title={t("projects.title")}
          description={t("projects.description")}
        />

        <ul className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
          {getProjects(t).map((project) => (
            <li key={project.link} className="h-full">
              <ProjectCard {...project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
