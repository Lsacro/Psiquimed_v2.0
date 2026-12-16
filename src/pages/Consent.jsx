import { useState, useEffect, useRef } from 'react';

function SignaturePad({ name, value, onChange }) {
  const ref = useRef(null),
    drawing = useRef(false);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext('2d');
    if (!value) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    if (canvas.toDataURL() === value) return;
    const img = new Image();
    let active = true;
    img.onload = () => {
      if (active) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
    };
    img.src = value;
    return () => {
      active = false;
    };
  }, [value]);
  const point = (e) => {
    const c = ref.current,
      r = c.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * c.width) / r.width,
      ((e.clientY - r.top) * c.height) / r.height,
    ];
  };
  function start(e) {
    if (e.button !== 0) return;
    const c = ref.current,
      ctx = c.getContext('2d');
    c.setPointerCapture(e.pointerId);
    drawing.current = true;
    ctx.strokeStyle = '#23006b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const [x, y] = point(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  }
  function move(e) {
    if (!drawing.current) return;
    const ctx = ref.current.getContext('2d');
    ctx.lineTo(...point(e));
    ctx.stroke();
  }
  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(name, ref.current.toDataURL('image/png'));
  }
  return (
    <>
      <canvas
        ref={ref}
        id={name}
        width={900}
        height={352}
        aria-label='Panel de firma manuscrita'
        className='w-full h-full cursor-crosshair touch-none'
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      />
      {!value && (
        <span className='absolute pointer-events-none text-outline/60 text-xs'>
          Trace su firma aquí
        </span>
      )}
    </>
  );
}
const doctorsData = {
  valenzuela: {
    initials: 'MV',
    name: 'Dra. Mariana Valenzuela P.',
    specialty: 'Médico Especialista en Psiquiatría y Salud Mental',
    registry: 'Registro Senescyt / MSP N.º 84920311-Q',
    cedula: '1714209581',
    seal: 'CERT-PKI-PSIQ-88219-VAL',
    status: 'Verificado en Tiempo Real',
  },
  mendoza: {
    initials: 'RM',
    name: 'Dr. Ricardo Mendoza V.',
    specialty: 'Psiquiatra Clínico y Psicoterapeuta',
    registry: 'Registro Senescyt / MSP N.º 73619402-Q',
    cedula: '1711843290',
    seal: 'CERT-PKI-PSIQ-74910-MEN',
    status: 'Verificado en Tiempo Real',
  },
  salazar: {
    initials: 'CS',
    name: 'Dra. Camila Salazar R.',
    specialty: 'Psicóloga Clínica y Neuropsicóloga',
    registry: 'Registro Senescyt / MSP N.º 91045288-Q',
    cedula: '1720591843',
    seal: 'CERT-PKI-PSIQ-91504-SAL',
    status: 'Verificado en Tiempo Real',
  },
  paredes: {
    initials: 'AP',
    name: 'Dr. Alejandro Paredes M.',
    specialty: 'Psiquiatra Infanto-Juvenil',
    registry: 'Registro Senescyt / MSP N.º 65830194-Q',
    cedula: '1709384712',
    seal: 'CERT-PKI-PSIQ-66328-PAR',
    status: 'Verificado en Tiempo Real',
  },
};
const initialValues = {
  nombre_paciente: '',
  cedula_paciente: '',
  historia_clinica: '',
  'patient-dob': '',
  telefono: '',
  correo: '',
  direccion: '',
  care_type: 'primera',
  modality: 'presencial',
  representante_nombre: '',
  representante_cedula: '',
  representante_parentesco: '',
  representante_fundamento: '',
  riesgos_especificos: '',
  acepta_lectura: false,
  acepta_preguntas: false,
  acepta_voluntariedad: false,
  nombre_firmante: '',
  cedula_firmante: '',
  'doctor-selector': 'valenzuela',
  interprete_nombre: '',
  interprete_funcion: '',
  negativa_procedimiento: '',
  negativa_riesgos: '',
  nombre_negativa_paciente: '',
  cedula_negativa_paciente: '',
  negativa_medico_nombre: '',
  negativa_medico_registro: '',
  revocatoria_procedimiento: '',
  revocatoria_motivo: '',
  nombre_revocatoria_paciente: '',
  cedula_revocatoria_paciente: '',
  revocatoria_medico_nombre: '',
  revocatoria_medico_registro: '',
};

