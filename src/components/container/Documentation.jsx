import { NavLink } from 'react-router-dom';

export default function Documentation() {
  return (
    <div className='py-xl bg-surface px-8'>
      <div className='max-w-4xl mx-auto bg-surface-container-lowest rounded-xl p-8 md:p-10 border border-outline-variant/30 shadow-[0_4px_24px_-4px_rgba(57,20,148,0.06)] flex flex-col items-center text-center'>
        <span className='text-xs font-semibold text-secondary px-3 py-1 bg-secondary-container/25 rounded-full mb-sm uppercase tracking-wider'>
          Herramientas para el Paciente
        </span>
        <h2 className='font-headline-md text-headline-md text-on-surface mb-sm'>
          Documentación y Apoyo Personal
        </h2>
        <p className='font-body-md text-body-md text-on-surface-variant mb-lg max-w-2xl'>
          Antes de tu primera consulta, revisa y completa tu autorización médica
          de manera sencilla. También puedes acceder en cualquier momento a tu
          plan de seguridad como guía de bienestar y contención.
        </p>
        <div className='flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto'>
          <button className='w-full sm:w-auto bg-primary-container text-on-primary px-7 py-3.5 rounded-xl font-manrope font-semibold text-base flex items-center justify-center gap-2.5 hover:bg-surface-tint transition-all active:scale-95 duration-150 ease-in-out shadow-[0_8px_20px_-4px_rgba(57,20,148,0.25)]'>
            <NavLink to='/consent'>
              <span className='material-symbols-outlined text-xl'>
                assignment_turned_in
              </span>
              <span>Consentimiento Informado</span>
            </NavLink>
          </button>
          <button className='w-full sm:w-auto bg-surface-container-lowest text-primary-container border border-primary-container/25 px-7 py-3.5 rounded-xl font-manrope font-semibold text-base flex items-center justify-center gap-2.5 hover:bg-primary-fixed/40 hover:border-primary-container/50 transition-all active:scale-95 duration-150 ease-in-out shadow-sm'>
            <NavLink to='/security-plan'>
              <span className='material-symbols-outlined text-xl text-secondary'>
                health_and_safety
              </span>
              <span>Mi plan de seguridad</span>
            </NavLink>
          </button>
        </div>
      </div>
    </div>
  );
}
