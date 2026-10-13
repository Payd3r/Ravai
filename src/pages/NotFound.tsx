import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="pt-32 pb-16 container-custom text-center"><h1 className="text-4xl font-bold mb-6">Pagina non trovata</h1><p className="mb-8">La pagina richiesta non esiste.</p><Link to="/" className="btn-primary">Torna alla home</Link></div>;
}
