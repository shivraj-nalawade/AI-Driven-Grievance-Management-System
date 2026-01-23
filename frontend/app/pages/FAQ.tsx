import type { FC } from "react";
import { useState } from "react";

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: FC<FAQItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="bg-gray-50 dark:bg-[#23272b] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 mb-4">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none group hover:bg-gray-100 dark:hover:bg-[#2a2f34] transition-colors"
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
        <div className="px-6 pb-5 border-t border-gray-200 dark:border-gray-700">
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
    <section className="bg-white dark:bg-background-dark min-h-screen py-16">
      <div className="max-w-[800px] mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-cyan-600 font-bold uppercase tracking-widest text-sm mb-3">
            Support
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Can't find the answer you're looking for? Reach out to our customer support team.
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
