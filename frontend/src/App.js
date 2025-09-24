import { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { ShoppingCart, Heart, Search, Menu, Star, CheckCircle, Truck, RotateCcw, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Input } from "./components/ui/input";
import { Separator } from "./components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Header Component
const Header = ({ cartItems, onCartToggle }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-xl font-bold text-gray-900">MarcheTok</span>
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#accueil" className="text-gray-600 hover:text-orange-500 transition-colors">Accueil</a>
            <a href="#categories" className="text-gray-600 hover:text-orange-500 transition-colors">Catégories</a>
            <a href="#bestsellers" className="text-gray-600 hover:text-orange-500 transition-colors">Bestsellers</a>
            <a href="#nouveautes" className="text-gray-600 hover:text-orange-500 transition-colors">Nouveautés</a>
            <a href="#about" className="text-gray-600 hover:text-orange-500 transition-colors">À propos</a>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <Search className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Heart className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onCartToggle} className="relative">
              <ShoppingCart className="w-4 h-4" />
              {cartItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItems}
                </span>
              )}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-2">
              <a href="#accueil" className="text-gray-600 hover:text-orange-500 transition-colors py-2">Accueil</a>
              <a href="#categories" className="text-gray-600 hover:text-orange-500 transition-colors py-2">Catégories</a>
              <a href="#bestsellers" className="text-gray-600 hover:text-orange-500 transition-colors py-2">Bestsellers</a>
              <a href="#nouveautes" className="text-gray-600 hover:text-orange-500 transition-colors py-2">Nouveautés</a>
              <a href="#about" className="text-gray-600 hover:text-orange-500 transition-colors py-2">À propos</a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

// Hero Section Component
const HeroSection = () => {
  return (
    <section id="accueil" className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url("https://images.unsplash.com/photo-1727407209320-1fa6ae60ee05")',
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
          Les tendances livrées au <span className="text-orange-400">Sénégal</span>
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-200">
          Livraison rapide • Paiement sécurisé • COD & Mobile Money
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg"
            data-testid="shop-now-btn"
          >
            Découvrir nos produits
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-3 text-lg"
            data-testid="learn-more-btn"
          >
            En savoir plus
          </Button>
        </div>
      </div>
    </section>
  );
};

