import { Link } from 'react-router-dom';
import { ADMISSION_STEPS } from '@/components/shared/admission-content';
import { buttonStyles } from '@/components/ui/button';
export default function AlurPendaftaran() {
  return (
    <div className="container-page section-space max-w-4xl">
      <h1 className="section-title">Alur pendaftaran</h1>
      <p className="mt-4 text-slate-600">
        Ikuti setiap tahap dan pantau perkembangannya melalui portal.
      </p>
      <ol className="my-10">
        {ADMISSION_STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-5 border-b border-slate-200 py-6">
            <span className="step-marker">{i + 1}</span>
            <div>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-slate-600">{s.description}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link to="/register" className={buttonStyles()}>
        Mulai Pendaftaran
      </Link>
    </div>
  );
}
