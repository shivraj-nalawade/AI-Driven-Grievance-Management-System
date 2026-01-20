import type { FC } from "react";

const Footer: FC = () => {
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
              <span className="font-bold text-lg">Grievance Flow</span>
            </div>

            <p className="text-blue-200 text-sm leading-relaxed mb-6">
              An initiative to provide transparent, efficient, and time-bound
              grievance redressal to all citizens.
            </p>

            <div className="flex gap-4">
              <a
                href="#"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">FB</span>
              </a>
              <a
                href="#"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">X</span>
              </a>
              <a
                href="#"
                className="size-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <span className="text-sm font-bold">IN</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              Quick Links
            </h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li><a className="hover:text-white hover:underline" href="#">Lodge Grievance</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Track Status</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Department Directory</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Citizen Charter</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Feedback</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              Resources
            </h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li><a className="hover:text-white hover:underline" href="#">FAQ</a></li>
              <li><a className="hover:text-white hover:underline" href="#">User Manual</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Privacy Policy</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Terms of Use</a></li>
              <li><a className="hover:text-white hover:underline" href="#">Sitemap</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white border-b border-blue-400/30 pb-2 inline-block">
              Contact Us
            </h4>
            <ul className="space-y-4 text-blue-100 text-sm">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">
                  location_on
                </span>
                <span>
                  Municipal Corporation HQ,
                  <br />
                  Civic Center, Sector 12,
                  <br />
                  New Delhi - 110001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">call</span>
                <span>Helpline: 1800-11-2233</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">mail</span>
                <span>support@grievanceflow.gov.in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-blue-400/20 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-blue-200 gap-4">
          <p>© 2023 Municipal Corporation Grievance Portal. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Last Updated: 24 Oct 2023</span>
            <span>Version 2.1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
