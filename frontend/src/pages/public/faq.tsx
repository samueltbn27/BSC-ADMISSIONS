import { FaqList } from '@/components/shared/admission-content';
export default function Faq() {
  return (
    <div className="container-page section-space max-w-3xl">
      <h1 className="section-title">Pusat bantuan</h1>
      <p className="mb-8 mt-4 text-slate-600">
        Jawaban untuk langkah-langkah pendaftaran di portal.
      </p>
      <FaqList />
    </div>
  );
}
