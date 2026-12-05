import { useTranslation } from "react-i18next";
import { SkillCard } from "../../../components/skill-card";
import { SectionHeader } from "../../../components/section-header";
import { Text } from "../../../components/text";
import { getSkillGroups } from "./constants";

export const Skills: React.FC = () => {
  const { t } = useTranslation("home");

  return (
    <section className="px-6 py-20 md:py-28" id="skills">
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="05"
          eyebrow={t("skills.eyebrow")}
          title={t("skills.title")}
          description={t("skills.description")}
        />

        {/* Uma linha por grupo: rótulo à esquerda, pílulas à direita. Linhas
            em vez de cards porque o conteúdo de cada grupo é curto e a
            divisória basta para separar. */}
        <div className="divide-y divide-line border-y border-line">
          {getSkillGroups(t).map((group) => (
            <div
              key={group.id}
              className="grid gap-4 py-7 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10"
            >
              <Text
                as="h3"
                variant="label"
                color="muted"
                className="pt-3 text-body-xs"
              >
                {group.label}
              </Text>
              <ul className="flex flex-wrap gap-2.5">
                {group.items.map((skill) => (
                  <li key={skill.title}>
                    <SkillCard data={skill} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