// Categories Section Component
const CategoriesSection = ({ categories }) => {
  return (
    <section id="categories" className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Nos Catégories
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Découvrez notre sélection de produits tendance dans toutes les catégories
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category, index) => (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={category.image_url} 
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">{category.name}</h3>
                  <p className="text-sm text-gray-200">{category.product_count} produits</p>
                </div>
              </div>
              <CardContent className="p-4">
                <p className="text-gray-600">{category.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Products Section Component  
const ProductsSection = ({ title, products, sectionId }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart([...cart, product]);
    toast.success(`${product.name} ajouté au panier!`);
  };

  const createWhatsAppOrder = async (product) => {
    try {
      const response = await axios.post(`${API}/whatsapp/order`, {
        product_name: product.name,
        quantity: 1,
        total: product.price_fcfa
      });
      
      if (response.data.whatsapp_url) {
        window.open(response.data.whatsapp_url, '_blank');
        toast.success("Redirection vers WhatsApp...");
      }
    } catch (error) {
      console.error("Erreur WhatsApp:", error);
      toast.error("Erreur lors de la redirection WhatsApp");
    }
  };

  return (
    <section id={sectionId} className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Les articles les plus populaires sélectionnés spécialement pour vous
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className="relative">
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {product.status === 'bestseller' && (
                  <Badge className="absolute top-4 left-4 bg-orange-500">
                    <Star className="w-3 h-3 mr-1" />
                    Bestseller
                  </Badge>
                )}
                {product.status === 'nouveaute' && (
                  <Badge className="absolute top-4 left-4 bg-green-500">
                    Nouveau
                  </Badge>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                  data-testid={`favorite-btn-${index}`}
                >
                  <Heart className="w-4 h-4" />
                </Button>
              </div>
              
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <CardDescription>{product.description_short}</CardDescription>
              </CardHeader>
              
              <CardContent className="pb-2">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-orange-500">
                    {product.price_fcfa.toLocaleString()} FCFA
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {product.category}
                  </Badge>
                </div>
                
                {product.variants && product.variants.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Couleurs disponibles:</p>
                    <div className="flex gap-2">
                      {product.variants.slice(0, 3).map((variant, vIndex) => (
                        <div 
                          key={vIndex}
                          className="text-xs px-2 py-1 bg-gray-100 rounded-full"
                        >
                          {variant.color}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
              
              <CardFooter className="pt-0 gap-2">
                <Button 
                  className="flex-1 bg-orange-500 hover:bg-orange-600"
                  onClick={() => addToCart(product)}
                  data-testid={`add-to-cart-btn-${index}`}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Ajouter
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => createWhatsAppOrder(product)}
                  data-testid={`whatsapp-btn-${index}`}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Why Choose Us Section
const WhyChooseUsSection = () => {
  const features = [
    {
      icon: <CheckCircle className="w-8 h-8 text-orange-500" />,
      title: "Paiement flexible",
      description: "COD, Orange Money, Wave, Free Money et carte bancaire"
    },
    {
      icon: <Truck className="w-8 h-8 text-orange-500" />,
      title: "Livraison nationale",
      description: "2-5 jours à Dakar, 3-7 jours en région"
    },
    {
      icon: <RotateCcw className="w-8 h-8 text-orange-500" />,
      title: "Retours faciles",
      description: "Échange et remboursement sous 14 jours"
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Pourquoi choisir MarcheTok?
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nous mettons tout en œuvre pour vous offrir la meilleure expérience shopping
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Testimonials Section
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Aissatou Diop",
      location: "Dakar",
      rating: 5,
      comment: "Excellent service! J'ai reçu ma commande très rapidement et les produits sont de qualité. Je recommande vivement MarcheTok!",
      avatar: "AD"
    },
    {
      name: "Mamadou Fall",
      location: "Thiès",
      rating: 5,
      comment: "Très satisfait de mon achat. Le paiement via Orange Money est très pratique et la livraison était dans les délais promis.",
      avatar: "MF"
    },
    {
      name: "Fatou Ba",
      location: "Saint-Louis",
      rating: 5,
      comment: "Super expérience! Les produits correspondent exactement aux photos et le service client est réactif. Merci MarcheTok!",
      avatar: "FB"
    }
  ];

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ce que disent nos clients
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Des milliers de clients satisfaits à travers tout le Sénégal
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.location}</p>
                  </div>
                </div>
                
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                
                <p className="text-gray-700 italic">
                  "{testimonial.comment}"
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

// Newsletter Section
const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    
    try {
      await axios.post(`${API}/newsletter`, { email });
      setIsSubscribed(true);
      setEmail("");
      toast.success("Inscription réussie! Vous recevrez bientôt votre code de réduction.");
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error("Cette adresse email est déjà inscrite!");
      } else {
        toast.error("Erreur lors de l'inscription. Veuillez réessayer.");
      }
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Restez informé de nos nouveautés
          </h2>
          <p className="text-xl mb-8 text-orange-100">
            Inscrivez-vous à notre newsletter et obtenez <strong>-10% sur votre première commande</strong>
          </p>

          {!isSubscribed ? (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-white text-gray-900"
                data-testid="newsletter-email-input"
              />
              <Button 
                type="submit" 
                className="bg-gray-900 hover:bg-gray-800 text-white px-6"
                data-testid="newsletter-subscribe-btn"
              >
                S'inscrire
              </Button>
            </form>
          ) : (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-300" />
              <p className="text-xl">Merci pour votre inscription!</p>
              <p className="text-orange-100">Vérifiez votre email pour recevoir votre code de réduction.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-xl font-bold">MarcheTok</span>
            </div>
            <p className="text-gray-400 mb-4">
              Les tendances livrées au Sénégal. Votre boutique en ligne de confiance.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Facebook</a>
              <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Instagram</a>
              <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">TikTok</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Liens rapides</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#accueil" className="hover:text-orange-500 transition-colors">Accueil</a></li>
              <li><a href="#categories" className="hover:text-orange-500 transition-colors">Catégories</a></li>
              <li><a href="#bestsellers" className="hover:text-orange-500 transition-colors">Bestsellers</a></li>
              <li><a href="#about" className="hover:text-orange-500 transition-colors">À propos</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold mb-4">Service client</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="/shipping" className="hover:text-orange-500 transition-colors">Livraison & Retours</a></li>
              <li><a href="/faq" className="hover:text-orange-500 transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Mentions légales</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">CGV</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4" />
                <span>+221 77 000 00 00</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4" />
                <span>contact@marchetok.sn</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4" />
                <span>Dakar, Sénégal</span>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-gray-700" />
        
        <div className="text-center text-gray-400">
          <p>&copy; 2024 MarcheTok. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

// WhatsApp Floating Button
const WhatsAppFloat = () => {
  const openWhatsApp = () => {
    const phone = "+221770000000";
    const message = "Bonjour MarcheTok! J'aimerais avoir plus d'informations sur vos produits.";
    const whatsappUrl = `https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Button
      onClick={openWhatsApp}
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
      data-testid="whatsapp-float-btn"
    >
      <MessageCircle className="w-6 h-6" />
    </Button>
  );
};

// Main Home Component
const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [nouveautes, setNouveautes] = useState([]);
  const [cartItems, setCartItems] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Test API connection
        const response = await axios.get(`${API}/`);
        console.log("API Response:", response.data.message);
        
        // Fetch categories
        const categoriesResponse = await axios.get(`${API}/categories`);
        setCategories(categoriesResponse.data);
        
        // Fetch all products
        const productsResponse = await axios.get(`${API}/products`);
        setProducts(productsResponse.data);
        
        // Filter bestsellers and nouveautes
        const bestsellerProducts = productsResponse.data.filter(p => p.status === 'bestseller');
        const nouveauteProducts = productsResponse.data.filter(p => p.status === 'nouveaute');
        
        setBestsellers(bestsellerProducts);
        setNouveautes(nouveauteProducts);
        
        setLoading(false);
        
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        toast.error("Erreur lors du chargement des données");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header cartItems={cartItems} onCartToggle={() => {}} />
      <HeroSection />
      <CategoriesSection categories={categories} />
      <ProductsSection 
        title="Nos Bestsellers" 
        products={bestsellers} 
        sectionId="bestsellers" 
      />
      <WhyChooseUsSection />
      <ProductsSection 
        title="Nos Nouveautés" 
        products={nouveautes} 
        sectionId="nouveautes" 
      />
      <TestimonialsSection />
      <NewsletterSection />
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

// About Page Component
const AboutPage = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header cartItems={0} onCartToggle={() => {}} />
      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                À propos de <span className="text-orange-500">MarcheTok</span>
              </h1>
              <p className="text-xl text-gray-600">
                Votre boutique en ligne de confiance au Sénégal
              </p>
            </div>

            <div className="prose max-w-none">
              <div className="bg-gray-50 rounded-lg p-8 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Notre Mission</h2>
                <p className="text-gray-700 mb-4">
                  MarcheTok est née de la volontion de révolutionner le commerce en ligne au Sénégal. 
                  Nous croyons que chaque sénégalais devrait avoir accès aux dernières tendances mode, 
                  maison et accessoires, le tout avec une expérience shopping moderne, simple et sécurisée.
                </p>
                <p className="text-gray-700">
                  Notre mission est de faciliter le shopping en ligne au Sénégal grâce à une livraison 
                  rapide dans tout le pays et des options de paiement flexibles adaptées aux habitudes locales.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-orange-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Nos Valeurs</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• <strong>Accessibilité</strong> - Des produits pour tous les budgets</li>
                    <li>• <strong>Qualité</strong> - Sélection rigoureuse de nos produits</li>
                    <li>• <strong>Rapidité</strong> - Livraison express dans tout le Sénégal</li>
                    <li>• <strong>Confiance</strong> - Service client réactif et professionnel</li>
                  </ul>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Pourquoi nous choisir?</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Paiement mobile money (Orange, Wave, Free)</li>
                    <li>• Paiement à la livraison (Cash on Delivery)</li>
                    <li>• Livraison rapide: 2-5 jours à Dakar</li>
                    <li>• Service client en français et wolof</li>
                  </ul>
                </div>
              </div>

              <div className="text-center bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-8">
                <h3 className="text-2xl font-bold mb-4">Rejoignez notre communauté</h3>
                <p className="text-orange-100 mb-6">
                  Plus de 10,000 clients satisfaits nous font confiance à travers tout le Sénégal
                </p>
                <Button className="bg-white text-orange-500 hover:bg-gray-100">
                  Découvrir nos produits
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

// Shipping & Returns Page Component
const ShippingPage = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header cartItems={0} onCartToggle={() => {}} />
      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Livraison & <span className="text-orange-500">Retours</span>
              </h1>
              <p className="text-xl text-gray-600">
                Toutes les informations sur notre politique de livraison et retours
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Livraison */}
              <Card className="p-8">
                <CardHeader className="text-center pb-6">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Truck className="w-8 h-8 text-orange-500" />
                  </div>
                  <CardTitle className="text-2xl">Livraison</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Délais de livraison:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• <strong>Dakar:</strong> 2-5 jours ouvrables</li>
                      <li>• <strong>Régions:</strong> 3-7 jours ouvrables</li>
                      <li>• <strong>Express Dakar:</strong> 24-48h (frais supplémentaires)</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Frais de livraison:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• Gratuite à partir de 50,000 FCFA</li>
                      <li>• Dakar: 2,000 FCFA</li>
                      <li>• Régions: 3,500 FCFA</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Nos partenaires logistiques:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• Jumia Logistics</li>
                      <li>• Yobante Express</li>
                      <li>• Shipsen</li>
                      <li>• LBC Express</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Retours */}
              <Card className="p-8">
                <CardHeader className="text-center pb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <RotateCcw className="w-8 h-8 text-green-500" />
                  </div>
                  <CardTitle className="text-2xl">Retours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Politique de retour:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• 14 jours pour échanger ou retourner</li>
                      <li>• Produits en état d'origine</li>
                      <li>• Emballage d'origine conservé</li>
                      <li>• Étiquettes non retirées</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Processus de retour:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>1. Contactez notre service client</li>
                      <li>2. Recevez votre bon de retour</li>
                      <li>3. Emballez soigneusement le produit</li>
                      <li>4. Remboursement sous 7-10 jours</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Frais de retour:</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• Gratuit si défaut produit</li>
                      <li>• 2,000 FCFA si changement d'avis</li>
                      <li>• Échange gratuit (même valeur)</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Section */}
            <Card className="mt-8 bg-gradient-to-r from-orange-50 to-orange-100 p-8">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Questions sur votre commande?</h3>
                <p className="text-gray-600 mb-6">
                  Notre équipe est là pour vous aider du lundi au vendredi, de 8h à 18h
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button className="bg-orange-500 hover:bg-orange-600">
                    <Phone className="w-4 h-4 mr-2" />
                    +221 77 000 00 00
                  </Button>
                  <Button variant="outline">
                    <Mail className="w-4 h-4 mr-2" />
                    contact@marchetok.sn
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

// FAQ Page Component
const FAQPage = () => {
  const faqs = [
    {
      question: "Quels sont les délais de livraison?",
      answer: "Nous livrons en 2-5 jours à Dakar et 3-7 jours dans les autres régions du Sénégal. Pour les commandes express à Dakar, la livraison se fait en 24-48h moyennant des frais supplémentaires."
    },
    {
      question: "Quels moyens de paiement acceptez-vous?",
      answer: "Nous acceptons plusieurs moyens de paiement: Cash on Delivery (paiement à la livraison), Orange Money, Wave, Free Money et les cartes bancaires. Tous les paiements sont sécurisés."
    },
    {
      question: "Puis-je retourner un produit si je ne suis pas satisfait?",
      answer: "Oui, vous avez 14 jours pour retourner ou échanger un produit. Le produit doit être en état d'origine avec son emballage et ses étiquettes. Les frais de retour sont gratuits en cas de défaut, sinon 2,000 FCFA."
    },
    {
      question: "Comment puis-je suivre ma commande?",
      answer: "Après confirmation de votre commande, vous recevrez un SMS avec le numéro de suivi. Vous pouvez également nous contacter sur WhatsApp au +221 77 000 00 00 pour connaître l'état de votre livraison."
    },
    {
      question: "Les frais de livraison sont-ils gratuits?",
      answer: "La livraison est gratuite pour toute commande de 50,000 FCFA et plus. En dessous, les frais sont de 2,000 FCFA à Dakar et 3,500 FCFA dans les autres régions."
    },
    {
      question: "Puis-je modifier ou annuler ma commande?",
      answer: "Vous pouvez modifier ou annuler votre commande dans les 2 heures suivant la confirmation. Après ce délai, contactez notre service client pour voir les options disponibles."
    },
    {
      question: "Comment fonctionne le paiement mobile money?",
      answer: "C'est très simple! Sélectionnez votre opérateur (Orange Money, Wave, ou Free Money), vous recevrez un code USSD à composer sur votre téléphone pour valider le paiement. Le processus est sécurisé et instantané."
    },
    {
      question: "Que faire si je reçois un produit défectueux?",
      answer: "Contactez-nous immédiatement par WhatsApp ou email avec des photos du produit. Nous organiserons un échange gratuit ou un remboursement complet selon votre préférence."
    },
    {
      question: "Livrez-vous partout au Sénégal?",
      answer: "Oui, nous livrons dans toutes les régions du Sénégal grâce à nos partenaires logistiques: Jumia Logistics, Yobante Express, Shipsen et LBC Express."
    },
    {
      question: "Comment bénéficier de la réduction newsletter?",
      answer: "Inscrivez-vous à notre newsletter en bas de page avec votre email. Vous recevrez immédiatement un code de réduction de 10% à utiliser sur votre première commande."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header cartItems={0} onCartToggle={() => {}} />
      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Questions <span className="text-orange-500">Fréquentes</span>
              </h1>
              <p className="text-xl text-gray-600">
                Trouvez rapidement les réponses à vos questions
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <Card key={index} className="overflow-hidden">
                  <details className="group">
                    <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-gray-50 transition-colors">
                      <h3 className="font-semibold text-gray-900 pr-4">{faq.question}</h3>
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center group-open:bg-orange-500 transition-colors">
                        <span className="text-orange-500 group-open:text-white text-sm font-bold">+</span>
                      </div>
                    </summary>
                    <div className="px-6 pb-6 text-gray-600 border-t border-gray-100">
                      <p className="pt-4">{faq.answer}</p>
                    </div>
                  </details>
                </Card>
              ))}
            </div>

            {/* Still have questions */}
            <Card className="mt-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white p-8">
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-4">Vous ne trouvez pas votre réponse?</h3>
                <p className="text-orange-100 mb-6">
                  Notre équipe est disponible pour répondre à toutes vos questions
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button className="bg-white text-orange-500 hover:bg-gray-100">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    WhatsApp: +221 77 000 00 00
                  </Button>
                  <Button variant="outline" className="border-white text-white hover:bg-white hover:text-orange-500">
                    <Mail className="w-4 h-4 mr-2" />
                    contact@marchetok.sn
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

// Main App Component
function App() {
  return (
    <div className="App">
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/shipping" element={<ShippingPage />} />
          <Route path="/faq" element={<FAQPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;