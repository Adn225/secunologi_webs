// Numéro commercial déjà publié dans le catalogue et sur la page Contact.
export const phoneDisplay = '+225 05 96 32 25 80';
const phone = phoneDisplay.replace(/\D/g, '');
export const callLink = 'tel:+' + phone;
export const whatsapp = (message = 'Bonjour Secunologie, je souhaite échanger sur mon projet de sécurité.') =>
  'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);

export const productPath = (id: string) => '/catalog/' + encodeURIComponent(id);
export const productLink = (id: string) => window.location.origin + productPath(id);
