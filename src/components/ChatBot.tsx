import React, { useState, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, RotateCcw } from 'lucide-react';

const ChatBot: React.FC = () => {
  const initialBotMessage = {
    id: 1,
    text: 'Bonjour ! Je suis votre assistant SecunologieCI. Comment puis-je vous aider aujourd\'hui ?',
    isBot: true,
    timestamp: new Date()
  };

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialBotMessage]);
  const [inputText, setInputText] = useState('');

  const quickReplies = [
    'Demander un devis',
    'Voir les produits',
    'Service technique',
    'Horaires d\'ouverture'
  ];

  const handleSendMessage = useCallback((messageText?: string) => {
    const text = messageText ?? inputText;
    if (!text.trim()) return;

    setMessages(prev => {
      const newMessage = {
        id: prev.length + 1,
        text,
        isBot: false,
        timestamp: new Date()
      };
      return [...prev, newMessage];
    });
    setInputText('');

    // Simulate bot response
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          text: getBotResponse(text),
          isBot: true,
          timestamp: new Date()
        }
      ]);
    }, 1000);
  }, [inputText]);

  const getBotResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('devis')) {
      return 'Pour obtenir un devis personnalisé, vous pouvez remplir notre formulaire de contact ou appeler directement au +225 05 963 225 80.';
    } else if (lowerMessage.includes('produit')) {
      return 'Nous proposons une large gamme de produits Hikvision, Huawei et EZVIZ : caméras IP, NVR, interphones, alarmes. Consultez notre catalogue !';
    } else if (lowerMessage.includes('horaire')) {
      return 'Nous ouvrons du lundi au vendredi de 8 h à 17 h et le samedi de 8 h à 13 h. Les urgences sont prises en charge selon le contrat de maintenance.';
    } else if (lowerMessage.includes('installation')) {
      return 'Nos techniciens certifiés assurent l\'installation complète de vos équipements avec garantie. Contactez-nous pour planifier votre intervention.';
    } else {
      return 'Je vous remercie pour votre message. Pour une assistance personnalisée, n\'hésitez pas à contacter notre équipe au +225 05 963 225 80 ou par email à contact@securologieci.com.';
    }
  };

  const handleQuickReply = (reply: string) => {
    if (reply === 'Demander un devis') { window.location.assign('/devis'); return; }
    if (reply === 'Voir les produits') { window.location.assign('/catalog'); return; }
    if (reply === 'Service technique') { window.location.assign('/contact?sujet=support'); return; }
    handleSendMessage(reply);
  };

  const handleBackToMainMenu = () => {
    setMessages([
      {
        ...initialBotMessage,
        timestamp: new Date()
      }
    ]);
    setInputText('');
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          aria-label="Ouvrir l’assistant" onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-brand-green-800 text-white p-3 sm:p-4 rounded-full shadow-lg hover:bg-brand-green-700 transition-colors z-40"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 w-80 max-w-[calc(100vw-2rem)] max-h-[85dvh] h-[30rem] bg-white rounded-lg shadow-xl z-50 flex flex-col">
          {/* Header */}
          <div className="bg-brand-green-800 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center">
              <Bot className="h-5 w-5 mr-2" />
              <span className="font-semibold">Assistant SecunologieCI</span>
            </div>
            <button
              aria-label="Fermer l’assistant" onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                      message.isBot
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-brand-green-800 text-white'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Replies */}
            {messages.length === 1 && (
              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2">Réponses rapides :</p>
                <div className="space-y-2">
                  {quickReplies.map((reply, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickReply(reply)}
                      className="w-full text-left text-sm px-3 py-2 bg-brand-green-50 hover:bg-brand-green-100 rounded text-brand-green-600 transition-colors"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.length > 1 && (
              <div className="mt-4">
                <a href="/devis" className="mb-2 block rounded-lg bg-brand-green-800 p-2 text-center text-sm font-bold text-white">Préparer un devis</a>
                <a href="/catalog" className="mb-3 block text-center text-sm font-semibold text-brand-green-900 underline">Voir le catalogue</a>
                <button
                  onClick={handleBackToMainMenu}
                  className="w-full flex items-center justify-center gap-2 text-sm px-3 py-2 border border-brand-green-200 text-brand-green-700 hover:bg-brand-green-50 rounded transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  Revenir au menu principal
                </button>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Tapez votre message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
              />
              <button
                onClick={() => handleSendMessage()} aria-label="Envoyer à l’assistant"
                className="bg-brand-green-800 text-white px-3 py-2 rounded-lg hover:bg-brand-green-700 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
