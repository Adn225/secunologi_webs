import React, { useState } from 'react';
import type { Product } from '../types';
import { callLink, phoneDisplay, productLink, whatsapp } from '../utils/contact';
import { serviceTopics } from '../utils/projects';
import { useAuth } from '../contexts/AuthContext';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { submitContact } from '../services/api';

type ContactProps = { topic: string; draft?: string; product?: Product };

const Contact: React.FC<ContactProps> = ({ topic, product, draft }) => {
  const { user } = useAuth();
  const service = Object.prototype.hasOwnProperty.call(serviceTopics, topic)
    ? serviceTopics[topic as keyof typeof serviceTopics] : '';
  const initialMessage = draft || (product
    ? 'Bonjour Secunologie, je souhaite un devis avec installation pour ' + product.name + ' (réf. ' + product.id + ').\n' + productLink(product.id)
    : service ? 'Bonjour Secunologie, je souhaite un devis.\n' + service + '.' : '');
  const [formData, setFormData] = useState({
    name: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    subject: topic === 'maintenance' || topic === 'installation' || topic === 'support' ? topic : initialMessage ? 'devis' : '',
    message: initialMessage
  });

  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!formData.name.trim() || !formData.message.trim()) {
      setStatus('error');
      setStatusMessage('Renseignez votre nom et votre demande.');
      return;
    }
    setIsSubmitting(true);
    setStatus('idle');
    setStatusMessage('');
    try {
      const response = await submitContact(formData);
      setStatus('success');
      setStatusMessage(response.message);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      setStatus('error');
      setStatusMessage(error instanceof Error ? error.message : 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Contactez-nous</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Notre équipe est à votre disposition pour répondre à toutes vos questions 
            et vous accompagner dans vos projets de sécurité.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations de contact</h2>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <Phone className="h-5 w-5 text-brand-green-600 mr-3 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900">Téléphone</p>
                    <a className="font-semibold text-brand-green-900 underline" href={callLink}>{phoneDisplay}</a>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Mail className="h-5 w-5 text-brand-green-600 mr-3 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900">Email</p>
                    <p className="break-all text-gray-600">contact@securologieci.com</p>
                    <p className="break-all text-gray-600">support@securologieci.com</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-brand-green-600 mr-3 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900">Adresse</p>
                    <p className="text-gray-600">
                      Abidjan, Abobo<br />
                      Abobo-Té<br />
                      Carrefour Menuiserie
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Clock className="h-5 w-5 text-brand-green-600 mr-3 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900">Horaires</p>
                    <p className="text-gray-600">
                      Lundi - Vendredi: 8h00 - 17h00<br />
                      Samedi: 8h00 - 13h00<br />
                      Dimanche: Fermé
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-brand-green-800 text-white rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Actions rapides</h3>
              <div className="space-y-3">
                <a href={callLink} className="w-full bg-orange-700 hover:bg-orange-800 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center">
                  <Phone className="h-4 w-4 mr-2" />
                  Appeler maintenant
                </a>
                <a href={whatsapp(formData.message.trim() || undefined)} target="_blank" rel="noreferrer noopener" className="w-full bg-white hover:bg-brand-green-50 text-brand-green-900 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Continuer sur WhatsApp
                </a>
                <p className="text-sm">Sans compte ni adresse e-mail, poursuivez sur WhatsApp. Vérifiez le message avant de l’envoyer.</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Envoyez-nous un message</h2>
              {initialMessage && <p className="mb-5 rounded-lg bg-brand-green-50 p-4 text-sm leading-6 text-brand-green-900">
                Votre demande est préremplie. Vous pouvez la modifier et préciser votre commune avant l’envoi.
              </p>}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                      Sujet *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                    >
                      <option value="">Choisir un sujet</option>
                      <option value="devis">Demande de devis</option>
                      <option value="installation">Installation</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="support">Support technique</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                    placeholder="Décrivez votre projet ou votre question..."
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-brand-green-800 text-white py-4 rounded-lg font-semibold hover:bg-brand-green-700 transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                >
                  <Send className="h-5 w-5 mr-2" />
                  {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
                </button>
                {status !== 'idle' && statusMessage && (
                  <p role="status" className={`text-center ${status === 'success' ? 'text-brand-green-900' : 'text-red-600'}`}>
                    {statusMessage}
                  </p>
                )}
              </form>
            </div>

            {/* FAQ Section */}
            <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Questions fréquentes</h3>
              <div className="space-y-4">
                <details className="border-b pb-4">
                  <summary className="font-semibold text-gray-900 cursor-pointer">
                    Proposez-vous des devis gratuits ?
                  </summary>
                  <p className="text-gray-600 mt-2">
                    Oui, nous offrons des devis gratuits pour tous nos services d'installation 
                    et de maintenance.
                  </p>
                </details>
                <details className="border-b pb-4">
                  <summary className="font-semibold text-gray-900 cursor-pointer">
                    Quelle est la durée de garantie ?
                  </summary>
                  <p className="text-gray-600 mt-2">
                    Nos équipements bénéficient de la garantie constructeur (1 à 3 ans selon 
                    les produits) et nos installations sont garanties 1 an.
                  </p>
                </details>
                <details>
                  <summary className="font-semibold text-gray-900 cursor-pointer">
                    Intervenez-vous en urgence ?
                  </summary>
                  <p className="text-gray-600 mt-2">
                    Oui, nous proposons un service d'intervention d'urgence 24/7 pour nos 
                    clients sous contrat de maintenance.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
