import { useTranslation } from "react-i18next";
import { FaMedium } from "react-icons/fa";
import { ArticleCard } from "../../../components/article-card";
import { SectionHeader } from "../../../components/section-header";
import { ExternalLink } from "../../../components/external-link";
import { CONTACTS } from "../../../shared/constants";
import { ARTICLES } from "../../../content/articles";

export const Articles: React.FC = () => {
  const { t } = useTranslation("home");
  const { t: tc, i18n } = useTranslation("component");
  const language = i18n.language === "pt" ? "pt" : "en";

  const labels = {
    read: tc("article.read"),
    onMedium: tc("article.onMedium"),
  };

  return (
    <section id="articles" className="px-6 py-20 md:py-28">
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="06"
          eyebrow={t("articles.eyebrow")}
          title={t("articles.title")}
          description={t("articles.description")}
          action={
            <ExternalLink
              href={CONTACTS.MEDIUM}
              variant="secondary"
              icon={FaMedium}
            >
              {t("articles.seeMore")}
            </ExternalLink>
          }
        />

        <ul className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ARTICLES.map((article) => (
            <li key={article.slug} className="h-full">
              <ArticleCard
                article={article}
                text={article[language]}
                labels={labels}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
