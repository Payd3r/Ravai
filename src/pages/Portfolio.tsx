import { projects } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import { useNavigate } from 'react-router-dom';
export default function Portfolio() {
  const navigate = useNavigate();
  return <div className="pt-16"><section className="gradient-bg py-16"><div className="container-custom text-center"><h1 className="text-4xl font-bold text-slate-900 mb-6">Portfolio: i siti web realizzati da Ravai</h1><p className="text-xl text-slate-600 max-w-3xl mx-auto">Scopri i nostri progetti per ristoranti, B&B, centri estetici, professionisti e formazione online. Ogni scheda racconta il progetto, le funzionalità e il lavoro svolto.</p></div></section><section className="container-custom py-16"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{projects.map(project => <ProjectCard key={project.id} project={project} onClick={() => navigate(`/projects/${project.id}`)} />)}</div></section></div>;
}
