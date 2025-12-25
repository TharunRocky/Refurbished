'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ShoppingCart, User, LogOut, Laptop, Search, ShieldCheck, Truck, CreditCard, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Home from './pages/Home';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadProducts();
    checkAuth();
    loadCart();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
  };

  const loadCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const saveCart = (newCart) => {
    localStorage.setItem('cart', JSON.stringify(newCart));
    setCart(newCart);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    
    const body = {
      email: formData.get('email'),
      password: formData.get('password'),
    };
    
    if (authMode === 'register') {
      body.name = formData.get('name');
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setIsAuthOpen(false);
        toast({
          title: authMode === 'login' ? 'Welcome back!' : 'Account created!',
          description: `Successfully ${authMode === 'login' ? 'logged in' : 'registered'}.`
        });
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Authentication failed',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive'
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast({
      title: 'Logged out',
      description: 'Successfully logged out.'
    });
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    let newCart;
    
    if (existingItem) {
      newCart = cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCart = [...cart, { ...product, quantity: 1 }];
    }
    
    saveCart(newCart);
    toast({
      title: 'Added to cart',
      description: `${product.name} added to your cart.`
    });
  };

  const removeFromCart = (productId) => {
    const newCart = cart.filter(item => item.id !== productId);
    saveCart(newCart);
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    const newCart = cart.map(item =>
      item.id === productId ? { ...item, quantity: newQuantity } : item
    );
    saveCart(newCart);
  };

  const placeOrder = async () => {
    if (!user) {
      toast({
        title: 'Login required',
        description: 'Please login to place an order.',
        variant: 'destructive'
      });
      setIsAuthOpen(true);
      return;
    }

    const token = localStorage.getItem('token');
    const orderData = {
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      totalAmount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      shippingAddress: 'Placeholder Address'
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      if (res.ok) {
        saveCart([]);
        setIsCartOpen(false);
        toast({
          title: 'Order placed!',
          description: 'Your order has been placed successfully.'
        });
      } else {
        throw new Error('Failed to place order');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to place order. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return <Home />

  // return (
  //   <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
  //     {/* Header */}
  //     <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
  //       <div className="container flex h-16 items-center justify-between">
  //         <div className="flex items-center gap-2">
  //           <Laptop className="h-6 w-6 text-blue-600" />
  //           <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
  //             ReTech Store
  //           </span>
  //         </div>
          
  //         <div className="flex items-center gap-4">
  //           <Button
  //             variant="outline"
  //             size="icon"
  //             className="relative"
  //             onClick={() => setIsCartOpen(true)}
  //           >
  //             <ShoppingCart className="h-5 w-5" />
  //             {cart.length > 0 && (
  //               <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center">
  //                 {cart.length}
  //               </Badge>
  //             )}
  //           </Button>
            
  //           {user ? (
  //             <div className="flex items-center gap-2">
  //               {user.role === 'admin' && (
  //                 <Button variant="outline" onClick={() => window.location.href = '/admin'}>
  //                   Admin Panel
  //                 </Button>
  //               )}
  //               <Button variant="outline" onClick={() => window.location.href = '/orders'}>
  //                 My Orders
  //               </Button>
  //               <Button variant="ghost" size="icon" onClick={handleLogout}>
  //                 <LogOut className="h-5 w-5" />
  //               </Button>
  //             </div>
  //           ) : (
  //             <Button onClick={() => setIsAuthOpen(true)}>
  //               <User className="mr-2 h-4 w-4" />
  //               Login
  //             </Button>
  //           )}
  //         </div>
  //       </div>
  //     </header>

  //     {/* Hero Section */}
  //     <section className="py-12 md:py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
  //       <div className="container">
  //         <div className="max-w-3xl">
  //           <h1 className="text-4xl md:text-6xl font-bold mb-4">
  //             Premium Refurbished Laptops
  //           </h1>
  //           <p className="text-xl md:text-2xl mb-8 text-blue-100">
  //             Save up to 70% with warranty & quality assurance!
  //           </p>
  //           <div className="flex flex-wrap gap-4">
  //             <div className="flex items-center gap-2">
  //               <ShieldCheck className="h-5 w-5" />
  //               <span>2 Year Warranty</span>
  //             </div>
  //             <div className="flex items-center gap-2">
  //               <Truck className="h-5 w-5" />
  //               <span>Free Delivery</span>
  //             </div>
  //             <div className="flex items-center gap-2">
  //               <Package className="h-5 w-5" />
  //               <span>7-Day Return</span>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </section>

  //     {/* Search and Filter */}
  //     <section className="py-8">
  //       <div className="container">
  //         <div className="max-w-md">
  //           <div className="relative">
  //             <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
  //             <Input
  //               placeholder="Search laptops..."
  //               className="pl-10"
  //               value={searchQuery}
  //               onChange={(e) => setSearchQuery(e.target.value)}
  //             />
  //           </div>
  //         </div>
  //       </div>
  //     </section>

  //     {/* Products Grid */}
  //     <section className="py-8 pb-20">
  //       <div className="container">
  //         <h2 className="text-3xl font-bold mb-8">Featured Laptops</h2>
          
  //         {filteredProducts.length === 0 ? (
  //           <div className="text-center py-12">
  //             <p className="text-muted-foreground">No products available yet.</p>
  //             {user?.role === 'admin' && (
  //               <Button className="mt-4" onClick={() => window.location.href = '/admin'}>
  //                 Add Products
  //               </Button>
  //             )}
  //           </div>
  //         ) : (
  //           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  //             {filteredProducts.map((product) => (
  //               <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
  //                 <div className="aspect-video bg-slate-200 relative overflow-hidden">
  //                   <img
  //                     src={product.image || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'}
  //                     alt={product.name}
  //                     className="object-cover w-full h-full"
  //                   />
  //                   {product.condition === 'Excellent' && (
  //                     <Badge className="absolute top-2 right-2">Excellent</Badge>
  //                   )}
  //                 </div>
  //                 <CardHeader>
  //                   <div className="flex items-start justify-between">
  //                     <div>
  //                       <CardTitle className="line-clamp-1">{product.name}</CardTitle>
  //                       <CardDescription>{product.brand}</CardDescription>
  //                     </div>
  //                   </div>
  //                 </CardHeader>
  //                 <CardContent>
  //                   <div className="space-y-2 text-sm">
  //                     <div className="flex justify-between">
  //                       <span className="text-muted-foreground">Processor:</span>
  //                       <span className="font-medium">{product.processor}</span>
  //                     </div>
  //                     <div className="flex justify-between">
  //                       <span className="text-muted-foreground">RAM:</span>
  //                       <span className="font-medium">{product.ram}</span>
  //                     </div>
  //                     <div className="flex justify-between">
  //                       <span className="text-muted-foreground">Storage:</span>
  //                       <span className="font-medium">{product.storage}</span>
  //                     </div>
  //                     <div className="flex justify-between">
  //                       <span className="text-muted-foreground">Warranty:</span>
  //                       <span className="font-medium">{product.warranty}</span>
  //                     </div>
  //                   </div>
  //                   <div className="mt-4 pt-4 border-t">
  //                     <div className="flex items-baseline gap-2">
  //                       <span className="text-2xl font-bold">₹{product.price?.toLocaleString()}</span>
  //                       {product.originalPrice && (
  //                         <span className="text-sm text-muted-foreground line-through">
  //                           ₹{product.originalPrice?.toLocaleString()}
  //                         </span>
  //                       )}
  //                     </div>
  //                     {product.originalPrice && (
  //                       <Badge variant="secondary" className="mt-2">
  //                         Save ₹{(product.originalPrice - product.price).toLocaleString()}
  //                       </Badge>
  //                     )}
  //                   </div>
  //                 </CardContent>
  //                 <CardFooter>
  //                   <Button className="w-full" onClick={() => addToCart(product)}>
  //                     Add to Cart
  //                   </Button>
  //                 </CardFooter>
  //               </Card>
  //             ))}
  //           </div>
  //         )}
  //       </div>
  //     </section>

  //     {/* Auth Dialog */}
  //     <Dialog open={isAuthOpen} onOpenChange={setIsAuthOpen}>
  //       <DialogContent>
  //         <DialogHeader>
  //           <DialogTitle>{authMode === 'login' ? 'Login' : 'Create Account'}</DialogTitle>
  //           <DialogDescription>
  //             {authMode === 'login'
  //               ? 'Enter your credentials to access your account'
  //               : 'Fill in your details to create a new account'}
  //           </DialogDescription>
  //         </DialogHeader>
  //         <form onSubmit={handleAuth}>
  //           <div className="space-y-4">
  //             {authMode === 'register' && (
  //               <div>
  //                 <Label htmlFor="name">Name</Label>
  //                 <Input id="name" name="name" required />
  //               </div>
  //             )}
  //             <div>
  //               <Label htmlFor="email">Email</Label>
  //               <Input id="email" name="email" type="email" required />
  //             </div>
  //             <div>
  //               <Label htmlFor="password">Password</Label>
  //               <Input id="password" name="password" type="password" required />
  //             </div>
  //           </div>
  //           <div className="mt-6 space-y-2">
  //             <Button type="submit" className="w-full">
  //               {authMode === 'login' ? 'Login' : 'Sign Up'}
  //             </Button>
  //             <Button
  //               type="button"
  //               variant="link"
  //               className="w-full"
  //               onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
  //             >
  //               {authMode === 'login'
  //                 ? "Don't have an account? Sign up"
  //                 : 'Already have an account? Login'}
  //             </Button>
  //           </div>
  //         </form>
  //       </DialogContent>
  //     </Dialog>

  //     {/* Cart Dialog */}
  //     <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
  //       <DialogContent className="max-w-2xl">
  //         <DialogHeader>
  //           <DialogTitle>Shopping Cart</DialogTitle>
  //           <DialogDescription>
  //             {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
  //           </DialogDescription>
  //         </DialogHeader>
          
  //         {cart.length === 0 ? (
  //           <div className="py-8 text-center text-muted-foreground">
  //             Your cart is empty
  //           </div>
  //         ) : (
  //           <>
  //             <div className="space-y-4 max-h-[400px] overflow-y-auto">
  //               {cart.map((item) => (
  //                 <div key={item.id} className="flex gap-4 p-4 border rounded-lg">
  //                   <img
  //                     src={item.image || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=100'}
  //                     alt={item.name}
  //                     className="w-20 h-20 object-cover rounded"
  //                   />
  //                   <div className="flex-1">
  //                     <h4 className="font-semibold">{item.name}</h4>
  //                     <p className="text-sm text-muted-foreground">{item.brand}</p>
  //                     <div className="flex items-center gap-2 mt-2">
  //                       <Button
  //                         size="sm"
  //                         variant="outline"
  //                         onClick={() => updateQuantity(item.id, item.quantity - 1)}
  //                       >
  //                         -
  //                       </Button>
  //                       <span className="w-8 text-center">{item.quantity}</span>
  //                       <Button
  //                         size="sm"
  //                         variant="outline"
  //                         onClick={() => updateQuantity(item.id, item.quantity + 1)}
  //                       >
  //                         +
  //                       </Button>
  //                       <Button
  //                         size="sm"
  //                         variant="destructive"
  //                         onClick={() => removeFromCart(item.id)}
  //                         className="ml-auto"
  //                       >
  //                         Remove
  //                       </Button>
  //                     </div>
  //                   </div>
  //                   <div className="text-right">
  //                     <p className="font-bold">₹{(item.price * item.quantity).toLocaleString()}</p>
  //                     <p className="text-sm text-muted-foreground">₹{item.price.toLocaleString()} each</p>
  //                   </div>
  //                 </div>
  //               ))}
  //             </div>
              
  //             <div className="border-t pt-4">
  //               <div className="flex justify-between text-lg font-bold mb-4">
  //                 <span>Total:</span>
  //                 <span>₹{cartTotal.toLocaleString()}</span>
  //               </div>
  //               <Button className="w-full" size="lg" onClick={placeOrder}>
  //                 Place Order
  //               </Button>
  //             </div>
  //           </>
  //         )}
  //       </DialogContent>
  //     </Dialog>
  //   </div>
  // );
}