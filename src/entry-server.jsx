import { renderToString } from 'react-dom/server';
import { Suspense } from 'react';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Projects from './pages/Projects';
import Portfolio from './pages/Portfolio';
import Products from './pages/Products';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
export { seoRoutes, getSEO, origin, structuredData } from './seo';
export function render(path) {
  return renderToString(<StaticRouter location={path}><div className="flex flex-col min-h-screen"><Header /><main className="flex-grow flex flex-col"><Suspense fallback={null}><Routes><Route path="/" element={<Projects />} /><Route path="/projects" element={<Portfolio />} /><Route path="/products" element={<Products />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/privacy" element={<Privacy />} /><Route path="/terms" element={<Terms />} /><Route path="/projects/:id" element={<ProjectDetail />} /><Route path="*" element={<NotFound />} /></Routes></Suspense></main>{path !== '/products' && <Footer />}</div></StaticRouter>);
}
