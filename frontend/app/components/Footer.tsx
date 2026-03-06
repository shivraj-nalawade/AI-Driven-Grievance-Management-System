import type { FC } from "react";
import { useI18n } from "../lib/i18n";

const Footer: FC = () => {
  const { t } = useI18n();
  return (
    <footer className="bg-[#1F407A] dark:bg-[#0f172a] text-white pt-16 pb-8">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="size-8 flex items-center justify-center bg-white/10 rounded text-white">
                <span className="material-symbols-outlined">
                  account_balance
                </span>
              </div>
              <span className="font-bold text-lg">{t("app.name")}</span>
            </div>

            <p className="text-blue-200 text-sm leading-relaxed mb-6">
              {t("footer.about")}
            </p>

            <div className="flex gap-4">
              <a
                href="#"
                aria-label="Facebook"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">FB</span>
              </a>
              <a
                href="#"
                aria-label="X"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">X</span>
              </a>
              <a
                href="#"
                aria-label="LinkedIn"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">IN</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.lodge")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.track")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.directory")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.charter")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.feedback")}</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              {t("footer.resources")}
            </h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.faq")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.manual")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.privacy")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.terms")}</a></li>
              <li><a className="hover:text-white hover:underline" href="#">{t("footer.sitemap")}</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              {t("footer.contact")}
            </h4>
            <ul className="space-y-4 text-blue-100 text-sm">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">
                  location_on
                </span>
                <span>{t("footer.address")}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">call</span>
                <span>{t("footer.helpline")}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">mail</span>
                <span>{t("footer.support")}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-blue-400/20 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-blue-200 gap-4">
          <p>{t("footer.rights")}</p>
          <div className="flex items-center gap-4">
            <span>{t("footer.updated")}</span>
            <span>{t("footer.version")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
