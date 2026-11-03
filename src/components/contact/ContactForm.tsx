import { useState, type ComponentProps } from 'react';
import { sendContactMessage } from '@/lib/contact';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async event => {
    event.preventDefault();
    if (status === 'loading') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    data.append('access_key', 'd1c02a12-3556-41ed-8cd4-82ebdd2944e1');
    data.append('subject', 'Nuevo mensaje desde jdlsantos.com');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    setStatus('loading');
    setMessage('Enviando tu mensaje…');
    try {
      await sendContactMessage(data, controller.signal);
      setStatus('success');
      setMessage('Mensaje enviado. Gracias por escribirme.');
      form.reset();
    } catch {
      setStatus('error');
      setMessage('No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme por email.');
    } finally { clearTimeout(timeout); }
  };
  return <form className="contact-form" onSubmit={handleSubmit} aria-labelledby="form-title" aria-busy={status === 'loading'}>
    <h2 id="form-title">Cuéntame tu idea.</h2>
    <div className="field"><label htmlFor="contact-name">Tu nombre</label><input id="contact-name" name="name" autoComplete="name" placeholder="¿Cómo te llamas?" required maxLength={120} /></div>
    <div className="field"><label htmlFor="contact-email">Tu email</label><input id="contact-email" name="email" type="email" autoComplete="email" spellCheck={false} placeholder="nombre@ejemplo.com" required maxLength={254} /></div>
    <div className="field"><label htmlFor="contact-message">¿En qué estás pensando?</label><textarea id="contact-message" name="message" placeholder="Cuéntame sobre tu proyecto u oportunidad…" required minLength={10} maxLength={5000} rows={5} /></div>
    <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} aria-hidden="true" />
    <button type="submit" className="action action--primary contact-submit" disabled={status === 'loading'}><span>{status === 'loading' ? 'Enviando…' : 'Enviar mensaje'}</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg></button>
    <p role="status" aria-live="polite" aria-atomic="true" className="form-status" data-status={status}>{message}</p>
    <p className="form-note">El formulario utiliza Web3Forms para entregar tu mensaje.</p>
  </form>;
}
