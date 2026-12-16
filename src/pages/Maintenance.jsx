import { useEffect, useState } from 'react';

// Fecha y hora de finalización del mantenimiento (Ecuador).
const MAINTENANCE_END = new Date('2026-12-01T11:00:00-05:00').getTime();
const MAINTENANCE_START = new Date('2026-11-30T11:00:00-05:00').getTime();
const NOW = Date.now();
const PERCENTAGE = Number(
  100 - ((MAINTENANCE_END - NOW) * 100) / (MAINTENANCE_END - MAINTENANCE_START),
).toFixed(2);
// Calcular el tiempo restante en segundos.
function getRemainingTime() {
  return Math.max(0, Math.ceil((MAINTENANCE_END - Date.now()) / 1000));
}

export default function Maintenance() {
  const [remaining, setRemaining] = useState(getRemainingTime);
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(getRemainingTime());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');

  function handleRefresh() {
    setRefreshing(true);
    setRemaining(getRemainingTime());

    window.setTimeout(() => {
      setRefreshing(false);
      // Aquí puedes consultar una API real para recuperar el estado del servicio.
    }, 1200);
  }

  return (
    <div className='psiquimed-maintenance bg-[#f9f9fb] font-[Manrope,sans-serif] text-[16px] leading-[1.6] text-[#1a1c1d] min-h-screen'>
      <header className='fixed top-0 w-full z-50 bg-[#f9f9fb]/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(57,20,148,0.06)]'>
        <div className='h-20 max-w-[1200px] mx-auto px-[24px] flex items-center justify-between'>
          <div className='flex items-center gap-[12px]'>
            <div className='flex flex-col'>
              <span className='font-[Manrope,sans-serif] text-[24px] leading-[1.4] text-[#23006b] tracking-tight'>
                Psiquimed
              </span>
              <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] uppercase text-[#7d4b8c] tracking-wider'>
                Centro de Salud Mental
              </span>
            </div>
          </div>
          <div className='flex items-center gap-[24px]'>
            <div className='hidden sm:flex items-center gap-[4px] px-[12px] py-[4px] rounded-full bg-[#fad7ff]/40'>
              <span className='w-2.5 h-2.5 rounded-full bg-[#7d4b8c] animate-pulse'></span>
              <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] text-[#330143] uppercase tracking-wider'>
                Mantenimiento Programado
              </span>
            </div>

            <button
              type='button'
              className='md:hidden w-10 h-10 rounded-lg bg-[#23006b] text-white flex items-center justify-center'
              aria-label='Abrir menú'
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className='material-symbols-outlined text-[24px]'>
                {menuOpen ? 'close' : 'menu'}
              </span>
            </button>
            <div className='hidden md:flex w-8 h-8 rounded-full bg-[#23006b] items-center justify-center'>
              <span className='material-symbols-outlined text-[#ffffff] text-[18px]'>
                person
              </span>
            </div>
          </div>
        </div>
        {menuOpen && (
          <nav className='md:hidden bg-white border-t border-[#edeef0] px-6 py-4 flex flex-col gap-4'>
            <a href='#estado-servicios' onClick={() => setMenuOpen(false)}>
              Estado de Servicios
            </a>
            <a href='#canales-atencion' onClick={() => setMenuOpen(false)}>
              Canales de Atención
            </a>
          </nav>
        )}
      </header>
      <main className='w-full pt-20 bg-[#f9f9fb] min-h-[calc(100vh-280px)]'>
        <div className='flex flex-col w-full'>
          <div className='relative w-full overflow-hidden  '>
            <div className='absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#fad7ff]/30 blur-3xl pointer-events-none'></div>
            <div className='absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-[#e7deff]/40 blur-3xl pointer-events-none'></div>
            <div className='absolute bottom-10 left-1/4 w-72 h-72 rounded-full bg-[#e8e8ea]/60 blur-2xl pointer-events-none'></div>
            <div className='max-w-[1200px] mx-auto px-[24px] relative z-10 flex flex-col items-center'>
              <div className='inline-flex items-center gap-[4px] px-[24px] py-[4px] rounded-full bg-[#ffffff] shadow-[0_2px_12px_rgba(57,20,148,0.06)] mb-[24px]'>
                <span className='relative flex h-2.5 w-2.5'>
                  <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7d4b8c] opacity-75'></span>
                  <span className='relative inline-flex rounded-full h-2.5 w-2.5 bg-[#7d4b8c]'></span>
                </span>
                <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] uppercase text-[#724181] tracking-wider font-semibold'>
                  Mantenimiento Preventivo Programado • Plataforma Segura
                </span>
              </div>

              <div className='w-32 h-32 md:w-36 md:h-36 rounded-full bg-gradient-to-b from-[#e7deff]/60 via-[#ffffff] to-[#f3f3f5] flex items-center justify-center shadow-[0_12px_32px_rgba(57,20,148,0.08)] mb-[24px] p-[8px]'>
                <svg
                  className='w-full h-full'
                  fill='none'
                  viewBox='0 0 160 160'
                  xmlns='http://www.w3.org/2000/svg'
                >
                  <circle
                    className='animate-[spin_40s_linear_infinite]'
                    cx='80'
                    cy='80'
                    r='70'
                    stroke='#ccbeff'
                    strokeDasharray='4 6'
                    strokeWidth='2'
                  ></circle>
                  <circle cx='80' cy='80' fill='#f3f3f5' r='54'></circle>
                  <path
                    d='M80 32C53 32 38 46 38 68C38 98 80 126 80 126C80 126 122 98 122 68C122 46 107 32 80 32Z'
                    fill='#e7deff'
                    opacity='0.6'
                  ></path>
                  <path
                    d='M80 44C60 44 48 56 48 72C48 95 80 116 80 116C80 116 112 95 112 72C112 56 100 44 80 44Z'
                    fill='#391494'
                  ></path>

                  <path
                    d='M58 74H67L72 63L78 85L84 68L88 77L93 74H102'
                    stroke='#ffffff'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='3'
                  ></path>
                  <path
                    d='M80 84C88 80 94 72 96 62C86 64 80 72 80 84Z'
                    fill='#f0b4fe'
                  ></path>
                  <circle cx='118' cy='46' fill='#7d4b8c' r='6'></circle>
                  <circle cx='42' cy='110' fill='#a48cff' r='4'></circle>
                </svg>
              </div>

              <div className='text-center max-w-[768px] flex flex-col gap-[12px] mb-[48px]'>
                <h1 className='font-[Manrope,sans-serif] text-[30px] sm:text-[32px] sm:text-[48px] leading-[1.2] tracking-[-0.02em] text-[#23006b] tracking-tight font-bold'>
                  Estamos Cuidando Tu Espacio Digital
                </h1>
                <p className='font-[Manrope,sans-serif] text-[18px] leading-[1.6] text-[#484553] leading-relaxed'>
                  En este momento estamos optimizando nuestros sistemas y
                  protocolos de confidencialidad clínica para garantizar un
                  entorno seguro, íntimo y confiable en tus consultas y
                  expedientes. Volveremos a estar en línea muy pronto.
                </p>
              </div>

              <div className='w-full max-w-[896px] bg-gradient-to-r from-[#4c245a] via-[#391494] to-[#23006b] text-[#ffffff] rounded-xl p-[24px] md:p-[48px] shadow-[0_16px_36px_rgba(35,0,107,0.18)] mb-[48px] relative overflow-hidden'>
                <div className='absolute -right-12 -bottom-12 w-64 h-64 bg-[#a48cff]/10 rounded-full blur-2xl pointer-events-none'></div>
                <div className='relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-center gap-[24px]'>
                  <div className='flex flex-col gap-[8px] min-w-0 w-full'>
                    <div className='flex items-center gap-[4px]'>
                      <span className='material-symbols-outlined text-[24px] text-[#fad7ff]'>
                        e911_emergency
                      </span>
                      <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] uppercase tracking-wider text-[#fad7ff] font-bold'>
                        Atención Médica y Soporte Emocional Ininterrumpido
                      </span>
                    </div>
                    <h2 className='font-[Manrope,sans-serif] text-[24px] leading-[1.4] text-[#ffffff] font-bold'>
                      ¿Estás pasando por un momento de crisis o angustia?
                    </h2>
                    <p className='font-[Manrope,sans-serif] text-[16px] leading-[1.6] text-[#ccbeff]'>
                      Tu salud mental es nuestra prioridad absoluta. Aunque el
                      portal web esté en mantenimiento técnico, puedes
                      comunicarte mediante los canales oficiales del centro si
                      necesitas asistencia.
                    </p>
                  </div>
                  <div className='flex flex-col gap-[12px] min-w-0 w-full'>
                    <a
                      className='inline-flex items-center justify-center gap-[4px] px-[24px] py-[12px] rounded-lg bg-[#25D366] text-[#ffffff] font-[Manrope,sans-serif] text-[17px] font-semibold transition-transform hover:scale-[1.02] shadow-md'
                      href='https://wa.me/593998964126'
                      rel='noopener noreferrer'
                    >
                      <span className='material-symbols-outlined text-[22px]'>
                        chat
                      </span>
                      <span>Contactar al centro</span>
                    </a>

                    <div className='flex items-center justify-center gap-[8px] text-[#e7deff] text-[12px] leading-[1] tracking-[0.05em] font-[Inter,sans-serif]'>
                      <span className='material-symbols-outlined text-[16px]'>
                        public
                      </span>
                      <span>
                        Para emergencias en Ecuador, llama al{' '}
                        <strong>911</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className='w-full max-w-[896px] bg-[#ffffff] rounded-xl p-[24px] md:p-[48px] shadow-[0_4px_24px_rgba(57,20,148,0.06)] mb-[48px]'
                id='estado-servicios'
              >
                <div className='flex flex-col md:flex-row md:items-center justify-between gap-[8px] pb-[24px]'>
                  <div className='flex flex-col'>
                    <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] uppercase text-[#7d4b8c] font-semibold'>
                      Ventana de Actualización
                    </span>
                    <span className='font-[Manrope,sans-serif] text-[16px] leading-[1.6] text-[#1a1c1d] font-semibold'>
                      Horario por confirmar con el equipo técnico
                    </span>
                  </div>
                  <div className='inline-flex items-center gap-[4px] px-[12px] py-[4px] rounded-full bg-[#edeef0] text-[#484553] font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em]'>
                    <span className='material-symbols-outlined text-[16px] text-[#7d4b8c]'>
                      schedule
                    </span>
                    <span>Tiempo de referencia</span>
                  </div>
                </div>

                <div className='grid grid-cols-4 gap-[4px] sm:gap-[12px] text-center py-[8px] my-[4px] bg-[#f3f3f5] rounded-xl'>
                  <div className='flex flex-col p-[4px] sm:p-[12px]'>
                    <span
                      className='font-[Manrope,sans-serif] text-[30px] sm:text-[32px] sm:text-[48px] leading-[1.2] tracking-[-0.02em] text-[#23006b] font-bold tracking-tight'
                      id='hours-val'
                    >
                      {hours}
                    </span>
                    <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] text-[#484553] uppercase mt-[4px]'>
                      Horas
                    </span>
                  </div>
                  <div className='flex flex-col p-[4px] sm:p-[12px]'>
                    <span
                      className='font-[Manrope,sans-serif] text-[30px] sm:text-[32px] sm:text-[48px] leading-[1.2] tracking-[-0.02em] text-[#23006b] font-bold tracking-tight'
                      id='minutes-val'
                    >
                      {minutes}
                    </span>
                    <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] text-[#484553] uppercase mt-[4px]'>
                      Minutos
                    </span>
                  </div>
                  <div className='flex flex-col p-[4px] sm:p-[12px]'>
                    <span
                      className='font-[Manrope,sans-serif] text-[30px] sm:text-[32px] sm:text-[48px] leading-[1.2] tracking-[-0.02em] text-[#7d4b8c] font-bold tracking-tight'
                      id='seconds-val'
                    >
                      {seconds}
                    </span>
                    <span className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] text-[#484553] uppercase mt-[4px]'>
                      Segundos
                    </span>
                  </div>
                  <div className='flex flex-col p-[4px] sm:p-[12px] items-center justify-center'>
                    <span className='font-[Manrope,sans-serif] text-[24px] leading-[1.4] text-[#f0b4fe] font-semibold'>
                      {PERCENTAGE}%
                    </span>
                    <span className='font-[Inter,sans-serif] text-[12px] leading-none tracking-wider text-[#484553] uppercase mt-[4px] hidden sm:block'>
                      Completado
                    </span>
                  </div>
                </div>

                <div className='flex flex-col gap-[4px] mt-[24px]'>
                  <div className='flex justify-between items-center text-[#484553] font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em]'>
                    <span className='flex items-center gap-[4px] text-[#23006b] font-semibold'>
                      <span className='material-symbols-outlined text-[16px]'>
                        lock_reset
                      </span>
                      Fase ilustrativa: mantenimiento de la plataforma
                    </span>
                    <span className='font-semibold text-[#7d4b8c] hidden sm:block '>
                      Paso 3 de 4
                    </span>
                  </div>
                  <div className='w-full h-3 rounded-full bg-[#edeef0] overflow-hidden p-0.5'>
                    <div
                      className='h-full rounded-full bg-gradient-to-r from-[#23006b] to-[#7d4b8c] transition-all duration-1000'
                      style={{ width: `${PERCENTAGE}%` }}
                    ></div>
                  </div>
                  <p className='font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] text-[#797584] mt-[4px]'>
                    Los detalles reales del mantenimiento deben configurarse
                    antes de publicar.
                  </p>
                </div>
                <div className='pt-[24px] flex flex-wrap items-center justify-between gap-[12px]'>
                  <div className='flex items-center gap-[4px] text-[#484553] font-[Manrope,sans-serif] text-[16px] leading-[1.6]'>
                    <span className='material-symbols-outlined text-[20px] text-[#7d4b8c]'>
                      shield
                    </span>
                    <span>
                      El equipo técnico trabaja para mantener la protección de
                      la información.
                    </span>
                  </div>
                  <button
                    className='inline-flex items-center gap-[4px] px-[24px] py-[4px] rounded-lg bg-[#edeef0] hover:bg-[#e8e8ea] text-[#23006b] font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] transition-colors'
                    id='refresh-status-btn'
                    onClick={handleRefresh}
                    disabled={refreshing}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}
                      id='refresh-icon'
                    >
                      sync
                    </span>
                    <span>Actualizar estado visual (demo)</span>
                  </button>
                </div>
              </div>

              <div className='w-full max-w-[896px] grid grid-cols-1 md:grid-cols-12 gap-[24px] mb-[48px]'>
                <div className='md:col-span-7 bg-[#ffffff] rounded-xl p-[24px] flex flex-col justify-between shadow-[0_2px_12px_rgba(57,20,148,0.04)]'>
                  <div className='flex flex-col gap-[12px]'>
                    <div className='w-10 h-10 rounded-lg bg-[#e7deff] flex items-center justify-center text-[#23006b]'>
                      <span className='material-symbols-outlined text-[22px]'>
                        event_available
                      </span>
                    </div>
                    <h3 className='font-[Manrope,sans-serif] text-[24px] leading-[1.4] text-[#23006b] font-bold'>
                      ¿Tienes una teleconsulta hoy?
                    </h3>
                    <p className='font-[Manrope,sans-serif] text-[16px] leading-[1.6] text-[#484553]'>
                      Tus citas agendadas, recetas médicas digitales y enlaces
                      directos a salas de teleconsulta{' '}
                      <strong>se mantienen totalmente vigentes. </strong>
                      Confirma el acceso y horario directamente con tu
                      especialista.
                    </p>
                  </div>
                  <div className='flex items-center gap-[4px] pt-[8px] text-[#7d4b8c] font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] font-semibold'>
                    <span className='material-symbols-outlined text-[18px]'>
                      verified
                    </span>
                    <span>Consulta con el centro para confirmar tu cita</span>
                  </div>
                </div>
              </div>

              <div className='w-full max-w-[896px] bg-[#f3f3f5]/70 rounded-xl p-[24px] flex flex-col sm:flex-row items-center justify-between gap-[24px] text-center sm:text-left'>
                <div className='flex items-center gap-[24px]'>
                  <div className='w-12 h-12 rounded-full bg-[#ffffff] flex items-center justify-center text-[#23006b] shadow-sm shrink-0'>
                    <span className='material-symbols-outlined text-[24px]'>
                      verified_user
                    </span>
                  </div>
                  <div className='flex flex-col'>
                    <span className='font-[Manrope,sans-serif] text-[17px] text-[#23006b] font-bold'>
                      Compromiso Bioético y Privacidad Médica
                    </span>
                    <span className='font-[Manrope,sans-serif] text-[14px] text-[#484553]'>
                      Protección y confidencialidad de la información clínica.
                    </span>
                  </div>
                </div>
                <div className='flex items-center gap-[4px] text-[#484553] font-[Inter,sans-serif] text-[12px] leading-[1] tracking-[0.05em] shrink-0'>
                  <span className='material-symbols-outlined text-[18px] text-[#7d4b8c]'>
                    lock
                  </span>
                  <span>Privacidad de la información</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