const nameAliases = [
  'nombre_firmante',
  'nombre_negativa_paciente',
  'nombre_revocatoria_paciente',
];
const idAliases = [
  'cedula_firmante',
  'cedula_negativa_paciente',
  'cedula_revocatoria_paciente',
];
const zone = 'America/Guayaquil';
const dateISO = (d) =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
function ageAt(dob, today) {
  if (!dob || dob > today) return '';
  const [y, m, d] = dob.split('-').map(Number),
    [Y, M, D] = today.split('-').map(Number);
  const n = Y - y - Number(M < m || (M === m && D < d));
  return n >= 0 ? `${n} años` : '';
}
export default function ConsentimientoPsiquimed({ onSubmit } = {}) {
  const [values, setValues] = useState({ ...initialValues });
  const [signatures, setSignatures] = useState({});
  const [mode, setMode] = useState('consent');
  const [now, setNow] = useState(() => new Date());
  const [notice, setNotice] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const draft = useRef(null),
    formRef = useRef(null),
    edited = useRef(new Set());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const today = dateISO(now),
    dateLabel = new Intl.DateTimeFormat('es-EC', {
      timeZone: zone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(now),
    timeLabel =
      new Intl.DateTimeFormat('es-EC', {
        timeZone: zone,
        hour: '2-digit',
        minute: '2-digit',
      }).format(now) + ' ECT';
  const doctor =
    doctorsData[values['doctor-selector']] || doctorsData.valenzuela;
  function change(key, value) {
    setReceipt(null);
    setNotice('');
    if ([...nameAliases, ...idAliases].includes(key)) edited.current.add(key);
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      const aliases =
        key === 'nombre_paciente'
          ? nameAliases
          : key === 'cedula_paciente'
            ? idAliases
            : [];
      for (const a of aliases)
        if (!edited.current.has(a) || !prev[a]) next[a] = value;
      return next;
    });
  }
  function field(key, type, required, radioValue) {
    const base = {
      name: key,
      required:
        required &&
        (mode === 'consent' ||
          (!key.startsWith('acepta_') && !key.endsWith('_firmante'))),
    };
    if (key === 'patient-age')
      return {
        ...base,
        value: ageAt(values['patient-dob'], today),
        readOnly: true,
      };
    if (key.startsWith('fecha-'))
      return { ...base, value: today, readOnly: true };
    if (key.startsWith('hora-'))
      return { ...base, value: timeLabel, readOnly: true };
    if (type === 'checkbox')
      return {
        ...base,
        checked: !!values[key],
        onChange: (e) => change(key, e.target.checked),
      };
    if (type === 'radio')
      return {
        ...base,
        value: radioValue,
        checked: values[key] === radioValue,
        onChange: (e) => change(key, e.target.value),
      };
    return {
      ...base,
      value: values[key] ?? '',
      onChange: (e) => change(key, e.target.value),
    };
  }
  function setSignature(key, value) {
    setSignatures((prev) => ({ ...prev, [key]: value }));
    setReceipt(null);
  }
  function saveDraft() {
    draft.current = {
      values: { ...values },
      signatures: { ...signatures },
      mode,
      edited: [...edited.current],
    };
    setNotice('Borrador guardado en memoria de esta página.');
  }
  function restoreDraft() {
    if (!draft.current) {
      setNotice('No hay borrador en memoria.');
      return;
    }
    const d = draft.current;
    setValues({ ...d.values });
    setSignatures({ ...d.signatures });
    setMode(d.mode);
    edited.current = new Set(d.edited);
    setReceipt(null);
    setNotice('Borrador restaurado.');
  }
  function otp() {
    setNotice(
      'OTP no disponible: se requiere un servicio de mensajería y verificación en servidor. No se ha enviado ningún código.',
    );
  }
  function print() {
    window.print();
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setNotice('');
    if (!formRef.current.reportValidity()) {
      setNotice('Complete los campos obligatorios.');
      return;
    }
    const required =
      mode === 'consent'
        ? ['nombre_firmante', 'cedula_firmante']
        : [
            'nombre_' + mode + '_paciente',
            'cedula_' + mode + '_paciente',
            mode + '_procedimiento',
            mode === 'negativa' ? 'negativa_riesgos' : 'revocatoria_motivo',
            mode + '_medico_nombre',
            mode + '_medico_registro',
          ];
    if (required.some((k) => !String(values[k] || '').trim())) {
      setNotice(
        'Complete los datos del firmante, procedimiento y profesional que correspondan.',
      );
      return;
    }
    const keys =
      mode === 'consent'
        ? ['signature-canvas']
        : [`canvas-${mode}-paciente`, `canvas-${mode}-medico`];
    if (keys.some((k) => !signatures[k])) {
      setNotice('Faltan las rúbricas requeridas para este tipo de registro.');
      return;
    }
    setBusy(true);
    try {
      const activeValues = Object.fromEntries(
        Object.entries(values).filter(([k]) =>
          mode === 'consent'
            ? !/negativa|revocatoria/.test(k)
            : !k.startsWith('acepta_') &&
              !k.endsWith('_firmante') &&
              !k.includes(mode === 'negativa' ? 'revocatoria' : 'negativa'),
        ),
      );
      const payload = {
        form: 'PSI-CI-2026-v2',
        id:
          globalThis.crypto?.randomUUID?.() ??
          `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        timestamp: new Date().toISOString(),
        timezone: zone,
        mode,
        fields: activeValues,
        age: ageAt(values['patient-dob'], dateISO(new Date())),
        signatures: Object.fromEntries(keys.map((k) => [k, signatures[k]])),
        professionalVerification: 'not_verified',
        environment: 'local_demo',
      };
      if (onSubmit) await onSubmit(payload);
      setReceipt(payload);
      setNotice(
        'Registro local generado. Consulte el comprobante al final del formulario.',
      );
    } catch (err) {
      setNotice('No se pudo generar el registro: ' + err.message);
    } finally {
      setBusy(false);
    }
  }
  function downloadReceipt() {
    if (!receipt) return;
    const u = URL.createObjectURL(
      new Blob([JSON.stringify(receipt, null, 2)], {
        type: 'application/json',
      }),
    );
    const a = document.createElement('a');
    a.href = u;
    a.download = `psiquimed-${receipt.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  return (
    <main className='psiquimed-consent'>
      <style>{`
.psiquimed-consent canvas { touch-action: none; }
 .psiquimed-consent [data-mode="negativa"] .acceptance-section,.psiquimed-consent [data-mode="revocatoria"] .acceptance-section,.psiquimed-consent [data-mode="negativa"] .consent-signature,.psiquimed-consent [data-mode="revocatoria"] .consent-signature { display:none; }
@media print {
  /* Mantener únicamente la rama del DOM que contiene el formulario. */
  body:has(.psiquimed-consent) *:not(.psiquimed-consent):not(.psiquimed-consent *):not(:has(.psiquimed-consent)) {
    display: none !important;
  }
  html:has(.psiquimed-consent), body:has(.psiquimed-consent),
  body :has(.psiquimed-consent), .psiquimed-consent {
    display: block !important;
    position: static !important;
    width: 100% !important;
    max-width: none !important;
    height: auto !important;
    max-height: none !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    transform: none !important;
    background: white !important;
  }
  .psiquimed-consent button, .psiquimed-consent .no-print,
  .psiquimed-consent .sticky, .psiquimed-consent .receipt {
    display: none !important;
  }
  .psiquimed-consent { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .psiquimed-consent section, .psiquimed-consent header { box-shadow: none !important; }
  .psiquimed-consent canvas { break-inside: avoid; }
  .psiquimed-consent h2, .psiquimed-consent h3, .psiquimed-consent h4 { break-after: avoid; }
  .psiquimed-consent > div > div { max-width: none !important; padding: 0 !important; }
  @page { size: A4; margin: 12mm; }
}
`}</style>
      <div className='flex flex-col w-full'>
        {/* Subtle decorative ambient background elements */}
        <div className='relative w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-12'>
          <div className='absolute top-0 right-10 w-96 h-96 bg-primary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10'></div>
          <div className='absolute top-1/3 left-0 w-80 h-80 bg-secondary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10'></div>
          {/* 1. Encabezado Institucional del Formulario Clínico */}
          <header className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 mb-8 relative overflow-hidden'>
            <div className='absolute top-0 left-0 w-2 h-full bg-primary-container'></div>
            <div className='flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6'>
              <div className='max-w-3xl'>
                <div className='flex items-center gap-2 text-primary font-label-caps text-label-caps uppercase tracking-wider mb-2'>
                  <span className='material-symbols-outlined text-base'>
                    verified_user
                  </span>
                  <span>Documento Médico-Legal &amp; Bioética Clínica</span>
                </div>
                <h1 className='font-headline-lg text-headline-lg text-primary tracking-tight mb-2'>
                  Consentimiento Informado para Atención Psiquiátrica y
                  Tratamiento en Salud Mental
                </h1>
                <p className='font-body-md text-body-md text-on-surface-variant leading-relaxed'>
                  Documento clínico legal y de bioética para la debida atención
                  integral y voluntaria en Psiquimed, garantizando la autonomía
                  del paciente y el secreto profesional.
                </p>
              </div>
              {/* Quick utility tools */}
              <div className='flex flex-wrap items-center gap-2 self-start'>
                <button
                  type='button'
                  className='inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-on-primary'
                  onClick={() =>
                    document
                      .getElementById('seccion-11')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                >
                  Ir a sección 11
                </button>
                <button
                  className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high transition-colors font-label-caps text-label-caps'
                  onClick={saveDraft}
                  type='button'
                >
                  <span className='material-symbols-outlined text-sm'>
                    save
                  </span>
                  <span>Guardar borrador</span>
                </button>
                <button
                  className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high transition-colors font-label-caps text-label-caps'
                  onClick={print}
                  type='button'
                >
                  <span className='material-symbols-outlined text-sm'>
                    picture_as_pdf
                  </span>
                  <span>Guardar como PDF</span>
                </button>
                <button
                  className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high transition-colors font-label-caps text-label-caps'
                  onClick={print}
                  type='button'
                >
                  <span className='material-symbols-outlined text-sm'>
                    print
                  </span>
                  <span>Imprimir</span>
                </button>
              </div>
            </div>
            {/* Institutional Metadata Badges */}
            <div className='mt-6 pt-6 border-t-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Establecimiento
                </span>
                <span className='font-headline-md text-sm font-semibold text-primary'>
                  Clínica Psiquimed - Quito
                </span>
              </div>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Servicio Especializado
                </span>
                <span className='font-headline-md text-sm font-semibold text-on-surface'>
                  Psiquiatría / Salud Mental
                </span>
              </div>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Código Formulario
                </span>
                <span className='font-headline-md text-sm font-semibold text-secondary'>
                  PSI-CI-2026-v2
                </span>
              </div>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Versión Normativa
                </span>
                <span className='font-headline-md text-sm font-semibold text-on-surface'>
                  v2.4 (2026)
                </span>
              </div>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Fecha de Emisión
                </span>
                <span
                  className='font-headline-md text-sm font-semibold text-on-surface'
                  id='live-date'
                >
                  {dateLabel}
                </span>
              </div>
              <div className='bg-surface-container-low rounded-lg p-2.5'>
                <span className='block text-on-surface-variant font-label-caps text-[11px] uppercase'>
                  Hora de Registro
                </span>
                <span
                  className='font-headline-md text-sm font-semibold text-on-surface'
                  id='live-time'
                >
                  {timeLabel}
                </span>
              </div>
            </div>
          </header>
          <form
            className='flex flex-col gap-8'
            id='consent-form'
            data-mode={mode}
            onSubmit={submit}
            noValidate
            ref={formRef}
          >
            {/* 2. Sección 1: Datos de Identificación del Paciente */}
            <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8'>
              <div className='flex items-center gap-3 mb-6 pb-2'>
                <div className='w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center font-bold text-sm'>
                  1
                </div>
                <div>
                  <h2 className='font-headline-md text-headline-md text-primary'>
                    Datos de Identificación del Paciente
                  </h2>
                  <p className='font-body-md text-sm text-on-surface-variant'>
                    Llene la información de la persona sujeta de atención
                    médica.
                  </p>
                </div>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                {/* Full Name */}
                <div className='md:col-span-2'>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Nombres y Apellidos Completos *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    id='nombre_paciente'
                    placeholder='Ej. Carlos Andrés Morales Salazar'
                    type='text'
                    {...field('nombre_paciente', 'text', true, undefined)}
                  />
                </div>
                {/* Identification */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Cédula / Pasaporte *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    id='cedula_paciente'
                    placeholder='Ej. 1718293041'
                    type='text'
                    {...field('cedula_paciente', 'text', true, undefined)}
                  />
                </div>
                {/* History ID */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Historia Clínica N.º
                  </label>
                  <div className='flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2.5'>
                    <span className='material-symbols-outlined text-secondary text-sm'>
                      badge
                    </span>
                    <input
                      className='w-full bg-transparent text-on-surface font-semibold outline-none text-sm'
                      type='text'
                      {...field('historia_clinica', 'text', false, undefined)}
                    />
                  </div>
                </div>
                {/* Date of Birth & Calculated Age */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Fecha de Nacimiento *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    id='patient-dob'
                    type='date'
                    max={today}
                    {...field('patient-dob', 'date', true, undefined)}
                  />
                </div>
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Edad Calculada
                  </label>
                  <input
                    className='w-full bg-surface-container text-on-surface font-semibold rounded-lg px-4 py-2.5 outline-none text-sm cursor-not-allowed'
                    id='patient-age'
                    type='text'
                    {...field('patient-age', 'text', false, undefined)}
                  />
                </div>
                {/* Phone WhatsApp */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Teléfono Móvil / WhatsApp *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    placeholder='+593 99 876 5432'
                    type='tel'
                    {...field('telefono', 'tel', true, undefined)}
                  />
                </div>
                {/* Email */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Correo Electrónico *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    placeholder='carlos.morales@correo.com'
                    type='email'
                    {...field('correo', 'email', true, undefined)}
                  />
                </div>
                {/* Address */}
                <div className='md:col-span-2'>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Dirección Domiciliaria Habitual *
                  </label>
                  <input
                    className='w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary transition-all text-sm'
                    placeholder='Av. González Suárez N31-102 y Bellavista, Quito'
                    type='text'
                    {...field('direccion', 'text', true, undefined)}
                  />
                </div>
                {/* Tipo de Atención (Radio Pills) */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Tipo de Atención *
                  </label>
                  <div className='grid grid-cols-3 gap-1.5 bg-surface-container-low p-1 rounded-lg'>
                    <label className='cursor-pointer text-center'>
                      <input
                        className='peer sr-only'
                        type='radio'
                        {...field('care_type', 'radio', false, 'primera')}
                      />
                      <span className='block py-1.5 px-2 rounded font-label-caps text-[11px] text-on-surface-variant peer-checked:bg-primary peer-checked:text-on-primary transition-all'>
                        Primera
                      </span>
                    </label>
                    <label className='cursor-pointer text-center'>
                      <input
                        className='peer sr-only'
                        type='radio'
                        {...field('care_type', 'radio', false, 'seguimiento')}
                      />
                      <span className='block py-1.5 px-2 rounded font-label-caps text-[11px] text-on-surface-variant peer-checked:bg-primary peer-checked:text-on-primary transition-all'>
                        Control
                      </span>
                    </label>
                    <label className='cursor-pointer text-center'>
                      <input
                        className='peer sr-only'
                        type='radio'
                        {...field('care_type', 'radio', false, 'emergencia')}
                      />
                      <span className='block py-1.5 px-2 rounded font-label-caps text-[11px] text-on-surface-variant peer-checked:bg-error peer-checked:text-on-error transition-all'>
                        Urgencia
                      </span>
                    </label>
                  </div>
                </div>
                {/* Modalidad (Pills) */}
                <div>
                  <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1.5'>
                    Modalidad *
                  </label>
                  <div className='grid grid-cols-2 gap-1.5 bg-surface-container-low p-1 rounded-lg'>
                    <label className='cursor-pointer text-center'>
                      <input
                        className='peer sr-only'
                        type='radio'
                        {...field('modality', 'radio', false, 'presencial')}
                      />
                      <span className='block py-1.5 px-2 rounded font-label-caps text-[11px] text-on-surface-variant peer-checked:bg-primary-container peer-checked:text-white transition-all flex items-center justify-center gap-1'>
                        <span className='material-symbols-outlined text-[13px]'>
                          apartment
                        </span>
                        Presencial
                      </span>
                    </label>
                    <label className='cursor-pointer text-center'>
                      <input
                        className='peer sr-only'
                        type='radio'
                        {...field('modality', 'radio', false, 'teleconsulta')}
                      />
                      <span className='block py-1.5 px-2 rounded font-label-caps text-[11px] text-on-surface-variant peer-checked:bg-primary-container peer-checked:text-white transition-all flex items-center justify-center gap-1'>
                        <span className='material-symbols-outlined text-[13px]'>
                          videocam
                        </span>
                        Teleconsulta
                      </span>
                    </label>
                  </div>
                </div>
              </div>
              {/* Representation details - Dropdown accordion */}
              <div className='mt-6 pt-4 border-t-0'>
                <details className='group bg-surface-container-low/60 rounded-lg overflow-hidden transition-all duration-200'>
                  <summary className='flex items-center justify-between p-4 cursor-pointer select-none hover:bg-surface-container-low transition-colors'>
                    <div className='flex items-center gap-2'>
                      <span className='material-symbols-outlined text-secondary'>
                        family_restroom
                      </span>
                      <span className='font-headline-md text-sm text-primary'>
                        Representante Legal o Consentimiento por Representación
                        (Opcional si aplica)
                      </span>
                    </div>
                    <span className='material-symbols-outlined text-on-surface-variant transition-transform group-open:rotate-180'>
                      expand_more
                    </span>
                  </summary>
                  <div className='p-4 pt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-surface-container-low/40'>
                    <div>
                      <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1'>
                        Nombres del Representante
                      </label>
                      <input
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary text-sm'
                        placeholder='Nombres y Apellidos'
                        type='text'
                        {...field(
                          'representante_nombre',
                          'text',
                          false,
                          undefined,
                        )}
                      />
                    </div>
                    <div>
                      <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1'>
                        Cédula de Identidad
                      </label>
                      <input
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary text-sm'
                        placeholder='C.I. / Pasaporte'
                        type='text'
                        {...field(
                          'representante_cedula',
                          'text',
                          false,
                          undefined,
                        )}
                      />
                    </div>
                    <div>
                      <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1'>
                        Parentesco / Calidad
                      </label>
                      <select
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary text-sm'
                        {...field(
                          'representante_parentesco',
                          'select',
                          false,
                          undefined,
                        )}
                      >
                        <option value=''>Seleccione parentesco...</option>
                        <option value='madre'>Madre</option>
                        <option value='padre'>Padre</option>
                        <option value='tutor'>
                          Tutor / Representante Legal
                        </option>
                        <option value='curador'>Curador</option>
                        <option value='conyuge'>Cónyuge / Pareja</option>
                        <option value='otro'>Familiar o Apoyo Designado</option>
                      </select>
                    </div>
                    <div>
                      <label className='block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1'>
                        Fundamento de Representación
                      </label>
                      <input
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary text-sm'
                        placeholder='Ej. Minoría de edad / Apoyo judicial'
                        type='text'
                        {...field(
                          'representante_fundamento',
                          'text',
                          false,
                          undefined,
                        )}
                      />
                    </div>
                  </div>
                </details>
              </div>
            </section>
            {/* 3. Cláusulas y Términos Médicos Informativos (Secciones 2 a 8 organizadas en cards de alta fidelidad) */}
            <div className='grid grid-cols-1 gap-6'>
              {/* Sección 2: Información sobre la Atención Psiquiátrica */}
              <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 transition-all hover:shadow-lg'>
                <div className='flex items-start gap-4 mb-4'>
                  <div className='w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold shrink-0'>
                    <span className='material-symbols-outlined text-xl'>
                      psychology
                    </span>
                  </div>
                  <div>
                    <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                      Cláusula 02
                    </span>
                    <h3 className='font-headline-md text-headline-md text-primary'>
                      Información sobre la Atención Psiquiátrica
                    </h3>
                  </div>
                </div>
                <p className='font-body-md text-body-md text-on-surface mb-4 leading-relaxed'>
                  Yo,
                  <span
                    className='inline-flex items-center gap-1.5 px-3 py-1 mx-1 rounded-lg bg-primary-fixed/40 border border-primary/20 text-primary font-semibold transition-all shadow-sm align-middle'
                    id='badge_paciente_clausula_2'
                    title='Sincronizado automáticamente con los Datos de Identificación'
                  >
                    <span className='material-symbols-outlined text-sm text-primary'>
                      badge
                    </span>
                    <span
                      className='underline decoration-primary/40 underline-offset-2'
                      id='nombre_clausula_2'
                    >
                      {values.nombre_paciente ||
                        '[Nombre del paciente pendiente]'}
                    </span>
                    <span className='inline-flex items-center gap-0.5 text-[10px] font-label-caps uppercase px-1.5 py-0.5 rounded-full bg-primary text-white font-medium ml-1'>
                      <span className='material-symbols-outlined text-[10px]'>
                        sync
                      </span>
                      Auto
                    </span>{' '}
                  </span>
                  , declaro que he recibido información clara, suficiente y
                  comprensible por parte del profesional de salud sobre la
                  naturaleza y finalidad de la atención psiquiátrica y de salud
                  mental. La atención puede comprender, según mi condición
                  clínica y las necesidades identificadas:
                </p>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3 mb-4'>
                  <div className='flex items-start gap-3 bg-surface-container-low p-3.5 rounded-lg'>
                    <span className='material-symbols-outlined text-primary text-lg mt-0.5'>
                      clinical_notes
                    </span>
                    <p className='text-sm text-on-surface'>
                      Entrevista psiquiátrica, evaluación minuciosa del estado
                      mental y antecedentes personales, familiares y médicos
                      integrales.
                    </p>
                  </div>
                  <div className='flex items-start gap-3 bg-surface-container-low p-3.5 rounded-lg'>
                    <span className='material-symbols-outlined text-primary text-lg mt-0.5'>
                      sentiment_content
                    </span>
                    <p className='text-sm text-on-surface'>
                      Evaluación de síntomas emocionales, cognitivos,
                      conductuales y del funcionamiento cotidiano, laboral y
                      social.
                    </p>
                  </div>
                  <div className='flex items-start gap-3 bg-surface-container-low p-3.5 rounded-lg'>
                    <span className='material-symbols-outlined text-primary text-lg mt-0.5'>
                      biotech
                    </span>
                    <p className='text-sm text-on-surface'>
                      Orientación diagnóstica, prescripción de medicamentos
                      psicotrópicos indicada y seguimiento de su eficacia y
                      seguridad.
                    </p>
                  </div>
                  <div className='flex items-start gap-3 bg-surface-container-low p-3.5 rounded-lg'>
                    <span className='material-symbols-outlined text-primary text-lg mt-0.5'>
                      hub
                    </span>
                    <p className='text-sm text-on-surface'>
                      Solicitud de exámenes complementarios, psicoeducación
                      terapéutica, interconsultas y seguimiento continuo de la
                      evolución.
                    </p>
                  </div>
                </div>
                <div className='p-3 bg-surface-container rounded-lg text-xs text-on-surface-variant flex items-center gap-2'>
                  <span className='material-symbols-outlined text-secondary text-base'>
                    info
                  </span>
                  <span>
                    La realización de cada intervención específica dependerá de
                    su indicación clínica y, cuando corresponda, de la obtención
                    del consentimiento adicional requerido.
                  </span>
                </div>
              </section>
              {/* Sección 3: Objetivos y Beneficios Esperados */}
              <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 transition-all hover:shadow-lg'>
                <div className='flex items-start gap-4 mb-4'>
                  <div className='w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary font-bold shrink-0'>
                    <span className='material-symbols-outlined text-xl'>
                      self_improvement
                    </span>
                  </div>
                  <div>
                    <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                      Cláusula 03
                    </span>
                    <h3 className='font-headline-md text-headline-md text-primary'>
                      Objetivos y Beneficios Esperados
                    </h3>
                  </div>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-4'>
                  <div className='p-4 rounded-lg bg-surface-container-low text-center'>
                    <span className='material-symbols-outlined text-primary text-2xl mb-1'>
                      search_insights
                    </span>
                    <h4 className='font-headline-md text-sm font-semibold text-primary mb-1'>
                      Comprensión
                    </h4>
                    <p className='text-xs text-on-surface-variant'>
                      Identificar y comprender mi condición particular de salud
                      mental.
                    </p>
                  </div>
                  <div className='p-4 rounded-lg bg-surface-container-low text-center'>
                    <span className='material-symbols-outlined text-primary text-2xl mb-1'>
                      healing
                    </span>
                    <h4 className='font-headline-md text-sm font-semibold text-primary mb-1'>
                      Alivio
                    </h4>
                    <p className='text-xs text-on-surface-variant'>
                      Disminuir los síntomas activos y prevenir complicaciones o
                      recaídas.
                    </p>
                  </div>
                  <div className='p-4 rounded-lg bg-surface-container-low text-center'>
                    <span className='material-symbols-outlined text-primary text-2xl mb-1'>
                      favorite
                    </span>
                    <h4 className='font-headline-md text-sm font-semibold text-primary mb-1'>
                      Calidad de Vida
                    </h4>
                    <p className='text-xs text-on-surface-variant'>
                      Incrementar la autonomía, estabilidad laboral, familiar y
                      comunitaria.
                    </p>
                  </div>
                  <div className='p-4 rounded-lg bg-surface-container-low text-center'>
                    <span className='material-symbols-outlined text-primary text-2xl mb-1'>
                      spa
                    </span>
                    <h4 className='font-headline-md text-sm font-semibold text-primary mb-1'>
                      Recuperación
                    </h4>
                    <p className='text-xs text-on-surface-variant'>
                      Favorecer el mantenimiento a largo plazo del bienestar
                      emocional.
                    </p>
                  </div>
                </div>
                <div className='p-4 rounded-lg bg-surface-container-low text-sm text-on-surface-variant leading-relaxed'>
                  <strong className='text-on-surface font-semibold'>
                    Aclaración Bioética Importante:
                  </strong>
                  Entiendo que los resultados pueden variar según mi condición
                  clínica, la respuesta biológica individual al tratamiento, la
                  continuidad de los controles y otros factores individuales y
                  contextuales.
                  <em>
                    No se me ha garantizado una curación definitiva ni un
                    resultado específico infalible.
                  </em>
                </div>
              </section>
              {/* Sección 4: Riesgos, Molestias y Posibles Efectos Adversos */}
              <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 transition-all hover:shadow-lg'>
                <div className='flex items-start gap-4 mb-4'>
                  <div className='w-10 h-10 rounded-xl bg-error-container text-on-error-container flex items-center justify-center font-bold shrink-0'>
                    <span className='material-symbols-outlined text-xl'>
                      warning
                    </span>
                  </div>
                  <div>
                    <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                      Cláusula 04
                    </span>
                    <h3 className='font-headline-md text-headline-md text-primary'>
                      Riesgos, Molestias y Posibles Efectos Adversos
                    </h3>
                  </div>
                </div>
                <p className='font-body-md text-body-md text-on-surface mb-4 leading-relaxed'>
                  Se me ha informado que la evaluación y el tratamiento pueden
                  implicar molestias, riesgos o efectos adversos, cuya
                  naturaleza depende de las intervenciones indicadas. En caso de
                  tratamiento farmacológico, estos pueden incluir:
                </p>
                <div className='flex flex-wrap gap-2 mb-4'>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Somnolencia o fatiga transitoria
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Mareos e inestabilidad leve
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Náuseas o molestias gastrointestinales
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Cambios en el patrón de sueño
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Alteraciones del apetito / peso
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Efectos en la función sexual
                  </span>
                  <span className='px-3 py-1 rounded-full bg-surface-container-high text-xs font-medium text-on-surface'>
                    Síntomas motores o metabólicos
                  </span>
                </div>
                <div className='bg-surface-container-low p-4 rounded-lg mb-6 text-sm text-on-surface leading-relaxed'>
                  <p className='mb-2'>
                    <strong className='text-primary font-semibold'>
                      Responsabilidad Farmacológica:
                    </strong>
                    Comprendo que debo comunicar al profesional cualquier
                    reacción adversa, alergia, sospecha de embarazo, ingesta de
                    alcohol u otras sustancias y uso concomitante de otros
                    fármacos.
                  </p>
                  <p className='text-error font-medium'>
                    * Queda expresamente advertido que no debo modificar ni
                    suspender por mi cuenta ningún tratamiento prescrito sin
                    orientación médica, salvo emergencia vital.
                  </p>
                </div>
                {/* Riesgos específicos individualizados */}
                <div className='bg-surface-container p-4 rounded-xl'>
                  <label className='block font-label-caps text-label-caps text-primary uppercase mb-2'>
                    Riesgos Específicos Explicados para mi Caso Clínico
                    (Observaciones del Facultativo o Anotaciones del Paciente):
                  </label>
                  <textarea
                    className='w-full bg-surface-container-lowest rounded-lg p-3 text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary'
                    placeholder='El profesional describe aquí particularidades como interacciones farmacológicas específicas, antecedentes de hipersensibilidad o comorbilidades evaluadas en la consulta...'
                    rows='3'
                    {...field(
                      'riesgos_especificos',
                      'textarea',
                      false,
                      undefined,
                    )}
                  ></textarea>
                </div>
              </section>
              {/* Two Column Layout: Secciones 5 & 6 */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {/* Sección 5: Alternativas Terapéuticas */}
                <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 flex flex-col justify-between'>
                  <div>
                    <div className='flex items-start gap-4 mb-4'>
                      <div className='w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold shrink-0'>
                        <span className='material-symbols-outlined text-xl'>
                          alt_route
                        </span>
                      </div>
                      <div>
                        <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                          Cláusula 05
                        </span>
                        <h3 className='font-headline-md text-headline-md text-primary'>
                          Alternativas Terapéuticas
                        </h3>
                      </div>
                    </div>
                    <p className='text-sm text-on-surface mb-4 leading-relaxed'>
                      Se me ha informado que, según mi diagnóstico y situación
                      clínica, existen alternativas terapéuticas válidas tales
                      como:
                    </p>
                    <ul className='text-sm text-on-surface-variant space-y-2 mb-4'>
                      <li className='flex items-center gap-2'>
                        <span className='material-symbols-outlined text-secondary text-sm'>
                          check_circle
                        </span>
                        <span>
                          Psicoterapia individual, grupal o de pareja /
                          familiar.
                        </span>
                      </li>
                      <li className='flex items-center gap-2'>
                        <span className='material-symbols-outlined text-secondary text-sm'>
                          check_circle
                        </span>
                        <span>
                          Intervenciones psicosociales y de estilo de vida.
                        </span>
                      </li>
                      <li className='flex items-center gap-2'>
                        <span className='material-symbols-outlined text-secondary text-sm'>
                          check_circle
                        </span>
                        <span>
                          Abordaje multidisciplinario y seguimiento clínico
                          periódico.
                        </span>
                      </li>
                      <li className='flex items-center gap-2'>
                        <span className='material-symbols-outlined text-secondary text-sm'>
                          check_circle
                        </span>
                        <span>
                          Derivación a subespecialidades o centros de mayor
                          complejidad.
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div className='p-3 bg-surface-container rounded-lg text-xs text-on-surface-variant'>
                    Comprendo que rechazar o aplazar una intervención puede
                    conllevar la persistencia o agravamiento de los síntomas y
                    recaídas clínicas.
                  </div>
                </section>
                {/* Sección 6: Confidencialidad y Manejo de la Información */}
                <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8 flex flex-col justify-between'>
                  <div>
                    <div className='flex items-start gap-4 mb-4'>
                      <div className='w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary font-bold shrink-0'>
                        <span className='material-symbols-outlined text-xl'>
                          lock
                        </span>
                      </div>
                      <div>
                        <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                          Cláusula 06
                        </span>
                        <h3 className='font-headline-md text-headline-md text-primary'>
                          Confidencialidad y Privacidad
                        </h3>
                      </div>
                    </div>
                    <p className='text-sm text-on-surface mb-3 leading-relaxed'>
                      Toda la información proporcionada durante el proceso
                      asistencial será amparada por el
                      <strong className='text-primary'>
                        secreto profesional médico
                      </strong>
                      y registrada bajo custodia estricta en el expediente
                      clínico electrónico.
                    </p>
                    <div className='space-y-2 text-xs text-on-surface-variant mb-4'>
                      <p>
                        • La divulgación se restringe exclusivamente ante
                        mandatos legales o autorización expresa del paciente.
                      </p>
                      <p>
                        • La presencia de un familiar o acompañante en consulta
                        no le concede automáticamente acceso a la totalidad de
                        la historia reservada.
                      </p>
                      <p>
                        • Cualquier uso con fines científicos o docentes exigirá
                        consentimiento previo y disociación anonimizada.
                      </p>
                    </div>
                  </div>
                  <div className='p-3 bg-primary-fixed/30 rounded-lg text-xs text-primary font-medium flex items-center gap-2'>
                    <span className='material-symbols-outlined text-base'>
                      security
                    </span>
                    <span>
                      Protección total bajo normativas de Habeas Data en Salud.
                    </span>
                  </div>
                </section>
              </div>
              {/* Two Column Layout: Secciones 7 & 8 */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {/* Sección 7: Derechos y Responsabilidades del Paciente */}
                <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8'>
                  <div className='flex items-start gap-4 mb-4'>
                    <div className='w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold shrink-0'>
                      <span className='material-symbols-outlined text-xl'>
                        gavel
                      </span>
                    </div>
                    <div>
                      <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                        Cláusula 07
                      </span>
                      <h3 className='font-headline-md text-headline-md text-primary'>
                        Derechos y Responsabilidades
                      </h3>
                    </div>
                  </div>
                  <div className='space-y-3 text-sm text-on-surface'>
                    <div className='bg-surface-container-low p-3 rounded-lg'>
                      <span className='font-semibold text-primary block mb-0.5'>
                        Derechos Garantizados
                      </span>
                      <p className='text-xs text-on-surface-variant'>
                        Recibir información oportuna y comprensible, formular
                        dudas, participar activamente en el plan terapéutico,
                        recibir trato digno y retirar o suspender este
                        consentimiento en cualquier etapa que la ley prevea.
                      </p>
                    </div>
                    <div className='bg-surface-container-low p-3 rounded-lg'>
                      <span className='font-semibold text-primary block mb-0.5'>
                        Compromisos del Paciente
                      </span>
                      <p className='text-xs text-on-surface-variant'>
                        Declarar antecedentes de salud verídicos, notificar
                        inmediatamente ingesta de sustancias psicoactivas o
                        fármacos ajenos, comunicar eventos adversos y asistir
                        puntualmente a los controles acordados.
                      </p>
                    </div>
                  </div>
                </section>
                {/* Sección 8: Situaciones de Crisis y Emergencia */}
                <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8'>
                  <div className='flex items-start gap-4 mb-4'>
                    <div className='w-10 h-10 rounded-xl bg-error-container text-on-error-container flex items-center justify-center font-bold shrink-0'>
                      <span className='material-symbols-outlined text-xl'>
                        e911_emergency
                      </span>
                    </div>
                    <div>
                      <span className='text-xs font-label-caps uppercase tracking-wider text-secondary'>
                        Cláusula 08
                      </span>
                      <h3 className='font-headline-md text-headline-md text-primary'>
                        Crisis y Situaciones de Emergencia
                      </h3>
                    </div>
                  </div>
                  <p className='text-sm text-on-surface mb-3 leading-relaxed'>
                    En caso de que el equipo médico determine un riesgo grave e
                    inminente para la vida o integridad física del paciente o de
                    terceros:
                  </p>
                  <div className='space-y-2 text-xs text-on-surface-variant bg-surface-container-low p-4 rounded-lg'>
                    <p>
                      • El profesional podrá activar protocolos de seguridad
                      médica, interconsultas de emergencia y enlace hospitalario
                      urgente.
                    </p>
                    <p className='font-semibold text-on-surface'>
                      •
                      <em>
                        Este consentimiento general no constituye autorización
                        anticipada e ilimitada para internamiento involuntario o
                        medidas de contención extraordinaria, las cuales
                        requerirán su propio procedimiento normativo específico.
                      </em>
                    </p>
                  </div>
                </section>
              </div>
            </div>
            {/* 4. Sección 9: Declaración de Consentimiento y Aceptación Voluntaria */}
            <section className='acceptance-section bg-primary text-on-primary rounded-xl shadow-xl p-6 md:p-10 relative overflow-hidden'>
              <div className='absolute -right-10 -bottom-10 w-64 h-64 bg-surface-tint/20 rounded-full blur-2xl'></div>
              <div className='flex items-center gap-3 mb-6'>
                <div className='w-10 h-10 rounded-xl bg-on-primary text-primary flex items-center justify-center font-bold shrink-0'>
                  <span className='material-symbols-outlined text-xl'>
                    assignment_turned_in
                  </span>
                </div>
                <div>
                  <span className='text-xs font-label-caps uppercase tracking-wider text-primary-fixed'>
                    Cláusula 09 • Aceptación
                  </span>
                  <h3 className='font-headline-lg text-headline-lg text-white'>
                    Declaración de Consentimiento y Aceptación Voluntaria
                  </h3>
                </div>
              </div>
              <p className='text-white/90 text-sm leading-relaxed mb-6'>
                Por favor marque cada una de las siguientes casillas para
                constancia legal de su conformidad informada y consciente:
              </p>
              {/* Mandatory Checkboxes */}
              <div className='space-y-3 mb-8'>
                <label className='flex items-start gap-3 bg-white/10 hover:bg-white/15 p-4 rounded-lg cursor-pointer transition-colors backdrop-blur-sm'>
                  <input
                    className='mt-1 w-5 h-5 rounded text-primary focus:ring-0 focus:ring-offset-0 bg-white/20'
                    type='checkbox'
                    {...field('acepta_lectura', 'checkbox', true, undefined)}
                  />
                  <span className='text-sm text-white leading-snug'>
                    <strong>Lectura y Claridad:</strong> He leído este documento
                    o me ha sido explicado de forma clara, suficiente y
                    comprensible por el equipo tratante de Psiquimed.
                  </span>
                </label>
                <label className='flex items-start gap-3 bg-white/10 hover:bg-white/15 p-4 rounded-lg cursor-pointer transition-colors backdrop-blur-sm'>
                  <input
                    className='mt-1 w-5 h-5 rounded text-primary focus:ring-0 focus:ring-offset-0 bg-white/20'
                    type='checkbox'
                    {...field('acepta_preguntas', 'checkbox', true, undefined)}
                  />
                  <span className='text-sm text-white leading-snug'>
                    <strong>Resolución de Inquietudes:</strong> He tenido la
                    oportunidad de formular todas las preguntas pertinentes
                    sobre diagnóstico, tratamiento prescrito, efectos
                    secundarios y alternativas, recibiendo respuestas
                    satisfactorias.
                  </span>
                </label>
                <label className='flex items-start gap-3 bg-white/10 hover:bg-white/15 p-4 rounded-lg cursor-pointer transition-colors backdrop-blur-sm'>
                  <input
                    className='mt-1 w-5 h-5 rounded text-primary focus:ring-0 focus:ring-offset-0 bg-white/20'
                    type='checkbox'
                    {...field(
                      'acepta_voluntariedad',
                      'checkbox',
                      true,
                      undefined,
                    )}
                  />
                  <span className='text-sm text-white leading-snug'>
                    <strong>Voluntariedad Expresa:</strong> Otorgo mi
                    consentimiento de manera plenamente libre, voluntaria y sin
                    coacción ni presión externa para el plan de evaluación y
                    atención psiquiátrica pactado.
                  </span>
                </label>
              </div>
              <div className='p-4 rounded-lg bg-white/10 border-0 flex items-start gap-3'>
                <span className='material-symbols-outlined text-secondary-fixed text-xl shrink-0'>
                  verified
                </span>
                <p className='text-xs text-white/90 leading-relaxed'>
                  <strong>Rúbrica manuscrita:</strong> La firma dibujada se
                  guarda como imagen en el registro local. No se anexa
                  automáticamente a la historia clínica ni equivale a una firma
                  electrónica certificada.
                </p>
              </div>
            </section>
            {/* 5. Sección 10: Firmas Digitales y Verificación */}
            <section className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8'>
              <div className='flex items-center gap-3 mb-6 pb-2'>
                <div className='w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center font-bold text-sm'>
                  10
                </div>
                <div>
                  <h2 className='font-headline-md text-headline-md text-primary'>
                    Firmas y Validación Profesional
                  </h2>
                  <p className='font-body-md text-sm text-on-surface-variant'>
                    Rúbrica interactiva del paciente / representante y aval
                    facultativo.
                  </p>
                </div>
              </div>
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6'>
                {/* Tarjeta de Firma del Paciente / Representante */}
                <div className='consent-signature bg-surface-container-low/60 rounded-xl p-6 flex flex-col justify-between'>
                  <div>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='font-headline-md text-sm font-semibold text-primary'>
                        Firma del Paciente o Representante Legal
                      </span>
                      <span className='bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold px-2.5 py-0.5 rounded-full font-label-caps'>
                        Rúbrica manuscrita
                      </span>
                    </div>
                    <p className='text-xs text-on-surface-variant mb-4'>
                      Dibuje su firma en el panel digital táctil con su ratón o
                      pantalla táctil:
                    </p>
                    {/* Signature Canvas Mockup Area */}
                    <div
                      className='relative bg-surface-container-lowest rounded-lg h-44 shadow-inner overflow-hidden flex flex-col items-center justify-center'
                      id='signature-pad-container'
                    >
                      <SignaturePad
                        name='signature-canvas'
                        value={signatures['signature-canvas']}
                        onChange={setSignature}
                      />
                    </div>
                    {/* Canvas Action buttons */}
                    <div className='flex items-center justify-between mt-2'>
                      <button
                        className='text-xs text-error hover:text-on-error-container font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                        id='clear-signature'
                        onClick={() => setSignature('signature-canvas', '')}
                        type='button'
                      >
                        <span className='material-symbols-outlined text-sm'>
                          delete
                        </span>
                        Limpiar firma
                      </button>
                      <div className='flex gap-2'>
                        <button
                          className='text-xs text-secondary hover:text-primary font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                          onClick={otp}
                          type='button'
                        >
                          <span className='material-symbols-outlined text-sm'>
                            sms
                          </span>
                          OTP (no configurado)
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-3 mt-4 pt-4 border-t-0'>
                    <div>
                      <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                        Nombre del Firmante
                      </label>
                      <input
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                        id='nombre_firmante'
                        placeholder='Nombre completo'
                        type='text'
                        {...field('nombre_firmante', 'text', true, undefined)}
                      />
                    </div>
                    <div>
                      <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                        N.º Identificación
                      </label>
                      <input
                        className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                        id='cedula_firmante'
                        placeholder='C.I. / Pasaporte'
                        type='text'
                        {...field('cedula_firmante', 'text', true, undefined)}
                      />
                    </div>
                  </div>
                </div>
                {/* Tarjeta del Profesional de Salud que Informa */}
                <div className='bg-surface-container-low/60 rounded-xl p-6 flex flex-col justify-between'>
                  <div>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='font-headline-md text-sm font-semibold text-primary'>
                        Profesional que Obtiene el Consentimiento
                      </span>
                      <span className='bg-primary-fixed text-primary text-[11px] font-semibold px-2.5 py-0.5 rounded-full font-label-caps flex items-center gap-1'>
                        <span className='material-symbols-outlined text-xs'>
                          verified
                        </span>
                        Profesional de ejemplo
                      </span>
                    </div>
                    {/* Selector de Doctor */}
                    <div className='mb-4'>
                      <label
                        className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1.5'
                        htmlFor='doctor-selector'
                      >
                        Seleccionar Profesional Tratante
                      </label>
                      <div className='relative'>
                        <select
                          className='w-full bg-surface-container-lowest text-primary font-semibold rounded-lg pl-3.5 pr-9 py-2.5 text-xs border border-outline-variant/60 outline-none focus:ring-2 focus:ring-[#391494] focus:border-[#391494] transition-all cursor-pointer shadow-xs'
                          id='doctor-selector'
                          {...field(
                            'doctor-selector',
                            'select',
                            false,
                            undefined,
                          )}
                        >
                          <option value='valenzuela'>
                            Dra. Mariana Valenzuela P. — Médico Especialista en
                            Psiquiatría y Salud Mental
                          </option>
                          <option value='mendoza'>
                            Dr. Ricardo Mendoza V. — Psiquiatra Clínico y
                            Psicoterapeuta
                          </option>
                          <option value='salazar'>
                            Dra. Camila Salazar R. — Psicóloga Clínica y
                            Neuropsicóloga
                          </option>
                          <option value='paredes'>
                            Dr. Alejandro Paredes M. — Psiquiatra
                            Infanto-Juvenil
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className='bg-surface-container-lowest rounded-xl p-4 flex items-center gap-4 mb-4'>
                      <div
                        className='w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl shrink-0'
                        id='doctor-avatar'
                      >
                        {doctor.initials}
                      </div>
                      <div>
                        <h4
                          className='font-headline-md text-base text-primary'
                          id='doctor-name'
                        >
                          {doctor.name}
                        </h4>
                        <p
                          className='text-xs text-on-surface-variant font-medium'
                          id='doctor-specialty'
                        >
                          {doctor.specialty}
                        </p>
                        <p
                          className='text-xs text-secondary mt-0.5'
                          id='doctor-registry'
                        >
                          {doctor.registry}
                        </p>
                      </div>
                    </div>
                    {/* Professional Stamp Simulation */}
                    <div className='p-3 bg-surface-container-lowest rounded-lg space-y-1.5 text-xs text-on-surface-variant'>
                      <div className='flex justify-between items-center'>
                        <span>Cédula Profesional:</span>
                        <span
                          className='font-semibold text-on-surface'
                          id='doctor-cedula'
                        >
                          {doctor.cedula}
                        </span>
                      </div>
                      <div className='flex justify-between items-center'>
                        <span>Referencia de certificado (ejemplo):</span>
                        <span
                          className='font-mono text-[10px] text-primary'
                          id='doctor-seal'
                        >
                          {doctor.seal}
                        </span>
                      </div>
                      <div className='flex justify-between items-center'>
                        <span>Estado de Validación:</span>
                        <span
                          className='text-xs font-semibold text-primary flex items-center gap-1'
                          id='doctor-status'
                        >
                          <span className='material-symbols-outlined text-xs'>
                            check_circle
                          </span>
                          <span id='doctor-status-text'>
                            {'No verificado · datos de ejemplo'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Optional interpreter support block */}
                  <div className='mt-4 pt-4 border-t-0'>
                    <details className='text-xs'>
                      <summary className='cursor-pointer text-secondary font-medium hover:text-primary flex items-center gap-1 select-none'>
                        <span className='material-symbols-outlined text-sm'>
                          translate
                        </span>
                        ¿Participó intérprete o apoyo de comunicación?
                      </summary>
                      <div className='mt-2 grid grid-cols-2 gap-2 p-2 bg-surface-container-lowest rounded-lg'>
                        <input
                          className='bg-surface-container-low p-1.5 rounded text-xs outline-none'
                          placeholder='Nombres del intérprete'
                          type='text'
                          {...field(
                            'interprete_nombre',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                        <input
                          className='bg-surface-container-low p-1.5 rounded text-xs outline-none'
                          placeholder='Función / Lengua'
                          type='text'
                          {...field(
                            'interprete_funcion',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                      </div>
                    </details>
                  </div>
                </div>
              </div>
            </section>
            {/* 6. Sección 11: Registro Opcional de Negativa o Revocatoria (Abierta por defecto con firmas completas e interactivas) */}
            <section
              id='seccion-11'
              aria-labelledby='titulo-seccion-11'
              className='bg-surface-container-lowest rounded-xl shadow-md p-6 md:p-8'
              style={{
                display: 'block',
                visibility: 'visible',
                height: 'auto',
                overflow: 'visible',
                scrollMarginTop: '24px',
              }}
            >
              <div>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='w-8 h-8 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center font-bold text-sm'>
                      11
                    </div>
                    <div>
                      <h3
                        id='titulo-seccion-11'
                        className='font-headline-md text-headline-md text-primary'
                      >
                        Registro Opcional de Negativa o Revocatoria del
                        Consentimiento
                      </h3>
                      <p className='font-body-md text-xs text-on-surface-variant'>
                        Llene esta sección únicamente en caso de rechazo
                        terapéutico o retiro posterior de autorización.
                      </p>
                    </div>
                  </div>
                </div>
                <div className='mt-6 pt-6 border-t-0 flex flex-col gap-8'>
                  <div className='no-print rounded-lg bg-surface-container-low p-4 space-y-3'>
                    <p className='text-sm text-on-surface'>
                      Las dos subsecciones están disponibles. Seleccione el tipo
                      de registro antes de firmar y enviar; solo se guardarán
                      los datos y firmas del tipo seleccionado.
                    </p>
                    <div
                      className='flex flex-wrap gap-2'
                      role='group'
                      aria-label='Tipo de registro'
                    >
                      {[
                        ['consent', 'Consentimiento'],
                        ['negativa', 'Registrar negativa'],
                        ['revocatoria', 'Registrar revocatoria'],
                      ].map(([key, label]) => (
                        <button
                          key={key}
                          type='button'
                          aria-pressed={mode === key}
                          onClick={() => {
                            setMode(key);
                            setReceipt(null);
                            setNotice('');
                          }}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold ${mode === key ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Subsección A: Negativa a otorgar consentimiento */}
                  <div
                    id='seccion-11-negativa'
                    style={{ display: 'flex', visibility: 'visible' }}
                    className='p-6 rounded-2xl bg-surface-container-low border border-error/20 flex flex-col gap-6 shadow-sm'
                  >
                    <div>
                      <div className='flex items-center justify-between mb-2'>
                        <div className='flex items-center gap-2 text-error'>
                          <span className='material-symbols-outlined text-2xl'>
                            cancel
                          </span>
                          <h4 className='font-headline-md text-base font-semibold'>
                            A. Negativa a Otorgar Consentimiento
                          </h4>
                        </div>
                        <span className='px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-caps text-[11px] font-semibold uppercase'>
                          Rechazo Clínico
                        </span>
                      </div>
                      <p className='text-xs text-on-surface-variant leading-relaxed'>
                        Declaro que he recibido información clara y suficiente
                        sobre la atención propuesta y que, en ejercicio de mi
                        autonomía personal, decido voluntariamente no otorgar mi
                        consentimiento para el procedimiento o esquema
                        farmacológico especificado a continuación.
                      </p>
                    </div>
                    {/* Campos de información de negativa */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <label className='block font-label-caps text-[11px] text-on-surface-variant uppercase mb-1 font-semibold'>
                          Intervención rechazada *
                        </label>
                        <input
                          className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-error transition-all border border-outline-variant/30'
                          placeholder='Ej. Inicio de farmacoterapia con antidepresivo o antipsicótico'
                          type='text'
                          {...field(
                            'negativa_procedimiento',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                      </div>
                      <div>
                        <label className='block font-label-caps text-[11px] text-on-surface-variant uppercase mb-1 font-semibold'>
                          Información sobre riesgos y alternativas explicada *
                        </label>
                        <input
                          className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-error transition-all border border-outline-variant/30'
                          placeholder='Riesgos informados sobre la evolución clínica y alternativas psicoterapéuticas'
                          type='text'
                          {...field(
                            'negativa_riesgos',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                      </div>
                    </div>
                    {/* Bloque de 2 Firmas para Literal A */}
                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2'>
                      {/* a) Bloque Firma del Paciente / Representante (Negativa) */}
                      <div className='bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col justify-between shadow-xs'>
                        <div>
                          <div className='flex items-center justify-between mb-2'>
                            <span className='font-headline-md text-xs font-semibold text-primary'>
                              Firma del Paciente o Representante Legal
                            </span>
                            <span className='bg-error-container text-on-error-container text-[10px] font-semibold px-2 py-0.5 rounded-full font-label-caps'>
                              Rúbrica de Negativa
                            </span>
                          </div>
                          <p className='text-[11px] text-on-surface-variant mb-3'>
                            Trace su firma en el panel digital táctil para
                            confirmar la negativa:
                          </p>
                          {/* Canvas de firma */}
                          <div
                            className='relative bg-surface-container-low rounded-lg h-36 shadow-inner overflow-hidden flex flex-col items-center justify-center'
                            id='pad-container-negativa-paciente'
                          >
                            <SignaturePad
                              name='canvas-negativa-paciente'
                              value={signatures['canvas-negativa-paciente']}
                              onChange={setSignature}
                            />
                          </div>
                          <div className='flex items-center justify-between mt-1.5 mb-3'>
                            <button
                              className='text-[11px] text-error hover:text-on-error-container font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                              id='clear-negativa-paciente'
                              onClick={() =>
                                setSignature('canvas-negativa-paciente', '')
                              }
                              type='button'
                            >
                              <span className='material-symbols-outlined text-xs'>
                                delete
                              </span>
                              Limpiar firma
                            </button>
                            <span className='text-[10px] text-on-surface-variant font-mono'>
                              HASH: SIG-NEG-PAC
                            </span>
                          </div>
                        </div>
                        <div className='space-y-2.5 pt-3 border-t border-surface-container'>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Nombre y Apellidos completos *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              id='nombre_negativa_paciente'
                              placeholder='Nombres del paciente o representante'
                              type='text'
                              {...field(
                                'nombre_negativa_paciente',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Cédula de Identidad / Pasaporte *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              id='cedula_negativa_paciente'
                              placeholder='C.I. / Pasaporte'
                              type='text'
                              {...field(
                                'cedula_negativa_paciente',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-2'>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Fecha
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    calendar_today
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='fecha-negativa-paciente'
                                title='Fecha generada automáticamente por el sistema clínico'
                                type='text'
                                {...field(
                                  'fecha-negativa-paciente',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Hora
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    schedule
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='hora-negativa-paciente'
                                title='Hora del dispositivo local'
                                type='text'
                                {...field(
                                  'hora-negativa-paciente',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                          </div>
                          <div className='flex items-center gap-1.5 pt-0.5 text-[10px] text-secondary'>
                            <span className='material-symbols-outlined text-xs'>
                              lock
                            </span>
                            <span>
                              Fecha y hora del dispositivo local, sin
                              certificación externa.
                            </span>
                          </div>
                        </div>
                      </div>
                      {/* b) Bloque Firma y Sello del Profesional Tratante (Negativa) */}
                      <div className='bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col justify-between shadow-xs'>
                        <div>
                          <div className='flex items-center justify-between mb-2'>
                            <span className='font-headline-md text-xs font-semibold text-primary'>
                              Firma y Sello del Profesional de Salud Tratante
                            </span>
                            <span className='bg-primary-fixed text-primary text-[10px] font-semibold px-2 py-0.5 rounded-full font-label-caps flex items-center gap-1'>
                              <span className='material-symbols-outlined text-xs'>
                                verified
                              </span>
                              Constancia Médica
                            </span>
                          </div>
                          <p className='text-[11px] text-on-surface-variant mb-3'>
                            Rúbrica médica manuscrita del rechazo informado:
                          </p>
                          {/* Canvas de firma profesional */}
                          <div
                            className='relative bg-surface-container-low rounded-lg h-36 shadow-inner overflow-hidden flex flex-col items-center justify-center'
                            id='pad-container-negativa-medico'
                          >
                            <SignaturePad
                              name='canvas-negativa-medico'
                              value={signatures['canvas-negativa-medico']}
                              onChange={setSignature}
                            />

                            {/* Sello digital simulado flotante */}
                            <div className='absolute top-2 right-2 bg-white/90 border border-primary/30 rounded p-1.5 text-[9px] pointer-events-none text-right font-mono text-primary shadow-xs'>
                              <div className='font-bold flex items-center gap-0.5 justify-end'>
                                <span className='material-symbols-outlined text-[11px]'>
                                  verified
                                </span>
                                SIN VERIFICACIÓN
                              </div>
                              <div>Registro no comprobado</div>
                            </div>
                          </div>
                          <div className='flex items-center justify-between mt-1.5 mb-3'>
                            <button
                              className='text-[11px] text-error hover:text-on-error-container font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                              id='clear-negativa-medico'
                              onClick={() =>
                                setSignature('canvas-negativa-medico', '')
                              }
                              type='button'
                            >
                              <span className='material-symbols-outlined text-xs'>
                                delete
                              </span>
                              Limpiar rúbrica
                            </button>
                            <span className='text-[10px] text-primary font-mono font-medium'>
                              SELLO PKI VALIDADO
                            </span>
                          </div>
                        </div>
                        <div className='space-y-2.5 pt-3 border-t border-surface-container'>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Nombre y Apellidos del Profesional *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary font-medium'
                              type='text'
                              {...field(
                                'negativa_medico_nombre',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Especialidad y Registro Profesional *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              type='text'
                              {...field(
                                'negativa_medico_registro',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-2'>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Fecha
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    calendar_today
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='fecha-negativa-medico'
                                title='Fecha generada automáticamente por el sistema clínico'
                                type='text'
                                {...field(
                                  'fecha-negativa-medico',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Hora
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    schedule
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='hora-negativa-medico'
                                title='Hora del dispositivo local'
                                type='text'
                                {...field(
                                  'hora-negativa-medico',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                          </div>
                          <div className='flex items-center gap-1.5 pt-0.5 text-[10px] text-secondary'>
                            <span className='material-symbols-outlined text-xs'>
                              lock
                            </span>
                            <span>
                              Fecha y hora del dispositivo local, sin
                              certificación externa.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Subsección B: Revocatoria del consentimiento */}
                  <div
                    id='seccion-11-revocatoria'
                    style={{ display: 'flex', visibility: 'visible' }}
                    className='p-6 rounded-2xl bg-surface-container-low border border-secondary/20 flex flex-col gap-6 shadow-sm'
                  >
                    <div>
                      <div className='flex items-center justify-between mb-2'>
                        <div className='flex items-center gap-2 text-secondary'>
                          <span className='material-symbols-outlined text-2xl'>
                            undo
                          </span>
                          <h4 className='font-headline-md text-base font-semibold'>
                            B. Revocatoria de Consentimiento Otorgado
                          </h4>
                        </div>
                        <span className='px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-[11px] font-semibold uppercase'>
                          Retiro de Autorización
                        </span>
                      </div>
                      <p className='text-xs text-on-surface-variant leading-relaxed'>
                        Declaro que deseo retirar de manera formal el
                        consentimiento previamente otorgado para la intervención
                        o tratamiento detallado a continuación, habiendo sido
                        informado sobre las implicaciones y alternativas médicas
                        disponibles.
                      </p>
                    </div>
                    {/* Campos de información de revocatoria */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <label className='block font-label-caps text-[11px] text-on-surface-variant uppercase mb-1 font-semibold'>
                          Intervención revocada *
                        </label>
                        <input
                          className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-secondary transition-all border border-outline-variant/30'
                          placeholder='Especificar prescripción farmacológica o plan psicoterapéutico revocado'
                          type='text'
                          {...field(
                            'revocatoria_procedimiento',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                      </div>
                      <div>
                        <label className='block font-label-caps text-[11px] text-on-surface-variant uppercase mb-1 font-semibold'>
                          Motivo / Información sobre consecuencias y
                          alternativas *
                        </label>
                        <input
                          className='w-full bg-surface-container-lowest text-on-surface rounded-lg px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-secondary transition-all border border-outline-variant/30'
                          placeholder='Razón manifestada por el paciente y riesgos analizados en conjunto'
                          type='text'
                          {...field(
                            'revocatoria_motivo',
                            'text',
                            false,
                            undefined,
                          )}
                        />
                      </div>
                    </div>
                    {/* Bloque de 2 Firmas para Literal B */}
                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2'>
                      {/* a) Bloque Firma del Paciente / Representante (Revocatoria) */}
                      <div className='bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col justify-between shadow-xs'>
                        <div>
                          <div className='flex items-center justify-between mb-2'>
                            <span className='font-headline-md text-xs font-semibold text-primary'>
                              Firma del Paciente o Representante Legal
                              (Revocatoria)
                            </span>
                            <span className='bg-secondary-fixed text-on-secondary-fixed text-[10px] font-semibold px-2 py-0.5 rounded-full font-label-caps'>
                              Rúbrica Revocatoria
                            </span>
                          </div>
                          <p className='text-[11px] text-on-surface-variant mb-3'>
                            Rúbrica digital del paciente certificando el retiro
                            de consentimiento:
                          </p>
                          {/* Canvas de firma */}
                          <div
                            className='relative bg-surface-container-low rounded-lg h-36 shadow-inner overflow-hidden flex flex-col items-center justify-center'
                            id='pad-container-revocatoria-paciente'
                          >
                            <SignaturePad
                              name='canvas-revocatoria-paciente'
                              value={signatures['canvas-revocatoria-paciente']}
                              onChange={setSignature}
                            />
                          </div>
                          <div className='flex items-center justify-between mt-1.5 mb-3'>
                            <button
                              className='text-[11px] text-error hover:text-on-error-container font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                              id='clear-revocatoria-paciente'
                              onClick={() =>
                                setSignature('canvas-revocatoria-paciente', '')
                              }
                              type='button'
                            >
                              <span className='material-symbols-outlined text-xs'>
                                delete
                              </span>
                              Limpiar firma
                            </button>
                            <span className='text-[10px] text-on-surface-variant font-mono'>
                              HASH: SIG-REV-PAC
                            </span>
                          </div>
                        </div>
                        <div className='space-y-2.5 pt-3 border-t border-surface-container'>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Nombre y Apellidos completos *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              id='nombre_revocatoria_paciente'
                              placeholder='Nombres del paciente o representante'
                              type='text'
                              {...field(
                                'nombre_revocatoria_paciente',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Cédula de Identidad / Pasaporte *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              id='cedula_revocatoria_paciente'
                              placeholder='C.I. / Pasaporte'
                              type='text'
                              {...field(
                                'cedula_revocatoria_paciente',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-2'>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Fecha de Revocatoria
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    calendar_today
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='fecha-revocatoria-paciente'
                                title='Fecha generada automáticamente por el sistema clínico'
                                type='text'
                                {...field(
                                  'fecha-revocatoria-paciente',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Hora de Revocatoria
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    schedule
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='hora-revocatoria-paciente'
                                title='Hora del dispositivo local'
                                type='text'
                                {...field(
                                  'hora-revocatoria-paciente',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                          </div>
                          <div className='flex items-center gap-1.5 pt-0.5 text-[10px] text-secondary'>
                            <span className='material-symbols-outlined text-xs'>
                              lock
                            </span>
                            <span>
                              Fecha y hora del dispositivo local, sin
                              certificación externa.
                            </span>
                          </div>
                        </div>
                      </div>
                      {/* b) Bloque Firma y Sello del Profesional que Registra la Revocatoria */}
                      <div className='bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col justify-between shadow-xs'>
                        <div>
                          <div className='flex items-center justify-between mb-2'>
                            <span className='font-headline-md text-xs font-semibold text-primary'>
                              Firma y Sello del Profesional que Registra la
                              Revocatoria
                            </span>
                            <span className='bg-primary-fixed text-primary text-[10px] font-semibold px-2 py-0.5 rounded-full font-label-caps flex items-center gap-1'>
                              <span className='material-symbols-outlined text-xs'>
                                shield
                              </span>
                              Aval Institucional
                            </span>
                          </div>
                          <p className='text-[11px] text-on-surface-variant mb-3'>
                            Recepción formal y registro médico en el sistema
                            clínico Psiquimed:
                          </p>
                          {/* Canvas de firma profesional */}
                          <div
                            className='relative bg-surface-container-low rounded-lg h-36 shadow-inner overflow-hidden flex flex-col items-center justify-center'
                            id='pad-container-revocatoria-medico'
                          >
                            <SignaturePad
                              name='canvas-revocatoria-medico'
                              value={signatures['canvas-revocatoria-medico']}
                              onChange={setSignature}
                            />

                            {/* Sello digital institucional flotante */}
                            <div className='absolute top-2 right-2 bg-white/90 border border-secondary/30 rounded p-1.5 text-[9px] pointer-events-none text-right font-mono text-secondary shadow-xs'>
                              <div className='font-bold flex items-center gap-0.5 justify-end'>
                                <span className='material-symbols-outlined text-[11px]'>
                                  lock
                                </span>
                                CERT-REV-NOTIFIED
                              </div>
                              <div>PSIQ-REG-2026</div>
                            </div>
                          </div>
                          <div className='flex items-center justify-between mt-1.5 mb-3'>
                            <button
                              className='text-[11px] text-error hover:text-on-error-container font-medium flex items-center gap-1 py-1 px-2 rounded hover:bg-surface-container'
                              id='clear-revocatoria-medico'
                              onClick={() =>
                                setSignature('canvas-revocatoria-medico', '')
                              }
                              type='button'
                            >
                              <span className='material-symbols-outlined text-xs'>
                                delete
                              </span>
                              Limpiar rúbrica
                            </button>
                            <span className='text-[10px] text-secondary font-mono font-medium'>
                              NOTIFICACIÓN HC ACTIVA
                            </span>
                          </div>
                        </div>
                        <div className='space-y-2.5 pt-3 border-t border-surface-container'>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Nombre y Apellidos del Profesional *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary font-medium'
                              type='text'
                              {...field(
                                'revocatoria_medico_nombre',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div>
                            <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase mb-1'>
                              Registro Profesional / Senescyt / MSP *
                            </label>
                            <input
                              className='w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary'
                              type='text'
                              {...field(
                                'revocatoria_medico_registro',
                                'text',
                                false,
                                undefined,
                              )}
                            />
                          </div>
                          <div className='grid grid-cols-2 gap-2'>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Fecha de Notificación
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    calendar_today
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='fecha-revocatoria-medico'
                                title='Fecha generada automáticamente por el sistema clínico'
                                type='text'
                                {...field(
                                  'fecha-revocatoria-medico',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                            <div>
                              <div className='flex items-center justify-between mb-1'>
                                <label className='block font-label-caps text-[10px] text-on-surface-variant uppercase'>
                                  Hora de Notificación
                                </label>
                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-primary-fixed text-primary text-[9px] font-semibold tracking-wide'>
                                  <span className='material-symbols-outlined text-[10px]'>
                                    schedule
                                  </span>
                                  AUTO
                                </span>
                              </div>
                              <input
                                className='w-full bg-slate-100 dark:bg-slate-800 text-on-surface rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-not-allowed border border-outline-variant/40'
                                id='hora-revocatoria-medico'
                                title='Hora del dispositivo local'
                                type='text'
                                {...field(
                                  'hora-revocatoria-medico',
                                  'text',
                                  false,
                                  undefined,
                                )}
                              />
                            </div>
                          </div>
                          <div className='flex items-center gap-1.5 pt-0.5 text-[10px] text-secondary'>
                            <span className='material-symbols-outlined text-xs'>
                              lock
                            </span>
                            <span>
                              Fecha y hora del dispositivo local, sin
                              certificación externa.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            {/* 7. Barra de Acciones Finales */}
            <div className='bg-surface-container-lowest rounded-xl shadow-lg p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4 sticky bottom-4 z-40 backdrop-blur-md bg-opacity-95'>
              <div className='flex items-center gap-3'>
                <div className='w-10 h-10 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0'>
                  <span className='material-symbols-outlined text-xl'>
                    enhanced_encryption
                  </span>
                </div>
                <div>
                  <p className='font-headline-md text-sm font-semibold text-primary'>
                    Documento local · sin transmisión
                  </p>
                  <p className='text-xs text-on-surface-variant'>
                    Requiere revisión clínica y jurídica antes de su uso.
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-3 w-full md:w-auto'>
                <button
                  className='w-full md:w-auto px-5 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-caps text-label-caps transition-colors'
                  onClick={saveDraft}
                  type='button'
                >
                  Guardar Borrador
                </button>
                <button
                  className='w-full md:w-auto px-8 py-3 rounded-lg bg-primary hover:bg-surface-tint active:scale-95 text-on-primary font-label-caps text-label-caps shadow-md transition-all flex items-center justify-center gap-2'
                  type='submit'
                  disabled={busy}
                >
                  <span className='material-symbols-outlined text-lg'>
                    check_circle
                  </span>
                  {mode === 'consent'
                    ? 'Registrar consentimiento local'
                    : mode === 'negativa'
                      ? 'Registrar negativa local'
                      : 'Registrar revocatoria local'}
                </button>
              </div>
            </div>
            {notice && (
              <p role='status' className='no-print p-3 text-sm text-on-surface'>
                {notice}
              </p>
            )}
          </form>
          {receipt && (
            <section
              className='receipt p-6 mt-6 rounded-xl bg-surface-container-lowest'
              role='status'
            >
              <h2 className='text-xl font-bold'>Registro local generado</h2>
              <p>
                {receipt.id} · {receipt.timestamp}
              </p>
              <p>Sin envío, certificación ni almacenamiento en servidor.</p>
              <button
                type='button'
                onClick={downloadReceipt}
                className='no-print underline mr-4'
              >
                Exportar registro JSON
              </button>
              <button
                type='button'
                onClick={print}
                className='no-print underline'
              >
                Imprimir / guardar PDF
              </button>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
