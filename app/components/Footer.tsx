export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white text-base">
              eGov AI Document Validator
            </p>
            <p className="text-slate-500 text-xs mt-1">
              Powered by the Philippine Government eGov AI Platform
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <a
              href="https://egov-ai.e.gov.ph/developers/egov-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              API Documentation
            </a>
            <a
              href="https://www.dict.gov.ph"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              DICT
            </a>
            <a
              href="https://www.gov.ph"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Official Philippine Government Website
            </a>
          </div>
        </div>
        <div className="mt-6 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Republic of the Philippines. All rights
            reserved.
          </p>
          <p className="text-xs text-slate-600">
            This service is for authorized users only. All validations are
            logged.
          </p>
        </div>
      </div>
    </footer>
  );
}
