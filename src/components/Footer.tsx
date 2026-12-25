import React from 'react';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { callLink, phoneDisplay, whatsapp } from '../utils/contact';
import logo from '../assets/logo.svg';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="col-span-1 lg:col-span-2">
            <div className="flex items-center mb-4">
              <img
                src={logo}
                alt="Secunologie Côte d'Ivoire"
                className="h-14 w-auto"
              />
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              Votre partenaire de confiance pour toutes vos solutions de sécurité électronique 
              en Côte d'Ivoire. Expertise, qualité et service client d'exception.
            </p>
            <a href={whatsapp()} rel="noopener noreferrer" target="_blank" className="inline-flex items-center gap-2 text-brand-green-200 hover:underline">
              <MessageCircle size={19} />Échanger sur WhatsApp
            </a>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Liens rapides</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-300 hover:text-white transition-colors">Accueil</a></li>
              <li><a href="/catalog" className="text-gray-300 hover:text-white transition-colors">Catalogue</a></li>
              <li><a href="/services" className="text-gray-300 hover:text-white transition-colors">Services</a></li>
              <li><a href="/about" className="text-gray-300 hover:text-white transition-colors">À propos</a></li>
              <li><a href="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <Phone className="h-5 w-5 text-brand-green-400 mr-3" />
                <a className="text-gray-300 hover:underline" href={callLink}>{phoneDisplay}</a>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-brand-green-400 mr-3" />
                <span className="break-all text-gray-300">contact@securologieci.com</span>
              </div>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-brand-green-400 mr-3 mt-1" />
                <a
                  href="https://maps.app.goo.gl/bqtbr1VJoRret7Gf7"
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                  aria-label="Ouvrir la localisation SecunologieCI"
                >
                  Abidjan, Abobo<br />
                  Abobo-Té
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} SecunologieCI. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
