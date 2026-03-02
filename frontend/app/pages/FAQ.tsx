import type { FC } from "react";
import { useId, useState } from "react";
import { useI18n } from "../lib/i18n";

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: FC<FAQItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const id = useId();

  return (
    <div className="bg-gray-50 dark:bg-[#23272b] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 mb-4">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-6 py-5 flex items-center justify-between text-left focus-visible-ring group hover:bg-gray-100 dark:hover:bg-[#2a2f34] transition-colors"
        aria-expanded={isOpen}
        aria-controls={`faq-panel-${id}`}
        id={`faq-trigger-${id}`}
      >
        <span
          className={`text-lg font-bold transition-colors ${
            isOpen
              ? "text-cyan-600 dark:text-cyan-400"
              : "text-gray-900 dark:text-white group-hover:text-cyan-600"
          }`}
        >
          {question}
        </span>

        <span
          className={`material-symbols-outlined transform transition-all duration-300 flex-shrink-0 ml-4 ${
            isOpen
              ? "rotate-180 text-cyan-600"
              : "text-gray-400"
          }`}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <div
          className="px-6 pb-5 border-t border-gray-200 dark:border-gray-700"
          id={`faq-panel-${id}`}
          role="region"
          aria-labelledby={`faq-trigger-${id}`}
        >
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {answer}
          </p>
        </div>
      )}
    </div>
  );
};

interface FAQData {
  question: string;
  answer: string;
}

const FAQ: FC = () => {
  const { t } = useI18n();
  const faqs: FAQData[] = [
    {
      question: t("faq.q1"),
      answer: t("faq.a1"),
    },
    {
      question: t("faq.q2"),
      answer: t("faq.a2"),
    },
    {
      question: t("faq.q3"),
      answer: t("faq.a3"),
    },
    {
      question: t("faq.q4"),
      answer: t("faq.a4"),
    },
    {
      question: t("faq.q5"),
      answer: t("faq.a5"),
    }
  ];

  return (
    <section className="bg-white dark:bg-background-dark min-h-screen py-16">
      <div className="max-w-[800px] mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-cyan-600 font-bold uppercase tracking-widest text-sm mb-3">
            {t("faq.support")}
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
            {t("faq.title")}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            {t("faq.subtitle")}
          </p>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
