import type { FC } from "react";
import { useState } from "react";

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: FC<FAQItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="border-b border-gray-200 dark:border-gray-800">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full py-6 flex items-center justify-between text-left focus:outline-none group"
      >
        <span
          className={`text-lg font-bold ${
            isOpen
              ? "text-primary"
              : "text-gray-900 dark:text-white"
          } group-hover:text-primary transition-colors`}
        >
          {question}
        </span>

        <span
          className={`material-symbols-outlined transform transition-transform duration-300 ${
            isOpen
              ? "rotate-180 text-primary"
              : "text-gray-400"
          }`}
        >
          expand_more
        </span>
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen
            ? "max-h-96 opacity-100 mb-6"
            : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
};

interface FAQData {
  question: string;
  answer: string;
}

const FAQ: FC = () => {
  const faqs: FAQData[] = [
    {
      question: "How do I lodge a new grievance?",
      answer:
        "You can lodge a grievance by clicking the 'Lodge New Grievance' button on the homepage. You will need to verify your mobile number via OTP, select the relevant department, and provide details of the issue along with optional photo evidence."
    },
    {
      question: "How can I track the status of my complaint?",
      answer:
        "Click on the 'Track Your Status' button on the homepage. Enter your unique Grievance Reference Number sent to your mobile to view the real-time progress of your complaint."
    },
    {
      question: "What is the expected resolution time?",
      answer:
        "Resolution time varies by department. Typical issues like street light repair or garbage collection are resolved within 48–72 hours. Complex issues involving civil work may take up to 15 days."
    },
    {
      question: "Can I edit my complaint after submission?",
      answer:
        "No, once a complaint is submitted, it cannot be edited. However, you can add additional comments or reopen a closed complaint if you are not satisfied with the resolution."
    },
    {
      question: "Is there a mobile app available?",
      answer:
        "Yes, the 'Grievance Flow' app is available for both Android and iOS devices. You can find download links at the bottom of the homepage."
    }
  ];

  return (
    <div className="bg-white dark:bg-[#17191c] min-h-screen py-12">
      <div className="max-w-[800px] mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-primary font-bold uppercase tracking-wider text-sm mb-2">
            Support
          </p>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Can't find the answer you're looking for? Reach out to our customer support team.
          </p>
        </div>

        <div className="bg-surface-light dark:bg-[#1e2327] rounded-2xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
          {faqs.map((faq) => (
            <FAQItem
              key={faq.question}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
